import type { Lesson, Level } from './curriculum.ts';
import type { Attempt } from './learning-local.ts';
export const dailyReviewLimit = 3;
const studyDayFormatter = new Intl.DateTimeFormat('en-CA', {timeZone:'America/Sao_Paulo'});
export const studyDay = (now = new Date()) => studyDayFormatter.format(now);
export function planReviews(
 studied: Lesson[],
 reviews: Record<string,string>,
 level: Level,
 done: number,
 now = new Date(),
 attempts: readonly Pick<Attempt, 'lessonId' | 'stepId' | 'correct' | 'assisted'>[] = [],
) {
 const remaining = Math.max(0, dailyReviewLimit - done);
 const latest = new Map(attempts.map(attempt => [`${attempt.lessonId}:${attempt.stepId}`, attempt]));
 const difficult = new Set([...latest.values()].filter(attempt => !attempt.correct || attempt.assisted).map(attempt => attempt.lessonId));
 const due = studied.flatMap(lesson => {
  const time = Date.parse(reviews[lesson.id]);
  return time <= now.getTime() ? [{ lesson, time, day: studyDay(new Date(time)) }] : [];
 }).sort((a, b) => {
  if (a.day === b.day) {
   const priority = Number(difficult.has(b.lesson.id)) - Number(difficult.has(a.lesson.id));
   if (priority) return priority;
  }
  return a.time - b.time;
 });
 // A bounded daily queue includes prior levels without letting their backlog take over,
 // while extraDue exposes remaining overdue items for unlimited optional practice.
 const selected = due.slice(0, remaining).map(entry => entry.lesson);
 const extraDue = due.slice(remaining).map(entry => entry.lesson);
 return {due:selected, extraDue, deferred:due.length-selected.length, previous:selected.filter(l=>l.level!==level)};
}
