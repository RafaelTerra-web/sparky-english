import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { isEltisFocusEligible } from "../src/lib/eltis-focus-access.ts";
import { lessons } from "../src/lib/curriculum.ts";
import {
  applyCompletedExamToState,
  blankEltisCoachState,
  buildExamReport,
  buildOptimalSession,
  computeMicroSkillHeatmap,
  computeProjectedProfile,
  countDueReviews,
  DEFAULT_ELTIS_BASELINE,
  estimateScaledScore,
  extractEvidenceHighlight,
  extractTableEvidenceMatches,
  getItemReasonTagPt,
  getStrategyNudgePt,
  levelForScore,
  markPlanBlockCompleted,
  markTopicCompleted,
  mergeEltisCoachStates,
  normalizeEltisCoachState,
  orderEltisOptions,
  recordDrillAnswer,
  selectDrillQueueByLevelMode,
  selectExamBlueprint,
  updatePlanDuration,
} from "../src/lib/eltis-coach-state.ts";
import {
  ELTIS_CURATED_SPARKY_LESSONS,
  ELTIS_LEVEL5_STRATEGIES,
  eltisCoachBank,
} from "../src/lib/eltis-coach-bank.ts";
import {
  applyExamAnswer,
  applyExamPlay,
  createServerExamSession,
  gradeServerExam,
  startReadingSection,
  toPublicExamSession,
} from "../src/lib/eltis-exam-engine.ts";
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
import { ELTIS_DEMO_VIDEOS } from "../src/lib/eltis-demo-videos.ts";
import { ELTIS_CANONICAL_MICRO_SKILL_IDS } from "../src/lib/eltis-taxonomy.ts";
import { buildDailyStudyPlan } from "../src/lib/eltis-study-plan.ts";
import { ELTIS_PENDING_REGEN_AUDIO_IDS } from "../src/lib/eltis-voice-policy.ts";
import {
  answerEltisDiagnostic,
  estimateEltisDiagnosticBaseline,
  startEltisDiagnostic,
} from "../src/lib/adaptive-cat.ts";
import { eltisVerbBank, eltisVerbCards, mergeVerbReviews, blankVerbReview } from "../src/lib/verb-practice.ts";
import { getRemediationCardForItem } from "../src/lib/eltis-remediation.ts";
import { emptyRewardState, recordEltisMilestone } from "../src/lib/rewards.ts";
import { createEltisOfflinePack } from "../src/lib/offline-pack.ts";
import {
  extractHighlightedTakeaways,
  sanitizePedagogicalHighlights,
  tokenizeEnglishSignals,
  tokenizePedagogicalText,
} from "../src/lib/eltis-pedagogical-highlighter.ts";

test("isEltisFocusEligible enables all signed-in accounts by default and respects explicit allowlist", () => {
  assert.equal(isEltisFocusEligible(null), false);
  assert.equal(isEltisFocusEligible({ name: "Estudante Teste", email: "student@example.com" }, ""), true);
  assert.equal(isEltisFocusEligible({ name: "Usuario Padrao", email: "peer@example.com" }, ""), true);

  assert.equal(
    isEltisFocusEligible({ name: "Estudante", email: "student@example.com" }, "other@example.com"),
    false,
  );
  assert.equal(
    isEltisFocusEligible({ name: "Estudante", email: "SPECIAL@example.com" }, "special@example.com"),
    true,
  );
});

test("eltisCoachBank contains >=360 unique items with tiered difficulties, valid options, audio assets, glossaries, and canonical microSkills", () => {
  assert.ok(eltisCoachBank.length >= 360, `Expected >=360 items, got ${eltisCoachBank.length}`);
  const ids = new Set(eltisCoachBank.map((i) => i.id));
  assert.equal(ids.size, eltisCoachBank.length);

  const listening = eltisCoachBank.filter((i) => i.section === "Listening");
  const reading = eltisCoachBank.filter((i) => i.section === "Reading");
  assert.ok(listening.length >= 110, `Expected >=110 listening items, got ${listening.length}`);
  assert.ok(reading.length >= 240, `Expected >=240 reading items, got ${reading.length}`);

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
  const listeningAudioIds = full50.filter((i) => i.section === "Listening").map((i) => i.audioId);
  assert.equal(new Set(listeningAudioIds).size, 24, "every Listening question in full-50 must have a distinct audioId");
  assert.ok(
    listeningAudioIds.every((id) => !id || !ELTIS_PENDING_REGEN_AUDIO_IDS.has(id)),
    "fresh full-50 must not pick pending-regeneration defective audioId",
  );

  const cleanCheck50 = selectExamBlueprint(eltisCoachBank, "full-50", { seed: "clean-check" });
  const cleanCheck50AudioIds = cleanCheck50.filter((i) => i.section === "Listening").map((i) => i.audioId);
  assert.equal(new Set(cleanCheck50AudioIds).size, 24);
  assert.ok(cleanCheck50AudioIds.every((id) => !id || !ELTIS_PENDING_REGEN_AUDIO_IDS.has(id)));

  const cleanCheck24 = selectExamBlueprint(eltisCoachBank, "sprint-24", { seed: "clean-check-24" });
  const cleanCheck24AudioIds = cleanCheck24.filter((i) => i.section === "Listening").map((i) => i.audioId);
  assert.equal(new Set(cleanCheck24AudioIds).size, 12);
  assert.ok(cleanCheck24AudioIds.every((id) => !id || !ELTIS_PENDING_REGEN_AUDIO_IDS.has(id)));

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

  // Test adaptive priority with a configured official baseline fixture
  const sampleOfficialBaseline = {
    studentName: "Estudante Teste",
    organization: "Escola Exemplo",
    testDate: "2026-11-27",
    hasOfficialReport: true,
    targetLevel: 5,
    targetScore: 704,
    overall: 652,
    skills: {
      listening: 663,
      reading: 642,
      vocabulary: 648,
      grammar: 621,
      literal: 679,
      inferential: 626,
    },
  };
  let state = {
    ...blankEltisCoachState("2026-11-27"),
    baseline: { ...sampleOfficialBaseline, skills: { ...sampleOfficialBaseline.skills } },
  };
  assert.equal(state.baseline.overall, sampleOfficialBaseline.overall);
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

  // Preserve final spoken syllable after a 60ms voiceless consonant closure gap (e.g. "inste-ad")
  const speechPcm = Buffer.alloc(24000 * 2 * 2); // 2.0s at 24kHz
  for (let s = 0; s < Math.floor(1.7 * 24000); s++) {
    speechPcm.writeInt16LE(Math.round(Math.sin(s * 0.08) * 9000), s * 2);
  }
  // 60ms closure (1.70s -> 1.76s) stays silent (0), then final syllable (1.76s -> 1.94s = 180ms)
  for (let s = Math.floor(1.76 * 24000); s < Math.floor(1.94 * 24000); s++) {
    speechPcm.writeInt16LE(Math.round(Math.sin(s * 0.08) * 9000), s * 2);
  }
  const preservedSpeech = cleanGeminiTtsPcm(speechPcm, 24000);
  assert.equal(preservedSpeech.length, speechPcm.length, "must preserve final syllable after 60ms closure");

  // Trim genuine trailing click burst (<= 140ms) preceded by >= 220ms silence
  const burstPcm = Buffer.alloc(24000 * 2 * 2); // 2.0s at 24kHz
  for (let s = 0; s < Math.floor(1.5 * 24000); s++) {
    burstPcm.writeInt16LE(Math.round(Math.sin(s * 0.08) * 9000), s * 2);
  }
  // 300ms silence (1.50s -> 1.80s), then 80ms burst (1.80s -> 1.88s)
  for (let s = Math.floor(1.8 * 24000); s < Math.floor(1.88 * 24000); s++) {
    burstPcm.writeInt16LE(Math.round(Math.sin(s * 0.15) * 12000), s * 2);
  }
  const trimmedBurst = cleanGeminiTtsPcm(burstPcm, 24000);
  assert.ok(trimmedBurst.length < Math.floor(1.75 * 24000 * 2), "must trim isolated trailing burst after >= 220ms silence");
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
    assert.ok(ep.demoVideo, `${ep.id} missing demoVideo metadata`);
    assert.equal(ep.demoVideo.beats.length, 3, `${ep.id} demoVideo 3 storyboard beats`);
    assert.ok(existsSync(join(root, "public", ep.demoVideo.referenceImage.replace(/^\//, ""))), `${ep.id} demoVideo referenceImage`);
    const brief = ELTIS_DEMO_VIDEOS.find((b) => b.episodeId === ep.id);
    assert.ok(brief && brief.model === "gemini-omni-1.2-flash" && brief.omniPrompt.length > 80, `${ep.id} Omni brief`);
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

test("applyCompletedExamToState feeds mistakeQueue, drillMastery, dailyAnswered, and excludes technicalFailures", () => {
  const form = selectExamBlueprint(eltisCoachBank, "sprint-24", { seed: "feedback-loop-seed" });
  const wrongItem = form[0];
  const rightItem = form[1];
  const techItem = form[2];
  const wrongOpt = wrongItem.options.find((o) => o !== wrongItem.answer);

  const activeExam = {
    id: "exam-feedback-1",
    mode: "sprint-24",
    seed: "feedback-loop-seed",
    itemIds: form.map((i) => i.id),
    index: form.length - 1,
    answers: {
      [wrongItem.id]: wrongOpt,
      [rightItem.id]: rightItem.answer,
      [techItem.id]: "anything",
    },
    eliminated: {},
    playCounts: {},
    itemTimings: {
      [wrongItem.id]: 42,
      [rightItem.id]: 19,
    },
    technicalFailures: [techItem.id],
    startedAt: Date.now() - 600_000,
    elapsedSec: 600,
  };

  const report = buildExamReport(eltisCoachBank, activeExam, 600);
  assert.equal(report.answers[0].elapsedSec, 42);
  assert.equal(report.answers[1].elapsedSec, 19);

  const now = new Date("2026-12-07T14:00:00.000Z");
  let state = blankEltisCoachState("2026-12-07");
  state = applyCompletedExamToState(state, report, eltisCoachBank, now);

  assert.equal(state.activeExam, null);
  assert.equal(state.examHistory.length, 1);
  assert.ok(state.mistakeQueue.includes(wrongItem.id));
  assert.ok(!state.mistakeQueue.includes(rightItem.id));
  assert.ok(!state.mistakeQueue.includes(techItem.id));
  assert.equal(state.drillMastery[wrongItem.id].firstAttemptCorrect, false);
  assert.equal(state.drillMastery[wrongItem.id].avgTimeSec, 42);
  assert.equal(state.drillMastery[rightItem.id].firstAttemptCorrect, true);
  assert.equal(state.drillMastery[techItem.id], undefined);
  assert.equal(state.dailyAnswered, report.evaluatedTotal);

  state = updatePlanDuration(state, 90);
  assert.equal(state.planDuration, 90);
  state = markPlanBlockCompleted(state, "grammar", "2026-12-07");
  assert.deepEqual(state.completedPlanBlocks, ["grammar"]);
});

test("extractTableEvidenceMatches highlights relevant rows and cells for dataTable items", () => {
  for (const id of ["ec-r24", "ec-r25", "ec-x28", "ec-x32"]) {
    const item = eltisCoachBank.find((i) => i.id === id);
    assert.ok(item?.dataTable, `${id} must have dataTable`);
    const match = extractTableEvidenceMatches(item.dataTable, item.evidenceCue);
    assert.ok(match.rows.size >= 1, `${id} must match at least 1 table row`);
    assert.ok(match.cells.size >= 1, `${id} must match at least 1 table cell`);
  }
});

test("PII and hardcoded student references are removed from source and env template", () => {
  const stateSrc = readFileSync(join(process.cwd(), "src", "lib", "eltis-coach-state.ts"), "utf8");
  assert.doesNotMatch(stateSrc, /ANA_OFFICIAL_BASELINE/);
  const envExample = readFileSync(join(process.cwd(), ".env.example"), "utf8");
  assert.doesNotMatch(envExample, /Tenterra|Ni\.pecanha|rafaelmodiecai/i);
  const episodesSrc = readFileSync(join(process.cwd(), "src", "lib", "eltis-video-episodes.ts"), "utf8");
  assert.doesNotMatch(episodesSrc, /Bom treino, Ana/);
});

test("mergeEltisCoachStates combines progress across devices without data loss", () => {
  const baseA = blankEltisCoachState("2026-12-07");
  const baseB = blankEltisCoachState("2026-12-07");
  const itemA = eltisCoachBank.find((i) => i.id === "ec-r11");
  const itemB = eltisCoachBank.find((i) => i.id === "ec-r12");
  assert.ok(itemA && itemB);

  const stateA = markTopicCompleted(
    recordDrillAnswer(baseA, itemA, itemA.answer, 20, new Date("2026-12-07T10:00:00.000Z")),
    "topic-a",
  );
  const stateB = {
    ...recordDrillAnswer(baseB, itemB, itemB.answer, 25, new Date("2026-12-07T11:00:00.000Z")),
    watchedVideos: ["ep01"],
    completedTopics: ["topic-b"],
    mistakeQueue: ["ec-r13"],
  };

  const merged = mergeEltisCoachStates(stateA, stateB);
  assert.ok(merged.drillMastery[itemA.id]);
  assert.ok(merged.drillMastery[itemB.id]);
  assert.ok(merged.completedTopics?.includes("topic-a"));
  assert.ok(merged.completedTopics?.includes("topic-b"));
  assert.ok(merged.watchedVideos.includes("ep01"));
  assert.ok(merged.mistakeQueue.includes("ec-r13"));
  assert.equal(merged.dailyAnswered, 1);
});

test("eltis-exam-engine enforces pool separation, anti-spoiler payload, audioId playCounts, and Reading nav", () => {
  const bankById = new Map(eltisCoachBank.map((i) => [i.id, i]));
  const session = createServerExamSession(eltisCoachBank, "sprint-24", {
    seed: "engine-test-1",
    now: 1_700_000_000_000,
  });

  assert.equal(session.itemIds.length, 24);
  for (const id of session.itemIds) {
    const item = bankById.get(id);
    assert.ok(item, `Missing item ${id}`);
    assert.equal(item.pool ?? "exam", "exam", `Exam item ${id} must belong to exam pool`);
  }

  const pub = toPublicExamSession(session, bankById);
  assert.equal(pub.section, "Listening");
  assert.equal(pub.awaitingReadingStart, false);
  for (const pubItem of pub.items) {
    assert.equal("answer" in pubItem, false);
    assert.equal("explanationPt" in pubItem, false);
    assert.equal("trapPt" in pubItem, false);
    assert.equal("evidenceCue" in pubItem, false);
    assert.equal("transcript" in pubItem, false);
  }

  // audioId playCounts enforcement
  const firstListening = bankById.get(session.itemIds[0]);
  assert.ok(firstListening);
  const audioKey = firstListening.audioId ?? firstListening.id;
  const maxPlays = firstListening.maxPlays ?? (firstListening.part === "math" ? 2 : 1);
  let cur = session;
  for (let i = 0; i < maxPlays; i++) {
    const played = applyExamPlay(cur, audioKey, bankById);
    assert.equal(played.ok, true);
    if (played.ok) cur = played.session;
  }
  const blocked = applyExamPlay(cur, audioKey, bankById);
  assert.equal(blocked.ok, false);

  // Advance through all Listening items to reach awaitingReadingStart
  const listeningCount = session.itemIds.filter((id) => bankById.get(id)?.section === "Listening").length;
  for (let i = 0; i < listeningCount; i++) {
    const item = bankById.get(cur.itemIds[cur.index]);
    assert.ok(item);
    const ansRes = applyExamAnswer(
      cur,
      { itemId: item.id, selected: item.options[0], elapsedSec: 10 },
      bankById,
      1_700_000_010_000 + i * 1000,
    );
    assert.equal(ansRes.ok, true);
    if (ansRes.ok) cur = ansRes.session;
  }
  assert.equal(cur.awaitingReadingStart, true);

  cur = startReadingSection(cur, 1_700_000_100_000);
  assert.equal(cur.awaitingReadingStart, false);
  assert.equal(cur.section, "Reading");

  // Answer Reading items with exact answers and grade on server
  for (let i = cur.index; i < cur.itemIds.length; i++) {
    const item = bankById.get(cur.itemIds[i]);
    assert.ok(item);
    const ansRes = applyExamAnswer(
      cur,
      { itemId: item.id, selected: item.answer, elapsedSec: 15, flagged: i === listeningCount, targetIndex: i + 1 },
      bankById,
      1_700_000_110_000 + i * 1000,
    );
    assert.equal(ansRes.ok, true);
    if (ansRes.ok) cur = ansRes.session;
  }
  assert.ok(cur.flagged.includes(cur.itemIds[listeningCount]));
  // Free navigation back to first Reading item
  const navRes = applyExamAnswer(
    cur,
    { itemId: cur.itemIds[cur.index], targetIndex: listeningCount },
    bankById,
    1_700_000_200_000,
  );
  assert.equal(navRes.ok, true);
  if (navRes.ok) {
    assert.equal(navRes.session.index, listeningCount);
    cur = navRes.session;
  }

  // Reading without targetIndex advances automatically by +1 when selected is provided (R1 -> R2)
  const prevIdx = cur.index;
  const curReadItem = bankById.get(cur.itemIds[prevIdx]);
  assert.ok(curReadItem);
  const autoAdvanceRes = applyExamAnswer(
    cur,
    { itemId: curReadItem.id, selected: curReadItem.answer, elapsedSec: 12 },
    bankById,
    1_700_000_210_000,
  );
  assert.equal(autoAdvanceRes.ok, true);
  if (autoAdvanceRes.ok) {
    assert.equal(autoAdvanceRes.session.index, prevIdx + 1, "Reading answer without targetIndex must advance");
    cur = autoAdvanceRes.session;
  }

  // Last Reading item saves final answer and clamps index cleanly
  const lastIdx = cur.itemIds.length - 1;
  const jumpLastRes = applyExamAnswer(
    cur,
    { itemId: cur.itemIds[cur.index], targetIndex: lastIdx },
    bankById,
    1_700_000_220_000,
  );
  assert.equal(jumpLastRes.ok, true);
  if (jumpLastRes.ok) cur = jumpLastRes.session;
  const lastItem = bankById.get(cur.itemIds[lastIdx]);
  assert.ok(lastItem);
  const lastSaveRes = applyExamAnswer(
    cur,
    { itemId: lastItem.id, selected: lastItem.answer, elapsedSec: 10 },
    bankById,
    1_700_000_230_000,
  );
  assert.equal(lastSaveRes.ok, true);
  if (lastSaveRes.ok) {
    assert.equal(lastSaveRes.session.index, lastIdx);
    assert.equal(lastSaveRes.session.answers[lastItem.id], lastItem.answer);
    cur = lastSaveRes.session;
  }

  const graded = gradeServerExam(cur, eltisCoachBank, 1_700_000_500_000);
  assert.equal(graded.report.total, 24);
  assert.equal(graded.reviewItems.length, 24);
  assert.equal(graded.report.answers[lastIdx]?.selected, lastItem.answer);
  assert.ok(graded.report.estimatedScore >= 500 && graded.report.estimatedScore <= 800);
});

test("Fase 2 psychometrics: canonical micro-skills, 1x directions / 2x math, 3x50q non-overlapping exams, honest 750+ scoring, and gap-proportional study plan", () => {
  for (const item of eltisCoachBank) {
    assert.ok(ELTIS_CANONICAL_MICRO_SKILL_IDS.has(item.microSkill), `Non-canonical microSkill on ${item.id}: ${item.microSkill}`);
    if (item.section === "Listening") {
      assert.equal(item.maxPlays, item.part === "math" ? 2 : 1, `Wrong maxPlays on ${item.id}`);
    }
  }

  const f1 = selectExamBlueprint(eltisCoachBank, "full-50", { seed: "test-f1" });
  const f2 = selectExamBlueprint(eltisCoachBank, "full-50", { seed: "test-f2", recentExamItemIds: f1.map((i) => i.id) });
  const f3 = selectExamBlueprint(eltisCoachBank, "full-50", { seed: "test-f3", recentExamItemIds: [...f1, ...f2].map((i) => i.id) });
  assert.equal(new Set([...f1, ...f2, ...f3].map((i) => i.id)).size, 150);

  // Honest scoring: 100% accuracy across >=40 high-difficulty items reaches 750+ without baseline lock
  let highState = blankEltisCoachState("2026-12-07");
  highState.baseline.overall = 652;
  for (const k of Object.keys(highState.baseline.skills)) {
    highState.baseline.skills[k] = 652;
  }
  const highItems = eltisCoachBank.filter((i) => i.difficulty >= 4).slice(0, 60);
  const tNow = new Date("2026-12-07T14:00:00.000Z");
  for (const item of highItems) {
    highState = recordDrillAnswer(highState, item, item.answer, 20, tNow);
  }
  const highProj = computeProjectedProfile(highState, eltisCoachBank);
  assert.ok(highProj.projectedOverall >= 750, `Expected honest high accuracy to reach >=750, got ${highProj.projectedOverall}`);

  // Gap-proportional study plan gives more minutes to lagging listening axis than grammar at target
  const gapState = blankEltisCoachState("2026-12-07");
  gapState.baseline.targetScore = 720;
  gapState.baseline.skills.listening = 610;
  gapState.baseline.skills.grammar = 730;
  gapState.baseline.skills.reading = 720;
  gapState.baseline.skills.inferential = 720;
  gapState.baseline.skills.vocabulary = 720;
  gapState.baseline.skills.literal = 720;
  gapState.baseline.nextExamDate = "2026-12-15";
  const plan = buildDailyStudyPlan(gapState, eltisCoachBank, 90, new Date("2026-12-07T12:00:00.000Z"));
  const listeningBlock = plan.blocks.find((b) => b.id === "listening");
  const grammarBlock = plan.blocks.find((b) => b.id === "grammar");
  assert.ok(listeningBlock && grammarBlock);
  assert.ok(listeningBlock.minutes > grammarBlock.minutes, `Expected listening (${listeningBlock.minutes}m) > grammar (${grammarBlock.minutes}m)`);
  assert.match(plan.focusSummaryPt, /Reta final/);
});

test("Fase 3 integration: adaptive diagnostic, 85-verb bank, 60s remediation, real-effort streak, and ELTiS offline pack", () => {
  // 1. Adaptive CAT diagnostic (16-18q, zero exam-pool leakage, covers 6 axes)
  let diag = startEltisDiagnostic(eltisCoachBank);
  const byId = new Map(eltisCoachBank.map((i) => [i.id, i]));
  while (!diag.complete && diag.currentItemId) {
    const item = byId.get(diag.currentItemId);
    assert.ok(item);
    assert.notEqual(item.pool, "exam", `Diagnostic leaked exam item ${item.id}`);
    diag = answerEltisDiagnostic(diag, eltisCoachBank, item.id, item.answer);
  }
  assert.ok(diag.complete);
  assert.ok(diag.answers.length >= 16 && diag.answers.length <= 18);
  const calibrated = estimateEltisDiagnosticBaseline(diag, blankEltisCoachState().baseline);
  assert.equal(calibrated.hasOfficialReport, false);
  assert.ok(calibrated.overall >= 650 && calibrated.overall <= 800);

  // 2. Expanded 85-verb bank & merge
  assert.ok(eltisVerbBank.length >= 80, `Expected >=80 verbs, got ${eltisVerbBank.length}`);
  assert.ok(eltisVerbCards.length >= 240);
  const r1 = blankVerbReview();
  r1.items["be:past"] = { attempts: 1, independentSuccesses: 1, stage: 1, dueAt: 1000, lastAttemptAt: 500, lastCorrect: true, lastAssisted: false };
  const r2 = blankVerbReview();
  r2.items["go:past"] = { attempts: 2, independentSuccesses: 1, stage: 1, dueAt: 2000, lastAttemptAt: 900, lastCorrect: true, lastAssisted: false };
  const mergedVerb = mergeVerbReviews(r1, r2);
  assert.ok(mergedVerb.items["be:past"] && mergedVerb.items["go:past"]);

  // 3. 60s remediation cards
  const grammarItem = eltisCoachBank.find((i) => i.part === "grammar");
  assert.ok(grammarItem);
  const card = getRemediationCardForItem(grammarItem);
  assert.ok(card.ruleSummaryPt.length > 20 && Boolean(card.conversationTip));

  // 4. Real-effort streak & passive check-in removed from sparky-app.tsx
  const rewardRes = recordEltisMilestone(emptyRewardState(), "drill-block", new Date("2026-12-07T15:00:00Z"));
  assert.equal(rewardRes.streakAdvanced, true);
  assert.equal(rewardRes.state.streakCount, 1);
  assert.equal(rewardRes.earned, 15);
  const sparkyAppSrc = readFileSync(join(process.cwd(), "src", "components", "sparky-app.tsx"), "utf8");
  assert.doesNotMatch(sparkyAppSrc, /action:\s*["']check-in["']/);

  // 5. ELTiS offline pack (30+ Reading/Grammar/Vocab items, 0 exam-pool)
  const offline = createEltisOfflinePack();
  assert.ok(offline.items.length >= 30);
  assert.ok(offline.strategies.length >= 4);
  for (const item of offline.items) {
    assert.notEqual(item.pool, "exam");
  }
});
