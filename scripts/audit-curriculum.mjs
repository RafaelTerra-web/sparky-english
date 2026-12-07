import assert from "node:assert/strict";
import { lessons, modules } from "../src/lib/curriculum.ts";
import { exerciseId, studyExercises, gradeAttempt, startStudy, verifyCompletion } from "../src/lib/study.ts";
import { lessonLedger, moduleLedger } from "../src/lib/content/ledger.ts";
import { normalizeOrderAnswer } from "../src/lib/content/order-variants.ts";

const words = (text) => text?.trim().split(/\s+/).length ?? 0;
let choice = 0;
let order = 0;
let typed = 0;
let listening = 0;
let errorAnalysis = 0;
const allIds = new Set();

assert.equal(lessons.length, 178);
assert.deepEqual(new Set(lessonLedger), new Set(lessons.map((l) => l.id)));
assert.deepEqual(new Set(moduleLedger), new Set(modules.map((m) => m.id)));

for (const lesson of lessons) {
  const steps = studyExercises(lesson, false);
  const beginner = ["A1", "A2"].includes(lesson.level);
  const intermediate = ["B1", "B2"].includes(lesson.level);

  if (beginner) {
    assert.deepEqual(
      steps.map((s) => s.kind),
      ["choice", "choice", "order_words", "choice", "order_words", "order_words"],
      lesson.id,
    );
  } else {
    assert.deepEqual(
      steps.map((s) => s.kind),
      ["choice", "complete_sentence", "listening_detail", "error_analysis", "choice", "order_words"],
      lesson.id,
    );
  }

  // Never leak mc-1 answer immediately in the very next step.
  assert.notEqual(steps[1].answer, steps[0].answer, lesson.id + ": no mc-1 immediate leak");

  assert.ok(lesson.support?.some((s) => s.kind === "teach"), lesson.id);
  assert.ok(lesson.support?.some((s) => s.kind === "production"), lesson.id);

  let proof = startStudy(lesson.id, false);
  for (const step of steps) {
    const id = exerciseId(lesson, step);
    assert.ok(!allIds.has(id), id);
    allIds.add(id);
    assert.ok(words(step.body) <= 12 && words(step.bodyEnglish) <= 12, id + ": instruction");
    assert.ok(words(step.english) <= (beginner ? 25 : 45), id + ": context");
    assert.ok(step.explanation && step.explanationEnglish, id + ": feedback in both languages");
    assert.ok(words(step.explanation) <= 35 && words(step.explanationEnglish) <= 35, id + ": short feedback");

    if (step.kind === "order_words") {
      order++;
      const length = words(step.answer);
      assert.ok(
        length >= (beginner ? 3 : intermediate ? 6 : 8) &&
          length <= (beginner ? 13 : intermediate ? 14 : 18),
        id + ": word count (" + length + ")",
      );
      const bag = (value) => normalizeOrderAnswer(value).split(" ").sort();
      assert.deepEqual(bag(step.options.join(" ")), bag(step.answer), id);
      for (const answer of step.acceptedAnswers ?? []) {
        assert.deepEqual(bag(answer), bag(step.answer), id + ": equivalent token set");
      }
    } else if (step.kind === "complete_sentence") {
      typed++;
      assert.equal(step.options.length, 0, id);
      assert.ok(step.answer && step.answer.trim().length > 0, id);
      assert.equal(
        gradeAttempt({
          lessonId: lesson.id,
          review: false,
          stepId: id,
          answer: "___wrong_answer___",
          assisted: false,
          previous: proof,
        }).correct,
        false,
        id,
      );
    } else {
      if (step.kind === "choice") choice++;
      else if (step.kind === "listening_detail") {
        listening++;
        assert.ok(step.audioByMascot?.sparky && step.audioByMascot?.pinky, id + ": mascot audio");
      } else if (step.kind === "error_analysis") {
        errorAnalysis++;
      }
      const expectedOptions = step.id === "mc-2" || step.kind === "listening_detail" || step.kind === "error_analysis" ? 4 : 3;
      assert.equal(step.options.length, expectedOptions, id);
      assert.equal(new Set(step.options).size, expectedOptions, id);
      assert.equal(step.options.filter((o) => o === step.answer).length, 1, id);
      for (const answer of step.options.filter((o) => o !== step.answer)) {
        assert.equal(
          gradeAttempt({
            lessonId: lesson.id,
            review: false,
            stepId: id,
            answer,
            assisted: false,
            previous: proof,
          }).correct,
          false,
          id,
        );
      }
    }

    proof = gradeAttempt({
      lessonId: lesson.id,
      review: false,
      stepId: id,
      answer: step.answer,
      assisted: false,
      previous: proof,
    }).receipt;
  }

  assert.deepEqual(verifyCompletion(proof, lesson.id, false), { independent: true });
  const orderAnswers = steps.filter((s) => s.kind === "order_words").map((s) => s.answer);
  assert.equal(new Set(orderAnswers).size, orderAnswers.length, lesson.id);
}

console.log(
  JSON.stringify({
    lessons: lessons.length,
    modules: modules.length,
    choice,
    order,
    typed,
    listening,
    errorAnalysis,
    exercises: allIds.size,
    errors: 0,
  }),
);
