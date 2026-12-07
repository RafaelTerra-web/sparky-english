import test from 'node:test';
import assert from 'node:assert/strict';
import { planReviews, studyDay } from '../src/lib/review-plan.ts';
import { lessons } from '../src/lib/curriculum.ts';
import { completeStudy, emptyRewardState, publicRewardState } from '../src/lib/rewards.ts';
import { studyExercises, gradeAttempt, verifyCompletion, exerciseId } from '../src/lib/study.ts';
test('a prior-level backlog never produces more than three daily reviews',()=>{
 const studied=lessons.filter(l=>l.level==='A1').slice(0,20),reviews=Object.fromEntries(studied.map(l=>[l.id,'2026-09-01T03:00:00Z']));
 assert.equal(planReviews(studied,reviews,'A2',0,new Date('2026-09-09T12:00Z')).due.length,3);
 assert.equal(planReviews(studied,reviews,'A2',2,new Date('2026-09-09T12:00Z')).due.length,1);
 assert.equal(planReviews(studied,reviews,'A2',3,new Date('2026-09-09T12:00Z')).due.length,0);
});
test('recent independent answers clear a difficulty and earlier due days keep priority', () => {
 const [old, corrected, assisted, missed] = lessons.slice(0, 4);
 const previousDay = '2026-09-08T03:00:00Z', sameDay = '2026-09-09T03:00:00Z';
 const queue = planReviews([corrected, assisted, missed, old], {
  [old.id]: previousDay, [corrected.id]: sameDay, [assisted.id]: sameDay, [missed.id]: sameDay,
 }, 'A1', 0, new Date('2026-09-09T12:00:00Z'), [
  {lessonId: corrected.id, stepId: 'mc-2', correct: false, assisted: false},
  {lessonId: corrected.id, stepId: 'mc-2', correct: true, assisted: false},
  {lessonId: assisted.id, stepId: 'mc-2', correct: true, assisted: true},
  {lessonId: missed.id, stepId: 'mc-3', correct: false, assisted: false},
 ]);
 assert.deepEqual(queue.due.map(lesson => lesson.id), [old.id, assisted.id, missed.id]);
 assert.equal(queue.deferred, 1);
});
test('server cap survives state round-trips, allows extra SRS reviews without coins, and resets at Sao Paulo midnight',()=>{
 let state=emptyRewardState();for(const l of lessons.slice(0,5))state=completeStudy(state,l.id,false,new Date('2026-09-01T12:00Z')).state;
 for(const l of lessons.slice(0,3))state=completeStudy(state,l.id,true,new Date('2026-09-09T12:00Z')).state;
 const extra=completeStudy(state,lessons[3].id,true,new Date('2026-09-10T02:59Z'));assert.equal(extra.earned,0);assert.equal(extra.reason,'review');
 assert.deepEqual(publicRewardState(extra.state).dailyReviews,{day:'2026-09-09',count:3});
 const tomorrow=completeStudy(extra.state,lessons[4].id,true,new Date('2026-09-10T03:00Z'));assert.equal(tomorrow.earned,2);assert.equal(tomorrow.state.reviewCount,1);
 assert.equal(studyDay(new Date('2026-09-10T02:59Z')),'2026-09-09');
});
test('a review requires three validated answers and cannot complete a full lesson',()=>{
 const lesson=lessons[0],steps=studyExercises(lesson,true);assert.equal(steps.length,3);
 let receipt;
 for(const step of steps) {
   receipt=gradeAttempt({lessonId:lesson.id,review:true,stepId:exerciseId(lesson,step),answer:step.answer,assisted:false,previous:receipt}).receipt;
   if(step!==steps.at(-1)) assert.throws(()=>verifyCompletion(receipt,lesson.id,true),/incomplete/);
 }
 assert.equal(verifyCompletion(receipt,lesson.id,true).independent,true);
 assert.throws(()=>verifyCompletion(receipt,lesson.id,false),/incomplete/);
 assert.equal(studyExercises(lesson,false).length,6);
});
test('planReviews caps due at 3 while exposing remaining overdue items in extraDue', () => {
 const studied=lessons.filter(l=>l.level==='A1').slice(0,6),reviews=Object.fromEntries(studied.map(l=>[l.id,'2026-09-01T03:00:00Z']));
 const plan = planReviews(studied,reviews,'A1',0,new Date('2026-09-09T12:00Z'));
 assert.equal(plan.due.length, 3);
 assert.equal(plan.extraDue.length, 3);
 assert.equal(plan.deferred, 3);
});
