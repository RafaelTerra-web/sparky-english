import { fluentPracticeModules } from "../src/lib/content/fluent-practice.ts";
import { conditionalModules } from "../src/lib/content/conditionals.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {
  lessons,
  modules,
  searchModules,
  correctAnswer,
} from "../src/lib/curriculum.ts";
import { a1Modules } from "../src/lib/content/a1.ts";
import { a2Modules } from "../src/lib/content/a2.ts";
import { a2CommunicationModules } from "../src/lib/content/a2-practice.ts";
import { b1Modules } from "../src/lib/content/b1.ts";
import { b2Modules } from "../src/lib/content/b2.ts";
import { c1Modules } from "../src/lib/content/c1.ts";
import { c1ExtensionModules } from "../src/lib/content/c1-extension.ts";
import { c2Modules } from "../src/lib/content/c2.ts";
import { c2ExtensionModules } from "../src/lib/content/c2-extension.ts";
import { curriculumSources } from "../src/lib/content/build.ts";
import { fourthOptions } from "../src/lib/content/fourth-options.ts";
import { advancedExpansionModules } from "../src/lib/content/advanced-expansion.ts";

const drafts = [...a1Modules, ...a2Modules, ...a2CommunicationModules, ...b1Modules, ...b2Modules, ...c1Modules, ...c1ExtensionModules, ...c2Modules, ...c2ExtensionModules, ...fluentPracticeModules, ...conditionalModules];
const legacy = ["a1-1-1", "a1-2-1", "a2-3-1", "a2-4-1", "b1-5-1", "b1-6-1"];
test("178 lessons across all six levels with preserved published identities", () => {
  assert.equal(lessons.length, 178);
  assert.equal(modules.length, 32);
  assert.equal(drafts.flatMap((m) => m.lessons).length, 172);
  const counts = { A1: 38, A2: 44, B1: 40, B2: 16, C1: 20, C2: 20 };
  const moduleCounts = { A1: 6, A2: 7, B1: 7, B2: 4, C1: 4, C2: 4 };
  for (const level of Object.keys(counts)) {
    assert.equal(lessons.filter((l) => l.level === level).length, counts[level]);
    assert.equal(modules.filter((m) => m.level === level).length, moduleCounts[level]);
  }
  assert.equal(new Set(lessons.map((l) => l.id)).size, 178);
  assert.equal(new Set(lessons.map((l) => l.title)).size, 178);
  for (const id of legacy)
    assert.ok(
      lessons.find((l) => l.id === id),
      `Preserve progress ID ${id}`,
    );
});
test("every module is ordered, connected and contains distinct authored lessons", () => {
  modules.forEach((m, index) => {
    assert.equal(m.order, index + 1);
    assert.equal(
      m.prerequisiteId,
      [...fluentPracticeModules, ...conditionalModules].find(draft => draft.id === m.id)?.prerequisiteId ?? (m.id === "b1-narrativas"
        ? "a2-textos"
        : index
          ? modules[index - 1].id
          : null),
    );
    assert.equal(m.lessons.filter((l) => !legacy.includes(l.id)).length, [...fluentPracticeModules, ...conditionalModules].some(draft => draft.id === m.id) ? 2 : 6);
    for (const l of m.lessons) assert.equal(l.moduleId, m.id);
  });
  assert.deepEqual(
    modules.flatMap((m) => m.lessons.map((l) => l.id)),
    lessons.map((l) => l.id),
  );
});
test("optional reference material retains theory, translations, vocabulary and production", () => {
  const rows = drafts.flatMap((m) => m.lessons);
  for (const row of rows) {
    assert.ok(row.rule.length > 0, `${row.title}: theory`);
    assert.ok(row.pitfall.length > 0, `${row.title}: usage note`);
    assert.equal(row.vocabulary.split("\n").length, 3);
    assert.ok(row.dialogue.length > 0, `${row.title}: reading context`);
    assert.ok(row.dialogueTranslation.length > 0, `${row.title}: translation`);
    assert.ok(row.production.length > 0, `${row.title}: production`);
    assert.ok(
      row.explanation.length > 0,
      `${row.title}: interpretation feedback`,
    );
    assert.ok(
      row.gapExplanation.length > 0,
      `${row.title}: structure feedback`,
    );
    assert.equal(row.gap.split("___").length, 2, `${row.title}: one gap`);
  }
  for (const row of rows.filter(row => row.exampleFrom)) {
    const source = rows.find(candidate => candidate.id === row.exampleFrom);
    assert.ok(source && rows.indexOf(source) < rows.indexOf(row));
    assert.equal(row.example, source.example);
    assert.equal(row.translation, source.translation);
    assert.notEqual(row.dialogue, source.dialogue);
    assert.notEqual(row.question, source.question);
  }
  for (const field of [
    "rule",
    "example",
    "dialogue",
    "question",
    "production",
  ]) {
    assert.equal(
      new Set(rows.filter(r => field !== "example" || !r.exampleFrom).map((r) => r[field])).size,
      rows.filter(r => field !== "example" || !r.exampleFrom).length,
      `No duplicated ${field}`,
    );
  }
});
test("every published exercise has one editorial key and rejects all distractors", () => {
  let exercises = 0;
  const authoredSequences = new Set();
  const expectedFourthOptions = [
    ...lessons.map(lesson => lesson.id),
    ...advancedExpansionModules.flatMap(module => module.lessons.map(lesson => lesson.id)),
  ];
  assert.deepEqual(Object.keys(fourthOptions).sort(), expectedFourthOptions.sort());
  for (const lesson of lessons) {
    assert.equal(lesson.steps[0].kind, "hook");
    assert.equal(lesson.steps.at(-1).kind, "summary");
    assert.ok(lesson.experience.personality && lesson.experience.mechanic);
    assert.ok(lesson.experience.mission.includes(lesson.title));
    assert.ok(lesson.steps.some((s) => s.kind === "pronunciation" && s.pronunciation?.drill.length === 3));
    assert.ok(lesson.steps.some((s) => s.kind === "error_analysis" && s.contrasts?.length === 3));
    const keys = lesson.sourceIds;
    assert.ok(keys.length >= 3);
    assert.ok(keys.every((id) => curriculumSources.some((s) => s.id === id)));
    if (!legacy.includes(lesson.id)) {
      assert.ok(lesson.steps.length >= 12 && lesson.steps.length <= 13);
      assert.ok(lesson.steps.some((s) => s.kind === "production"));
      assert.ok(lesson.steps.some((s) => s.kind === "vocabulary"));
      assert.ok(lesson.steps.find((s) => s.kind === "production").speakingTask);
      authoredSequences.add(lesson.steps.map(step => step.kind).join(">"));
    }
    for (const step of lesson.exercises) {
      if (!["choice", "complete_sentence", "order_words", "listening_detail", "error_analysis"].includes(step.kind))
        continue;
      exercises++;
      assert.ok(step.answer && step.explanation);
      assert.equal(correctAnswer(step, step.answer), true);
      assert.equal(correctAnswer(step, ""), false);
      if (step.kind === "order_words") {
        assert.deepEqual(
          [...step.options].sort(),
          step.answer.split(" ").sort(),
        );
        assert.notEqual(step.options.join(" "), step.answer);
      } else if (step.kind === "complete_sentence") {
        assert.equal(step.options.length, 0, `${lesson.id}: typed complete_sentence uses empty options`);
        assert.equal(correctAnswer(step, `  ${step.answer.toUpperCase()}  `), true);
        assert.equal(correctAnswer(step, "___wrong___"), false);
      } else {
        const expectedCount =
          step.id === "mc-2" || step.kind === "listening_detail" || step.kind === "error_analysis" ? 4 : 3;
        assert.equal(step.options.length, expectedCount, `${lesson.id}: ${step.kind} must show ${expectedCount} options`);
        assert.equal(new Set(step.options).size, expectedCount);
        assert.equal(step.options.filter((o) => o === step.answer).length, 1);
        for (const option of step.options.filter((o) => o !== step.answer))
          assert.equal(correctAnswer(step, option), false);
      }
    }
  }
  assert.equal(exercises, 1068);
  assert.equal(authoredSequences.size, 6);
});
test("search supports accents, grammar terms, level isolation and empty results", () => {
  assert.equal(searchModules("all", "").flatMap((m) => m.lessons).length, 178);
  assert.equal(searchModules("A2", "").flatMap((m) => m.lessons).length, 44);
  assert.ok(searchModules("all", "condicoes").length);
  assert.ok(
    searchModules("B1", "would rather")
      .flatMap((m) => m.lessons)
      .some((l) => l.title.includes("preferência")),
  );
  assert.ok(searchModules("A1", "passaporteinexistente").length === 0);
  assert.ok(searchModules("A1", "rotina").every((m) => m.level === "A1"));
});
