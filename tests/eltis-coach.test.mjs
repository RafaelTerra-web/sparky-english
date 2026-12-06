import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { isEltisFocusEligible } from "../src/lib/eltis-focus-access.ts";
import { lessons } from "../src/lib/curriculum.ts";
import {
  ANA_OFFICIAL_BASELINE,
  blankEltisCoachState,
  buildExamReport,
  buildOptimalSession,
  computeMicroSkillHeatmap,
  computeProjectedProfile,
  countDueReviews,
  DEFAULT_ELTIS_BASELINE,
  estimateScaledScore,
  extractEvidenceHighlight,
  getItemReasonTagPt,
  getStrategyNudgePt,
  levelForScore,
  markTopicCompleted,
  normalizeEltisCoachState,
  orderEltisOptions,
  recordDrillAnswer,
  selectDrillQueueByLevelMode,
  selectExamBlueprint,
} from "../src/lib/eltis-coach-state.ts";
import {
  ELTIS_CURATED_SPARKY_LESSONS,
  ELTIS_LEVEL5_STRATEGIES,
  eltisCoachBank,
} from "../src/lib/eltis-coach-bank.ts";
import { ELTIS_STUDY_TOPICS } from "../src/lib/eltis-study-topics.ts";
import {
  buildLocalEltisTutorResponse,
  cleanGeminiTtsPcm,
  extractPcm16FromGeminiAudio,
  masterStudioPcm16,
  pcm16ToWav,
  redactGeminiSecrets,
  resolveGeminiEndpoint,
  sanitizeEltisDirector,
  sanitizeEltisSpeechText,
  sanitizeTutorAnswer,
} from "../src/lib/eltis-gemini-shared.ts";
import { getProfessorPersona } from "../src/lib/eltis-professor-persona.ts";
import {
  ELTIS_VIDEO_EPISODES,
  getEpisodeSceneAtTime,
} from "../src/lib/eltis-video-episodes.ts";
import {
  extractHighlightedTakeaways,
  sanitizePedagogicalHighlights,
  tokenizeEnglishSignals,
  tokenizePedagogicalText,
} from "../src/lib/eltis-pedagogical-highlighter.ts";

test("isEltisFocusEligible enables all signed-in accounts by default and respects explicit allowlist", () => {
  assert.equal(isEltisFocusEligible(null), false);
  assert.equal(isEltisFocusEligible({ name: "Ana Beatriz", email: "ana.plaza@gmail.com" }, ""), true);
  assert.equal(isEltisFocusEligible({ name: "Rafael", email: "rafael@gmail.com" }, ""), true);

  assert.equal(
    isEltisFocusEligible({ name: "Ana", email: "ana@gmail.com" }, "other@gmail.com"),
    false,
  );
  assert.equal(
    isEltisFocusEligible({ name: "Estudante", email: "SPECIAL@gmail.com" }, "special@gmail.com"),
    true,
  );
});

test("eltisCoachBank contains 193 unique items with tiered difficulties, valid options, audio assets, glossaries, and microSkills", () => {
  assert.equal(eltisCoachBank.length, 193);
  const ids = new Set(eltisCoachBank.map((i) => i.id));
  assert.equal(ids.size, 193);

  const listening = eltisCoachBank.filter((i) => i.section === "Listening");
  const reading = eltisCoachBank.filter((i) => i.section === "Reading");
  assert.equal(listening.length, 57);
  assert.equal(reading.length, 136);

  // Pedagogical tiering: study items are NOT stuck at hardcoded difficulty 5
  const diff1 = eltisCoachBank.filter((i) => i.difficulty === 1);
  const diff2 = eltisCoachBank.filter((i) => i.difficulty === 2);
  const easyReadingPassages = reading.filter((i) => i.part === "passage" && i.difficulty <= 2);
  const vocabFillItems = reading.filter((i) => i.part === "vocabulary");
  assert.ok(diff1.length >= 20, `Expected >=20 difficulty 1 items, got ${diff1.length}`);
  assert.ok(diff2.length >= 20, `Expected >=20 difficulty 2 items, got ${diff2.length}`);
  assert.ok(
    easyReadingPassages.length >= 8,
    `Expected >=8 easy reading comprehension passages (diff 1-2), got ${easyReadingPassages.length}`,
  );
  assert.ok(
    vocabFillItems.length >= 25,
    `Expected >=25 vocabulary fill-in-the-blank items, got ${vocabFillItems.length}`,
  );
  assert.ok(
    listening.filter((i) => i.difficulty <= 2).length >= 10,
    "Expected >=10 easy/guided listening items (diff 1-2)",
  );

  const manifest = JSON.parse(
    readFileSync(join(process.cwd(), "src", "lib", "eltis-audio-manifest.json"), "utf8"),
  );
  let distractorNoteItemCount = 0;
  for (const item of eltisCoachBank) {
    assert.equal(item.options.length, 4);
    assert.equal(new Set(item.options).size, 4, item.id);
    assert.ok(item.options.includes(item.answer), item.id);
    assert.ok(
      item.explanationPt.trim().length >= 90,
      `Terse explanationPt (${item.explanationPt.length} chars) on ${item.id}`,
    );
    assert.ok(
      item.trapPt.trim().length >= 40,
      `Terse trapPt (${item.trapPt.length} chars) on ${item.id}`,
    );
    assert.ok(item.evidenceCue.trim().length > 3, item.id);
    assert.ok(item.microSkill.trim().length > 3, item.id);
    assert.ok(item.targetSec >= 30 && item.targetSec <= 90, item.id);
    if (item.distractorNotesPt) {
      distractorNoteItemCount += 1;
      for (const [opt, note] of Object.entries(item.distractorNotesPt)) {
        assert.ok(item.options.includes(opt), `Invalid distractor key "${opt}" on ${item.id}`);
        assert.notEqual(opt, item.answer, `distractorNotesPt should not label correct answer on ${item.id}`);
        assert.ok(typeof note === "string" && note.trim().length >= 15, `Short distractor note on ${item.id}:${opt}`);
      }
    }
    if (item.wordGlossPt) {
      for (const [word, meaning] of Object.entries(item.wordGlossPt)) {
        assert.ok(word.trim().length > 0, `Empty wordGlossPt key on ${item.id}`);
        assert.ok(typeof meaning === "string" && meaning.trim().length >= 3, `Short wordGlossPt value on ${item.id}:${word}`);
      }
    }
    if (item.confusingPairsPt) {
      for (const pair of item.confusingPairsPt) {
        assert.ok(pair.leftEn.trim() && pair.leftPt.trim() && pair.rightEn.trim() && pair.rightPt.trim() && pair.tipPt.trim().length >= 15, `Incomplete confusingPairsPt on ${item.id}`);
      }
    }
    if (item.section === "Listening") {
      assert.ok(item.audioId, `Missing audioId on Listening item ${item.id}`);
      const asset = manifest.assets?.[item.audioId];
      assert.ok(asset, `Missing manifest entry for ${item.audioId}`);
      assert.ok(existsSync(join(process.cwd(), asset.file)), `Missing file ${asset.file}`);
    }
  }
  assert.ok(distractorNoteItemCount >= 120, `Expected >=120 items with distractorNotesPt, got ${distractorNoteItemCount}`);

  assert.ok(
    ELTIS_LEVEL5_STRATEGIES.some((book) => book.id === "grammar-core"),
    "ELTIS_LEVEL5_STRATEGIES must expose grammar-core playbook",
  );

  const lessonIds = new Set(lessons.map((l) => l.id));
  for (const link of ELTIS_CURATED_SPARKY_LESSONS) {
    assert.ok(lessonIds.has(link.lessonId), `Missing curated lesson ${link.lessonId}`);
  }
});

test("ELTiS study topics (12 full lessons) connect guided (diff 1-2) and ELTiS (diff 3-5) questions with stable choices", () => {
  assert.equal(ELTIS_STUDY_TOPICS.length, 12);
  assert.equal(ELTIS_STUDY_TOPICS.filter((t) => t.track === "Reading").length, 8);
  assert.equal(ELTIS_STUDY_TOPICS.filter((t) => t.track === "Listening").length, 4);

  const byId = new Map(eltisCoachBank.map((item) => [item.id, item]));
  const episodeIds = new Set(ELTIS_VIDEO_EPISODES.map((ep) => ep.id));

  for (const topic of ELTIS_STUDY_TOPICS) {
    assert.ok(topic.summaryPt && topic.summaryPt.length >= 40, `${topic.id} summaryPt`);
    assert.ok(Array.isArray(topic.sections) && topic.sections.length >= 3, `${topic.id} sections`);
    assert.ok(Array.isArray(topic.examples) && topic.examples.length >= 4, `${topic.id} examples`);
    assert.ok(Array.isArray(topic.ptBrTraps) && topic.ptBrTraps.length >= 2, `${topic.id} ptBrTraps`);
    if (topic.videoEpisodeId) {
      assert.ok(episodeIds.has(topic.videoEpisodeId), `${topic.id} invalid videoEpisodeId ${topic.videoEpisodeId}`);
    }
    if (topic.sparkyLessonId) assert.ok(lessons.some((lesson) => lesson.id === topic.sparkyLessonId), topic.id);

    assert.ok(Array.isArray(topic.guidedQuestionIds) && topic.guidedQuestionIds.length >= 3, `${topic.id} guidedQuestionIds`);
    assert.ok(Array.isArray(topic.eltisQuestionIds) && topic.eltisQuestionIds.length >= 2, `${topic.id} eltisQuestionIds`);

    for (const qId of topic.guidedQuestionIds) {
      const item = byId.get(qId);
      assert.ok(item, `${topic.id} missing guided question ${qId}`);
      assert.equal(item.section, topic.track, `${topic.id}/${qId} section mismatch`);
      assert.ok(item.difficulty <= 2, `${topic.id}/${qId} guided question must be diff 1-2, got ${item.difficulty}`);
    }
    for (const qId of topic.eltisQuestionIds) {
      const item = byId.get(qId);
      assert.ok(item, `${topic.id} missing ELTiS question ${qId}`);
      assert.equal(item.section, topic.track, `${topic.id}/${qId} section mismatch`);
      assert.ok(item.difficulty >= 3, `${topic.id}/${qId} ELTiS question must be diff 3-5, got ${item.difficulty}`);
    }

    const items = topic.questionIds.map((id) => byId.get(id));
    assert.equal(new Set(topic.questionIds).size, topic.questionIds.length, `${topic.id} duplicate questionIds`);
    assert.ok(items.every(Boolean), `${topic.id} unresolved questionIds`);

    const slotSet = new Set();
    items.forEach((item, index) => {
      assert.equal(item.section, topic.track);
      if (topic.track === "Listening") {
        assert.ok(item.transcript, item.id);
        if (item.id.startsWith("ec-study-") || item.id.startsWith("ec-g-")) {
          assert.ok(item.transcript.includes(item.evidenceCue), item.id);
        }
      }
      const options = orderEltisOptions(item, index, "study-session");
      assert.deepEqual(options, orderEltisOptions(item, index, "study-session"));
      assert.deepEqual([...options].sort(), [...item.options].sort());
      slotSet.add(options.indexOf(item.answer));
    });
    assert.ok(slotSet.size >= 3, `${topic.id} answer slots should span >=3 positions, got ${slotSet.size}`);
  }

  // Dedicated Vocabulary Fill-in-the-Blank topic checks
  const vocabTopic = ELTIS_STUDY_TOPICS.find((t) => t.id === "vocab-fill-blanks");
  assert.ok(vocabTopic, "vocab-fill-blanks study topic must exist");
  assert.ok(vocabTopic.guidedQuestionIds.length >= 8, "vocab-fill-blanks needs >=8 guided items");
  assert.ok(vocabTopic.eltisQuestionIds.length >= 8, "vocab-fill-blanks needs >=8 ELTiS items");
  for (const qId of vocabTopic.questionIds) {
    const item = byId.get(qId);
    assert.ok(item, `Missing vocab item ${qId}`);
    assert.equal(item.part, "vocabulary", `${qId} must be part=vocabulary`);
    assert.match(item.prompt, /_{2,}/, `${qId} must contain a fill-in-the-blank slot`);
    assert.ok(item.wordGlossPt, `${qId} must provide wordGlossPt`);
    for (const opt of item.options) {
      assert.ok(item.wordGlossPt[opt]?.trim(), `${qId} missing wordGlossPt for option "${opt}"`);
    }
  }

  // Expanded Reading Comprehension topic checks
  const readingTopic = ELTIS_STUDY_TOPICS.find((t) => t.id === "reading-basics");
  assert.ok(readingTopic, "reading-basics study topic must exist");
  assert.ok(readingTopic.guidedQuestionIds.length >= 8, "reading-basics needs >=8 guided passages");
  assert.ok(readingTopic.eltisQuestionIds.length >= 6, "reading-basics needs >=6 ELTiS passages");
});

test("currently vocabulary item targets time explicitly and explains the false cognates", () => {
  const item = eltisCoachBank.find(({ id }) => id === "ec-e-vb01");
  assert.ok(item);
  assert.match(item.prompt, /means 'at present'/);
  assert.equal(item.answer, "currently");
  assert.equal(item.evidenceCue, "at present");
  assert.match(item.distractorNotesPt.actually, /na verdade/);
  assert.equal(item.wordGlossPt.eventually, "por fim, depois de algum tempo");
});

test("exam blueprints produce exact 50q and 24q stratified, non-repetitive ELTiS forms (never including diff < 3)", () => {
  const full50 = selectExamBlueprint(eltisCoachBank, "full-50", { seed: "seed-a" });
  assert.equal(full50.length, 50);
  assert.equal(full50.filter((i) => i.section === "Listening").length, 24);
  assert.equal(full50.filter((i) => i.section === "Reading").length, 26);
  assert.ok(full50.every((i) => i.difficulty >= 3), "full-50 must never include difficulty < 3 items");

  const sprintA = selectExamBlueprint(eltisCoachBank, "sprint-24", { seed: "seed-1" });
  const sprintB = selectExamBlueprint(eltisCoachBank, "sprint-24", {
    seed: "seed-2",
    recentExamItemIds: sprintA.map((i) => i.id),
  });
  assert.equal(sprintA.length, 24);
  assert.equal(sprintB.length, 24);
  assert.equal(sprintA.filter((i) => i.section === "Listening").length, 12);
  assert.equal(sprintA.filter((i) => i.section === "Reading").length, 12);
  assert.ok(sprintA.every((i) => i.difficulty >= 3), "sprint-24 (A) must never include difficulty < 3 items");
  assert.ok(sprintB.every((i) => i.difficulty >= 3), "sprint-24 (B) must never include difficulty < 3 items");
  assert.notDeepEqual(
    sprintA.map((i) => i.id),
    sprintB.map((i) => i.id),
    "Different seeds / exposure history must produce varied exam forms",
  );

  // Verify shared audio stimuli remain contiguous
  const seenAudio = new Set();
  let prevAudio = null;
  for (const item of sprintA) {
    if (item.section === "Listening" && item.audioId) {
      if (item.audioId !== prevAudio) {
        assert.ok(!seenAudio.has(item.audioId), `Non-contiguous audio stimulus ${item.audioId}`);
        seenAudio.add(item.audioId);
        prevAudio = item.audioId;
      }
    }
  }

  // Verify drill level modes (easy, progressive, exam, easyReadingOnly)
  const freshState = blankEltisCoachState("2026-12-01");
  const easyQueue = selectDrillQueueByLevelMode(freshState, eltisCoachBank, { levelMode: "easy", count: 8 });
  assert.equal(easyQueue.length, 8);
  assert.ok(easyQueue.every((i) => i.difficulty <= 2), "easy queue must contain only diff 1-2 items");

  const easyReadingQueue = selectDrillQueueByLevelMode(freshState, eltisCoachBank, {
    levelMode: "easy",
    easyReadingOnly: true,
    count: 6,
  });
  assert.equal(easyReadingQueue.length, 6);
  assert.ok(
    easyReadingQueue.every((i) => i.section === "Reading" && i.part === "passage" && i.difficulty <= 2),
    "easyReadingOnly must return easy reading comprehension passages (diff 1-2)",
  );

  const examQueue = selectDrillQueueByLevelMode(freshState, eltisCoachBank, { levelMode: "exam", count: 8 });
  assert.equal(examQueue.length, 8);
  assert.ok(examQueue.every((i) => i.difficulty >= 3), "exam drill queue must contain only diff 3-5 items");

  const progressiveQueue = selectDrillQueueByLevelMode(freshState, eltisCoachBank, {
    levelMode: "progressive",
    count: 8,
  });
  assert.equal(progressiveQueue.length, 8);
  assert.ok(progressiveQueue[0].difficulty <= 2, "progressive queue should open with easy item");
  assert.ok(progressiveQueue[progressiveQueue.length - 1].difficulty >= 3, "progressive queue should escalate to ELTiS level");

  // Verify part="vocabulary" filtering across all difficulty modes
  for (const mode of ["easy", "progressive", "exam"]) {
    const vocabQueue = selectDrillQueueByLevelMode(freshState, eltisCoachBank, {
      part: "vocabulary",
      levelMode: mode,
      count: 8,
    });
    assert.equal(vocabQueue.length, 8, `vocab ${mode} queue should return 8 items`);
    assert.ok(vocabQueue.every((i) => i.part === "vocabulary"), `vocab ${mode} queue must only contain vocabulary items`);
    if (mode === "easy") {
      assert.ok(vocabQueue.every((i) => i.difficulty <= 2), "vocab easy queue must only contain diff 1-2");
    }
    if (mode === "exam") {
      assert.ok(vocabQueue.every((i) => i.difficulty >= 3), "vocab exam queue must only contain diff 3-5");
    }
  }

  // completedTopics persistence helper
  const completedState = markTopicCompleted(freshState, "simple-past");
  assert.deepEqual(completedState.completedTopics, ["simple-past"]);
  assert.deepEqual(markTopicCompleted(completedState, "simple-past").completedTopics, ["simple-past"]);
});

test("buildExamReport excludes technical failures and marks unevaluated axes as insufficient_data", () => {
  const items = eltisCoachBank.filter((i) => i.id === "ec-l01" || i.id === "ec-r11");
  const active = {
    id: "exam-tech-test",
    mode: "sprint-24",
    seed: "s1",
    itemIds: items.map((i) => i.id),
    index: 1,
    answers: { "ec-r11": items.find((i) => i.id === "ec-r11").answer },
    eliminated: {},
    playCounts: {},
    technicalFailures: ["ec-l01"],
    startedAt: Date.now() - 60_000,
    elapsedSec: 60,
  };
  const report = buildExamReport(eltisCoachBank, active, 60);
  assert.equal(report.total, 2);
  assert.equal(report.evaluatedTotal, 1);
  assert.deepEqual(report.technicalFailures, ["ec-l01"]);
  assert.equal(report.correct, 1);
  assert.equal(report.percent, 100);
  assert.equal(report.axisBreakdown.listening.status, "insufficient_data");
  assert.equal(report.axisBreakdown.listening.percent, null);
  assert.equal(report.axisBreakdown.grammar.status, "evaluated");
  assert.equal(report.axisBreakdown.grammar.percent, 100);
});

test("SM-2 intervals, optimal ROI session, heatmap, and score scaling work consistently", () => {
  assert.equal(levelForScore(652), 3);
  assert.equal(levelForScore(670), 4);
  assert.equal(levelForScore(704), 5);
  assert.ok(estimateScaledScore(45, 50, 4.5) >= 704);
  assert.ok(estimateScaledScore(10, 50, 4) < 600);

  // Neutral default baseline (no hardcoded personal PII or scores)
  const neutral = blankEltisCoachState("2026-11-27");
  assert.equal(neutral.baseline.studentName, "");
  assert.equal(neutral.baseline.overall, DEFAULT_ELTIS_BASELINE.overall);
  assert.equal(neutral.baseline.hasOfficialReport, false);
  assert.equal(neutral.professorPrefs.ttsTier, "fast");
  assert.equal("customGeminiKey" in neutral.professorPrefs, false);

  // Legacy customGeminiKey is stripped cleanly on normalize
  const scrubbed = normalizeEltisCoachState({
    version: 1,
    professorPrefs: { autoSpeak: true, voiceRate: 1.0, ttsTier: "fast", customGeminiKey: "AIzaSecret" },
  });
  assert.equal("customGeminiKey" in scrubbed.professorPrefs, false);

  // Test adaptive priority with a configured official baseline
  let state = {
    ...blankEltisCoachState("2026-11-27"),
    baseline: { ...ANA_OFFICIAL_BASELINE, skills: { ...ANA_OFFICIAL_BASELINE.skills } },
  };
  assert.equal(state.baseline.overall, ANA_OFFICIAL_BASELINE.overall);
  const initialProj = computeProjectedProfile(state, eltisCoachBank);
  assert.equal(initialProj.projectedOverall, 652);
  assert.equal(initialProj.deltaFromBaseline, 0);
  assert.equal(initialProj.gapToLevel5, 52);
  assert.equal(initialProj.recommendedNextAxis, "grammar");

  const grammarItem = eltisCoachBank.find((i) => i.id === "ec-r11");
  const wrongOpt = grammarItem.options.find((o) => o !== grammarItem.answer);
  const t0 = new Date("2026-11-27T12:00:00.000Z");

  state = recordDrillAnswer(state, grammarItem, wrongOpt, 52, t0);
  assert.ok(state.mistakeQueue.includes("ec-r11"));
  assert.equal(state.drillMastery["ec-r11"].intervalHours, 0);

  // Optimal session must immediately prioritize the missed grammar item
  const optimal = buildOptimalSession(state, eltisCoachBank, 8, t0);
  assert.equal(optimal.length, 8);
  assert.equal(optimal[0].id, "ec-r11");

  // Answering correctly clears mistakeQueue and schedules bounded SM-2 reviews (24 -> 72 -> 168 -> 336 -> 336, reset to 0 on miss)
  state = recordDrillAnswer(state, grammarItem, grammarItem.answer, 28, t0);
  assert.ok(!state.mistakeQueue.includes("ec-r11"));
  assert.equal(state.drillMastery["ec-r11"].intervalHours, 24);
  assert.equal(countDueReviews(state, new Date("2026-11-28T13:00:00.000Z")), 1);

  let sm2State = state;
  for (const expectedHours of [72, 168, 336, 336]) {
    sm2State = recordDrillAnswer(sm2State, grammarItem, grammarItem.answer, 25, t0);
    assert.equal(sm2State.drillMastery["ec-r11"].intervalHours, expectedHours);
  }
  sm2State = recordDrillAnswer(sm2State, grammarItem, wrongOpt, 40, t0);
  assert.equal(sm2State.drillMastery["ec-r11"].intervalHours, 0);
  assert.equal(sm2State.drillMastery["ec-r11"].streak, 0);

  // Unseen transfer partner of an active mistake is surfaced by buildOptimalSession
  const transferSource = eltisCoachBank.find((i) => i.id === "ec-x15");
  const transferWrong = transferSource.options.find((o) => o !== transferSource.answer);
  const transferState = recordDrillAnswer(
    blankEltisCoachState("2026-11-27"),
    transferSource,
    transferWrong,
    40,
    t0,
  );
  const transferSession = buildOptimalSession(transferState, eltisCoachBank, 8, t0);
  assert.ok(
    transferSession.some((i) => i.id === "ec-x16"),
    "Expected unseen transfer partner ec-x16 to be prioritized when ec-x15 is in mistakeQueue",
  );

  // normalizeEltisCoachState clamps invalid correct > attempts
  const clamped = normalizeEltisCoachState({
    version: 1,
    drillMastery: {
      "ec-r11": {
        attempts: 2,
        correct: 9,
        streak: 1,
        lastAnswer: grammarItem.answer,
        lastCorrect: true,
      },
    },
  });
  assert.equal(clamped.drillMastery["ec-r11"].correct, 2);

  // extractEvidenceHighlight handles curly quotes and em-dashes with exact slicing
  const smartText = "The teacher’s note—unlike the poster—says “bring safety goggles before noon.”";
  const smartHit = extractEvidenceHighlight(smartText, "teacher's note-unlike the poster");
  assert.ok(smartHit);
  assert.equal(smartHit.before + smartHit.match + smartHit.after, smartText);
  assert.equal(smartHit.match, "teacher’s note—unlike the poster");

  const heatmap = computeMicroSkillHeatmap(state, eltisCoachBank);
  assert.ok(heatmap.some((h) => h.microSkill === grammarItem.microSkill && h.attempted === 1 && h.primaryAxis === "grammar"));

  const nudge = getStrategyNudgePt(grammarItem);
  assert.equal(nudge.steps.length, 2);
  assert.ok(nudge.title.length > 5);

  const reason = getItemReasonTagPt(grammarItem, state, initialProj);
  assert.ok(reason.length > 5);

  const passageItem = eltisCoachBank.find((i) => i.id === "ec-r35");
  const hit = extractEvidenceHighlight(passageItem.passage, passageItem.evidenceCue);
  assert.ok(hit && hit.match.length >= 10);

  for (const book of ELTIS_LEVEL5_STRATEGIES) {
    assert.ok(book.axis.length > 0 && book.avoidPt.length > 10 && book.applyPt.length > 10);
  }
});

test("Gemini helpers detect Vertex vs AI Studio keys, redact secrets, and package clean WAV", () => {
  const vertex = resolveGeminiEndpoint("gemini-3.8-flash", "AQ.example-key", "vertex");
  assert.equal(vertex.isVertex, true);
  assert.match(vertex.url, /aiplatform\.googleapis\.com/);

  const studio = resolveGeminiEndpoint("gemini-3.8-flash", "AQ.example-key", "studio");
  assert.equal(studio.isVertex, false);
  assert.match(studio.url, /generativelanguage\.googleapis\.com/);

  const redacted = redactGeminiSecrets("Failed AIzaSySecret123 and AQ.Ab8Secret_Key-99");
  assert.doesNotMatch(redacted, /AIzaSySecret123|AQ\.Ab8Secret_Key-99/);

  const pcm = Buffer.alloc(24000 * 2);
  pcm.writeInt16LE(12000, 1000);
  const cleaned = cleanGeminiTtsPcm(pcm, 24000);
  const wav = pcm16ToWav(cleaned, 24000, 1);
  assert.equal(wav.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(wav.subarray(8, 12).toString("ascii"), "WAVE");

  const extractedWav = extractPcm16FromGeminiAudio(wav, "audio/wav");
  assert.ok(extractedWav);
  assert.equal(extractedWav.sampleRate, 24000);
  assert.equal(extractedWav.channels, 1);
  assert.equal(extractedWav.pcm.length, cleaned.length);

  const extractedRaw = extractPcm16FromGeminiAudio(pcm, "audio/L16;codec=pcm;rate=24000");
  assert.ok(extractedRaw);
  assert.equal(extractedRaw.sampleRate, 24000);
  assert.equal(extractedRaw.pcm.length, pcm.length);

  const biasedPcm = Buffer.alloc(24000 * 2);
  for (let i = 0; i < 24000; i++) biasedPcm.writeInt16LE(i % 2 === 0 ? 4000 : -2000, i * 2);
  const mastered = masterStudioPcm16(biasedPcm, 24000);
  let maxAbs = 0;
  for (let i = 0; i < Math.floor(mastered.length / 2); i++) {
    maxAbs = Math.max(maxAbs, Math.abs(mastered.readInt16LE(i * 2)));
  }
  assert.ok(maxAbs >= 25000 && maxAbs <= 28000, `mastered peak=${maxAbs}`);

  const localReply = buildLocalEltisTutorResponse("Qual a diferença entre despite e although?");
  assert.match(localReply.answer, /despite/i);
  assert.ok(localReply.memoryRule && localReply.memoryRule.includes("Despite"));
  assert.equal(localReply.director?.startAxis, "grammar");
  assert.equal(localReply.director?.startMicroSkill, "Despite vs Although");
  assert.ok(localReply.director?.actionLabel);

  const examReply = buildLocalEltisTutorResponse("Quero fazer um simulado rápido agora");
  assert.equal(examReply.director?.startExamMode, "sprint-24");

  const musicReply = buildLocalEltisTutorResponse("Quero ouvir músicas e treinar verbos");
  assert.equal(musicReply.director?.switchToTraditional, true);

  const sanitized = sanitizeEltisDirector({
    openTab: "drills",
    startMicroSkill: "Despite vs Although",
    startExamMode: "full-50",
    openLessonId: "b1-narrativas-02",
    switchToTraditional: true,
    actionLabel: "Ir para lição",
  });
  assert.equal(sanitized?.openLessonId, "b1-narrativas-02");
  assert.equal(sanitized?.startExamMode, "full-50");
  assert.equal(sanitized?.switchToTraditional, true);

  const freshNorm = normalizeEltisCoachState({ version: 1, dailyAnswered: 0 });
  assert.equal(freshNorm.onboardingCompleted, false);
  const returningNorm = normalizeEltisCoachState({
    version: 1,
    dailyDay: freshNorm.dailyDay,
    dailyAnswered: 3,
  });
  assert.equal(returningNorm.onboardingCompleted, true);
});

test("getProfessorPersona adapts title, grammar, and greeting to Pinky or Sparky", () => {
  const pinky = getProfessorPersona("pinky");
  assert.equal(pinky.name, "Professora Pinky");
  assert.equal(pinky.article, "a");
  assert.equal(pinky.ofArticle, "da");
  assert.match(pinky.greeting("Ana"), /Professora Pinky/);
  assert.match(pinky.greeting("Ana"), /sua professora particular/i);

  const sparky = getProfessorPersona("sparky");
  assert.equal(sparky.name, "Professor Sparky");
  assert.equal(sparky.article, "o");
  assert.equal(sparky.ofArticle, "do");
  assert.match(sparky.greeting("Rafael"), /Professor Sparky/);
  assert.match(sparky.greeting("Rafael"), /seu professor particular/i);
});

test("pedagogical highlighter colors keywords without altering source text", () => {
  const sample =
    "No ELTiS, 'although' exige sujeito + verbo, mas 'despite' pede substantivo/-ing. Atenção à armadilha para bater 704+ no Nível 5 em Gramática!";
  const explicit = sanitizePedagogicalHighlights([
    { phrase: "although", tone: "english" },
    { phrase: "sujeito + verbo", tone: "rule" },
    { phrase: "despite", tone: "english" },
    { phrase: "armadilha", tone: "trap" },
    { phrase: "bad-tone-phrase", tone: "unknown" },
    { phrase: "x", tone: "rule" },
  ]);
  assert.equal(explicit?.length, 4);

  const segments = tokenizePedagogicalText(sample, explicit);
  assert.equal(segments.map((s) => s.text).join(""), sample);

  const highlighted = segments.filter((s) => Boolean(s.tone));
  assert.ok(highlighted.length >= 5);
  assert.equal(highlighted.find((s) => s.text === "although")?.tone, "english");
  assert.equal(highlighted.find((s) => s.text === "sujeito + verbo")?.tone, "rule");
  assert.equal(highlighted.find((s) => s.text === "armadilha")?.tone, "trap");

  const chatSegments = tokenizePedagogicalText(sample, explicit, { excludeTones: ["english"] });
  assert.equal(chatSegments.map((segment) => segment.text).join(""), sample);
  assert.ok(chatSegments.every((segment) => segment.tone !== "english"));
  assert.equal(chatSegments.find((segment) => segment.text === "substantivo/-ing")?.tone, "rule");
  const scoreText = "Nota 652, meta 704+, Nível 5";
  assert.deepEqual(tokenizePedagogicalText(scoreText), [{ text: scoreText }]);

  const takeaways = extractHighlightedTakeaways(segments, 4);
  assert.equal(takeaways.length, 4);
  assert.ok(takeaways.every((t) => !t.label.startsWith("'") && !t.label.endsWith("'")));

  const passage = "Although the lab opened early, the sensors failed; however, students recovered the data.";
  const signals = tokenizeEnglishSignals(passage);
  assert.equal(signals.map((s) => s.text).join(""), passage);
  assert.ok(signals.some((s) => s.tone === "english" && s.text.toLowerCase() === "however"));

  const localDespite = buildLocalEltisTutorResponse("Qual a diferença entre despite e although?");
  assert.ok(localDespite.highlights && localDespite.highlights.length >= 4);
  for (const h of localDespite.highlights) {
    assert.ok(localDespite.answer.toLowerCase().includes(h.phrase.toLowerCase()), h.phrase);
  }
});

test("Professor strips stage directions from chat and the spoken script", () => {
  const scripted = "[sorrindo] Olá, Ana! *pausa*\nTom: acolhedor\nLeia com calma\nInstrução: devagar";
  assert.equal(sanitizeTutorAnswer(scripted), "Olá, Ana!");
  assert.equal(sanitizeEltisSpeechText(scripted), "Olá, Ana!");
  assert.equal(sanitizeEltisSpeechText("ELTiS → 2 × 3"), "Eltis para 2 vezes 3");
});

test("local Professor gives study advice without repeating the score or target level", () => {
  const questions = [
    "Qual a diferença entre despite e although?",
    "Como melhorar na leitura nas entrelinhas?",
    "Como uso o Past Perfect?",
    "Por onde devo começar meu estudo hoje?",
    "Pode me ajudar?",
  ];

  for (const question of questions) {
    const reply = buildLocalEltisTutorResponse(question);
    assert.doesNotMatch(
      [reply.answer, reply.memoryRule].join(" "),
      /\b(?:652|704|nível 5|potencial de ganho|maior ganho)\b/i,
    );
    for (const cue of reply.highlights ?? []) {
      assert.ok(reply.answer.includes(cue.phrase), cue.phrase);
      assert.ok(["rule", "trap", "focus"].includes(cue.tone), cue.tone);
    }
  }
});

test("ELTiS video lessons catalog (8 english_foundations + 6 exam_strategy), Gemini art sprites, illustrations, WAV audio, timings, and question links are complete", () => {
  assert.equal(ELTIS_VIDEO_EPISODES.length, 14);
  const foundations = ELTIS_VIDEO_EPISODES.filter((ep) => ep.track === "english_foundations");
  const strategy = ELTIS_VIDEO_EPISODES.filter((ep) => ep.track === "exam_strategy");
  assert.equal(foundations.length, 8);
  assert.equal(strategy.length, 6);

  const seenIds = new Set();
  const root = process.cwd();
  const bankById = new Map(eltisCoachBank.map((i) => [i.id, i]));

  for (const frame of ["closed", "small", "mid", "open", "blink"]) {
    assert.ok(
      existsSync(join(root, "public", "avatars", "pinky-video", `${frame}.png`)),
      `Missing sprite ${frame}`,
    );
  }
  assert.ok(existsSync(join(root, "public", "audio", "eltis-video", "timings.json")));

  for (const ep of ELTIS_VIDEO_EPISODES) {
    assert.ok(!seenIds.has(ep.id), `Duplicate episode id ${ep.id}`);
    seenIds.add(ep.id);
    const expectedScenes = ep.track === "english_foundations" ? 7 : 4;
    assert.equal(ep.scenes.length, expectedScenes, `${ep.id} scene count`);
    assert.ok(ep.durationSec > 10, `${ep.id} durationSec`);
    assert.ok(ep.practiceCta.label.length > 5, `${ep.id} practiceCta`);
    assert.ok(existsSync(join(root, "public", ep.illustration.replace(/^\//, ""))), ep.illustration);
    const wavPath = join(root, "public", ep.audioSrc.replace(/^\//, ""));
    assert.ok(existsSync(wavPath), ep.audioSrc);
    const wavHeader = readFileSync(wavPath).subarray(0, 44);
    assert.equal(wavHeader.subarray(0, 4).toString("ascii"), "RIFF", `${ep.id} RIFF`);
    assert.equal(wavHeader.subarray(8, 12).toString("ascii"), "WAVE", `${ep.id} WAVE`);
    assert.equal(wavHeader.readUInt32LE(24), 24000, `${ep.id} 24kHz wideband`);
    assert.equal(wavHeader.readUInt16LE(34), 16, `${ep.id} 16-bit PCM`);

    // Every video episode must resolve valid guided (diff 1-2) and ELTiS (diff 3-5) question IDs
    assert.ok(Array.isArray(ep.guidedQuestionIds) && ep.guidedQuestionIds.length >= 2, `${ep.id} guidedQuestionIds`);
    assert.ok(Array.isArray(ep.eltisQuestionIds) && ep.eltisQuestionIds.length >= 2, `${ep.id} eltisQuestionIds`);
    for (const qId of ep.guidedQuestionIds) {
      const q = bankById.get(qId);
      assert.ok(q, `${ep.id} missing guided question ${qId}`);
      assert.ok(q.difficulty <= 2, `${ep.id}/${qId} guided must be diff 1-2, got ${q.difficulty}`);
    }
    for (const qId of ep.eltisQuestionIds) {
      const q = bankById.get(qId);
      assert.ok(q, `${ep.id} missing ELTiS question ${qId}`);
      assert.ok(q.difficulty >= 3, `${ep.id}/${qId} ELTiS must be diff 3-5, got ${q.difficulty}`);
    }

    let prevEnd = 0;
    for (const scene of ep.scenes) {
      assert.ok(scene.label.length > 2, scene.id);
      assert.ok(scene.subtitle.length > 10, scene.id);
      assert.ok(scene.narrationPt.length > 40, scene.id);
      assert.doesNotMatch(scene.narrationPt, /Gemini|Flash|Neural/i, scene.id);
      assert.ok(scene.startSec >= prevEnd - 0.01, `${ep.id}/${scene.id} startSec`);
      assert.ok(scene.endSec > scene.startSec, `${ep.id}/${scene.id} endSec`);
      prevEnd = scene.endSec;
    }

    const midHit = getEpisodeSceneAtTime(ep, ep.scenes[2].startSec + 0.5);
    assert.equal(midHit.sceneIndex, 2);
  }

  const withWatched = normalizeEltisCoachState({
    version: 1,
    watchedVideos: ["ep01-mapa-eltis", "ep01-mapa-eltis", "ep04-gramatica-nivel5"],
  });
  assert.deepEqual(withWatched.watchedVideos, ["ep01-mapa-eltis", "ep04-gramatica-nivel5"]);

  const dirLessons = sanitizeEltisDirector({ openTab: "lessons", actionLabel: "Abrir aulas" });
  assert.equal(dirLessons?.openTab, "lessons");

  const videoReply = buildLocalEltisTutorResponse("Quero assistir uma videoaula sobre o ELTiS");
  assert.equal(videoReply.director?.openTab, "lessons");
});

test("academic Reading practice includes four original inference items and locatable clues", () => {
  const topic = ELTIS_STUDY_TOPICS.find(({ id }) => id === "evidence");
  const queues = [
    selectDrillQueueByLevelMode(blankEltisCoachState(), eltisCoachBank, {
      questionIds: topic.guidedQuestionIds, levelMode: "easy",
    }),
    selectDrillQueueByLevelMode(blankEltisCoachState(), eltisCoachBank, {
      questionIds: topic.eltisQuestionIds, levelMode: "exam",
    }),
  ];
  const newItems = queues.flat().filter(({ id }) => id.startsWith("ec-reading-evidence-"));
  assert.deepEqual(newItems.map(({ difficulty }) => difficulty), [2, 2, 3, 5]);
  for (const item of newItems) {
    assert.equal(item.pool, "training");
    assert.equal(item.practiceOnly, true);
    assert.deepEqual(item.axes, ["reading", "inferential"]);
    assert.ok(extractEvidenceHighlight(item.passage, item.evidenceCue), item.id);
    assert.equal(new Set(item.options).size, 4);
    assert.ok(item.options.includes(item.answer), item.id);
    assert.ok(item.options.filter((opt) => opt !== item.answer).every((opt) => item.distractorNotesPt[opt]), item.id);
  }
  for (const mode of ["full-50", "sprint-24"]) {
    assert.equal(
      selectExamBlueprint(eltisCoachBank, mode, { seed: "no-topic-drills" })
        .some(({ id }) => id.startsWith("ec-reading-evidence-")), false,
    );
  }
});
