import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { isEltisFocusEligible } from "../src/lib/eltis-focus-access.ts";
import { lessons } from "../src/lib/curriculum.ts";
import {
  ANA_OFFICIAL_BASELINE,
  blankEltisCoachState,
  buildOptimalSession,
  computeMicroSkillHeatmap,
  computeProjectedProfile,
  countDueReviews,
  estimateScaledScore,
  extractEvidenceHighlight,
  getItemReasonTagPt,
  getStrategyNudgePt,
  levelForScore,
  normalizeEltisCoachState,
  orderEltisOptions,
  recordDrillAnswer,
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

test("eltisCoachBank contains 78 unique items with valid options, audio assets, and microSkills", () => {
  assert.equal(eltisCoachBank.length, 78);
  const ids = new Set(eltisCoachBank.map((i) => i.id));
  assert.equal(ids.size, 78);

  const listening = eltisCoachBank.filter((i) => i.section === "Listening");
  const reading = eltisCoachBank.filter((i) => i.section === "Reading");
  assert.equal(listening.length, 36);
  assert.equal(reading.length, 42);

  const audioDir = join(process.cwd(), "public", "audio", "exams", "v2");
  for (const item of eltisCoachBank) {
    assert.equal(item.options.length, 4);
    assert.equal(new Set(item.options).size, 4, item.id);
    assert.ok(item.options.includes(item.answer), item.id);
    assert.ok(item.explanationPt.length > 15, item.id);
    assert.ok(item.trapPt.length > 10, item.id);
    assert.ok(item.evidenceCue.length > 3, item.id);
    assert.ok(item.microSkill.length > 3, item.id);
    assert.ok(item.targetSec >= 30 && item.targetSec <= 90, item.id);
    if (item.audioId) {
      assert.ok(existsSync(join(audioDir, `${item.audioId}-sparky.mp3`)), item.audioId);
      assert.ok(existsSync(join(audioDir, `${item.audioId}-pinky.mp3`)), item.audioId);
    }
  }

  const lessonIds = new Set(lessons.map((l) => l.id));
  for (const link of ELTIS_CURATED_SPARKY_LESSONS) {
    assert.ok(lessonIds.has(link.lessonId), `Missing curated lesson ${link.lessonId}`);
  }
});

test("ELTiS study topics lead to harder questions in the same track with balanced, stable choices", () => {
  for (const topic of ELTIS_STUDY_TOPICS) {
    const items = topic.questionIds.map((id) => eltisCoachBank.find((item) => item.id === id));
    assert.equal(new Set(topic.questionIds).size, 4, topic.id);
    assert.equal(items.filter((item) => item?.id.startsWith("ec-study-") && item.difficulty === 5).length, 2, topic.id);
    if (topic.sparkyLessonId) assert.ok(lessons.some((lesson) => lesson.id === topic.sparkyLessonId));
    const correctSlots = items.map((item, index) => {
      assert.equal(item?.section, topic.track);
      if (topic.track === "Listening") {
        assert.ok(item.transcript, item.id);
        if (item.id.startsWith("ec-study-")) assert.ok(item.transcript.includes(item.evidenceCue), item.id);
      }
      const options = orderEltisOptions(item, index, "study-session");
      assert.deepEqual(options, orderEltisOptions(item, index, "study-session"));
      assert.deepEqual([...options].sort(), [...item.options].sort());
      return options.indexOf(item.answer);
    });
    assert.deepEqual(correctSlots.sort(), [0, 1, 2, 3]);
  }
});

test("exam blueprints produce exact 50q and 24q ELTiS distributions", () => {
  const full50 = selectExamBlueprint(eltisCoachBank, "full-50");
  assert.equal(full50.length, 50);
  assert.equal(full50.filter((i) => i.section === "Listening").length, 24);
  assert.equal(full50.filter((i) => i.section === "Reading").length, 26);

  const sprint24 = selectExamBlueprint(eltisCoachBank, "sprint-24");
  assert.equal(sprint24.length, 24);
  assert.equal(sprint24.filter((i) => i.section === "Listening").length, 12);
  assert.equal(sprint24.filter((i) => i.section === "Reading").length, 12);
});

test("SM-2 intervals, optimal ROI session, heatmap, and score scaling work consistently", () => {
  assert.equal(levelForScore(652), 3);
  assert.equal(levelForScore(670), 4);
  assert.equal(levelForScore(704), 5);
  assert.ok(estimateScaledScore(45, 50, 4.5) >= 704);
  assert.ok(estimateScaledScore(10, 50, 4) < 600);

  let state = blankEltisCoachState("2026-11-27");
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

  // Answering correctly clears mistakeQueue and schedules 24h SM-2 review
  state = recordDrillAnswer(state, grammarItem, grammarItem.answer, 28, t0);
  assert.ok(!state.mistakeQueue.includes("ec-r11"));
  assert.equal(state.drillMastery["ec-r11"].intervalHours, 24);
  assert.equal(countDueReviews(state, new Date("2026-11-28T13:00:00.000Z")), 1);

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

test("ELTiS video lessons catalog, Gemini art sprites, illustrations, WAV audio, and timings are complete", () => {
  assert.equal(ELTIS_VIDEO_EPISODES.length, 6);
  const seenIds = new Set();
  const root = process.cwd();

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
    assert.equal(ep.scenes.length, 4, `${ep.id} scene count`);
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
