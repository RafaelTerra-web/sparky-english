import test from "node:test";
import assert from "node:assert/strict";
import { eltisCoachBank } from "../src/lib/eltis-coach-bank.ts";
import { blankEltisCoachState, recordDrillAnswer } from "../src/lib/eltis-coach-state.ts";
import {
  buildDailyStudyPlan,
  computeDaysUntilExam,
  computeRealPerformanceSummary,
  FEATURED_STUDY_PLAN_DURATIONS,
  findTransferPartner,
  formatStudyDurationPt,
  STUDY_PLAN_DURATIONS,
} from "../src/lib/eltis-study-plan.ts";
import {
  buildLocalEltisTutorResponse,
  textContainsAnswerLeak,
} from "../src/lib/eltis-gemini-shared.ts";

test("buildDailyStudyPlan sums strictly to selected duration across 15, 30, 45, 60, 90, 120, and 150 minutes", () => {
  const state = blankEltisCoachState("2026-12-01");
  assert.deepEqual([...STUDY_PLAN_DURATIONS], [15, 30, 45, 60, 90, 120, 150]);
  assert.deepEqual([...FEATURED_STUDY_PLAN_DURATIONS], [30, 60, 90, 120, 150]);

  for (const dur of STUDY_PLAN_DURATIONS) {
    const plan = buildDailyStudyPlan(state, eltisCoachBank, dur, new Date("2026-12-01T12:00:00Z"));
    assert.equal(plan.durationMinutes, dur);
    assert.equal(plan.durationLabelPt, formatStudyDurationPt(dur));
    assert.equal(plan.blocks.length, 5);
    const total = plan.blocks.reduce((sum, b) => sum + b.minutes, 0);
    assert.equal(total, dur, `Sum mismatch for ${dur}m`);
    assert.equal(
      plan.totalRecommendedQuestions,
      plan.blocks.reduce((sum, b) => sum + b.recommendedQuestions, 0),
    );
    assert.ok(plan.blocks.every((b) => b.minutes >= 1));
    assert.ok(plan.blocks.every((b) => b.recommendedQuestions >= 1));
    assert.ok(plan.blocks.every((b) => b.cycleLabelPt.startsWith("Ciclo ")));
    assert.ok(plan.blocks.every((b) => /^#[0-9a-f]{6}$/i.test(b.colorToken)));

    if (dur >= 90) {
      assert.equal(plan.suggestedBreaksCount, 2, `Expected 2 ergonomic breaks for ${dur}m`);
      assert.ok(plan.blocks[1].breakAfterPt, `Expected break after grammar for ${dur}m`);
      assert.ok(plan.blocks[2].breakAfterPt, `Expected break after reading_inference for ${dur}m`);
    } else {
      assert.equal(plan.suggestedBreaksCount, 0, `Expected 0 breaks for compact ${dur}m plan`);
    }
  }
});

test("buildDailyStudyPlan defaults to 2h30 (150 min) with exact 3-cycle baseline and adaptive rebalancing on 120m/150m", () => {
  const neutral = blankEltisCoachState("2026-12-01");
  const defaultPlan = buildDailyStudyPlan(neutral, eltisCoachBank, undefined, new Date("2026-12-01T12:00:00Z"));
  assert.equal(defaultPlan.durationMinutes, 150);
  assert.equal(defaultPlan.durationLabelPt, "2h30");
  assert.equal(defaultPlan.suggestedBreaksCount, 2);

  const byId = Object.fromEntries(defaultPlan.blocks.map((b) => [b.id, b.minutes]));
  assert.deepEqual(byId, {
    spaced_review: 25,
    grammar: 35,
    reading_inference: 40,
    listening: 35,
    error_review: 15,
  });

  // 120-minute (2h) baseline exact sum and formatting
  const plan120 = buildDailyStudyPlan(neutral, eltisCoachBank, 120, new Date("2026-12-01T12:00:00Z"));
  assert.equal(plan120.durationMinutes, 120);
  assert.equal(plan120.durationLabelPt, "2h");
  assert.equal(plan120.blocks.reduce((sum, b) => sum + b.minutes, 0), 120);
  assert.equal(plan120.suggestedBreaksCount, 2);

  // Adaptive rebalancing when grammar is weakest, mistakes >= 4, and due reviews >= 4
  let stressed = {
    ...blankEltisCoachState("2026-12-01"),
    baseline: {
      ...neutral.baseline,
      skills: {
        listening: 690,
        reading: 685,
        vocabulary: 680,
        grammar: 600,
        literal: 695,
        inferential: 675,
      },
    },
  };
  const grammarItems = eltisCoachBank.filter((i) => i.axes.includes("grammar")).slice(0, 4);
  for (const item of grammarItems) {
    const wrong = item.options.find((o) => o !== item.answer);
    stressed = recordDrillAnswer(stressed, item, wrong, 45, new Date("2026-12-01T10:00:00Z"));
  }
  const readingItems = eltisCoachBank.filter((i) => i.axes.includes("reading")).slice(0, 4);
  for (const item of readingItems) {
    stressed = recordDrillAnswer(stressed, item, item.answer, 30, new Date("2026-11-28T10:00:00Z"));
  }

  for (const dur of [120, 150]) {
    const adapted = buildDailyStudyPlan(stressed, eltisCoachBank, dur, new Date("2026-12-01T12:00:00Z"));
    assert.equal(adapted.blocks.reduce((sum, b) => sum + b.minutes, 0), dur);
    const adaptedMap = Object.fromEntries(adapted.blocks.map((b) => [b.id, b.minutes]));
    const basePlan = buildDailyStudyPlan(neutral, eltisCoachBank, dur, new Date("2026-12-01T12:00:00Z"));
    const baseMap = Object.fromEntries(basePlan.blocks.map((b) => [b.id, b.minutes]));
    assert.ok(adaptedMap.error_review > baseMap.error_review, `Expected error_review boost at ${dur}m`);
    assert.ok(adaptedMap.grammar >= baseMap.grammar, `Expected grammar maintained/boosted at ${dur}m`);
  }
});

test("computeDaysUntilExam calculates non-negative countdown and handles unset dates", () => {
  assert.equal(computeDaysUntilExam("", new Date("2026-12-01T12:00:00Z")), null);
  assert.equal(computeDaysUntilExam("2026-12-15", new Date("2026-12-01T12:00:00Z")), 14);
  assert.equal(computeDaysUntilExam("2026-11-01", new Date("2026-12-01T12:00:00Z")), 0);
});

test("findTransferPartner locates unseen equivalent item for inferential transfer pairs", () => {
  const state = blankEltisCoachState("2026-12-01");
  const partner = findTransferPartner("ec-x15", state, eltisCoachBank);
  assert.ok(partner);
  assert.equal(partner.id, "ec-x16");
  assert.equal(partner.transferPairId, "inf-pair-01");
});

test("computeRealPerformanceSummary tracks unseen accuracy, retention, and error taxonomy", () => {
  let state = blankEltisCoachState("2026-12-01");
  const grammarItem = eltisCoachBank.find((i) => i.id === "ec-x01");
  const infItem = eltisCoachBank.find((i) => i.id === "ec-x15");
  const wrongGrammar = grammarItem.options.find((o) => o !== grammarItem.answer);

  state = recordDrillAnswer(state, grammarItem, wrongGrammar, 40, new Date("2026-12-01T12:00:00Z"));
  state = recordDrillAnswer(state, infItem, infItem.answer, 30, new Date("2026-12-01T12:01:00Z"));

  const perf = computeRealPerformanceSummary(state, eltisCoachBank, new Date("2026-12-01T12:05:00Z"));
  assert.equal(perf.unseenCount, 2);
  assert.equal(perf.unseenAccuracyPct, 50);
  assert.equal(perf.mistakesCount, 1);
  assert.ok(perf.topErrorCategories.some((c) => c.key === "grammar" && c.count >= 1));
});

test("Pinky local tutor switches strategy on 'não entendi', uses distractorNotesPt in why_missed, and obeys anti-spoiler guards", () => {
  const item = eltisCoachBank.find((i) => i.id === "ec-x15");
  const wrongChoice = item.options.find((o) => o !== item.answer);
  const distractorNote = item.distractorNotesPt?.[wrongChoice];
  assert.ok(distractorNote, "ec-x15 should include distractorNotesPt for missed choice");

  const confused = buildLocalEltisTutorResponse("Não entendi, pode explicar de outro jeito?", {
    activityLabel: "Treino guiado · Inferência",
    screenSummary: "Questão respondida incorretamente",
    currentItem: {
      id: item.id,
      partLabel: item.partLabel,
      microSkill: item.microSkill,
      prompt: item.prompt,
      answer: item.answer,
      checked: true,
      selectedAnswer: wrongChoice,
      wasCorrect: false,
      options: [...item.options],
      evidenceCue: item.evidenceCue,
      explanationPt: item.explanationPt,
      trapPt: item.trapPt,
      distractorNotesPt: item.distractorNotesPt,
      passage: item.passage,
    },
  });
  assert.match(confused.answer, /mudar de abordagem|3 passos/i);
  assert.ok(confused.answer.includes(wrongChoice));
  assert.ok(confused.answer.includes(item.evidenceCue));

  const whyMissed = buildLocalEltisTutorResponse("Por que errei?", {
    explanationMode: "why_missed",
    activityLabel: "Revisão do Simulado (24q)",
    currentItem: {
      id: item.id,
      partLabel: item.partLabel,
      microSkill: item.microSkill,
      prompt: item.prompt,
      answer: item.answer,
      checked: true,
      selectedAnswer: wrongChoice,
      wasCorrect: false,
      options: [...item.options],
      evidenceCue: item.evidenceCue,
      explanationPt: item.explanationPt,
      trapPt: item.trapPt,
      distractorNotesPt: item.distractorNotesPt,
    },
  });
  assert.ok(whyMissed.answer.includes(wrongChoice));
  assert.ok(whyMissed.answer.includes(distractorNote));
  assert.ok(whyMissed.answer.includes(item.evidenceCue));
  assert.ok(whyMissed.answer.includes(item.answer));

  // Exam lock always blocks tutor regardless of live item context
  const locked = buildLocalEltisTutorResponse("Qual é a resposta desta questão?", {
    examActive: true,
    currentItem: {
      id: item.id,
      prompt: item.prompt,
      answer: item.answer,
      checked: true,
    },
  });
  assert.equal(locked.source, "exam-lock");
  assert.equal(textContainsAnswerLeak(locked.answer, item.answer), false);

  // Anti-spoiler guard: across ALL 120 items, when checked === false, never leak item.answer
  for (const bankItem of eltisCoachBank) {
    const tentativeWrong = bankItem.options.find((o) => o !== bankItem.answer);
    for (const [qText, mode] of [
      ["Qual é a alternativa correta?", "quick"],
      ["Por que errei?", "why_missed"],
      ["Não entendi, explica de outro jeito", "full"],
    ]) {
      const socratic = buildLocalEltisTutorResponse(qText, {
        explanationMode: mode,
        currentItem: {
          id: bankItem.id,
          partLabel: bankItem.partLabel,
          microSkill: bankItem.microSkill,
          prompt: bankItem.prompt,
          answer: bankItem.answer,
          checked: false,
          selectedAnswer: tentativeWrong,
          options: [...bankItem.options],
          evidenceCue: bankItem.evidenceCue,
          explanationPt: bankItem.explanationPt,
          trapPt: bankItem.trapPt,
          distractorNotesPt: bankItem.distractorNotesPt,
          passage: bankItem.passage,
          transcript: bankItem.transcript,
        },
      });
      assert.equal(socratic.source, "tutor-socratic", `Expected socratic source for ${bankItem.id}`);
      assert.equal(socratic.englishExample, undefined, `No englishExample spoiler for ${bankItem.id}`);
      assert.equal(
        textContainsAnswerLeak(`${socratic.answer} ${socratic.memoryRule ?? ""}`, bankItem.answer),
        false,
        `Unchecked anti-spoiler leaked answer for ${bankItem.id} (${mode})`,
      );
    }
  }
});
