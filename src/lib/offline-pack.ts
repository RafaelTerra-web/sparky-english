import { lessons } from './curriculum.ts';
import { contentVersion } from './content/build.ts';
import { createHash } from 'node:crypto';
import dictionary from '../../public/locales/en.json' with { type: 'json' };
import { eltisCoachBank, ELTIS_LEVEL5_STRATEGIES } from './eltis-coach-bank.ts';

// The lessons in these packs used the same exercise IDs, option positions, and keys.
const compatiblePracticeVersions: Readonly<Record<string, string[]>> = {
  '2026-09-28.quick-1.offline-79dac882f86d': ['2026-09-28.quick-1.offline-fa9b9c20c1f0', '2026-09-28.quick-1.offline-367637d3eb2a'],
};

function english(text: string) {
  const translated = (dictionary as Record<string, string>)[text.replace(/\s+/g, ' ').trim()];
  if (!translated) throw new Error('Missing offline English support: ' + text);
  return translated;
}

/** Anonymous, editorial content only. No account data, signed receipts or audio. */
export function createOfflinePack() {
  const offlineLessons = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].flatMap(level =>
      lessons.filter(lesson => lesson.level === level)
        .filter((lesson, index) => index < 2 || lesson.id === 'a1-rotina-02')
        .map(lesson => ({
        id: lesson.id,
        title: lesson.title,
        titleEnglish: lesson.englishTitle,
        level: lesson.level,
        opening: lesson.opening,
        support: lesson.support?.filter(step => ['teach', 'example', 'vocabulary', 'dialogue'].includes(step.kind))
          .map(step => ({ kind: step.kind,
            title: step.kind === 'example' ? 'Exemplo escrito' : step.title,
            titleEnglish: step.kind === 'example' ? 'Written example' : english(step.title),
            body: step.kind === 'example' ? 'Leia o modelo e observe como a frase funciona.' : step.body,
            bodyEnglish: step.kind === 'example' ? 'Read the model and notice how the sentence works.' : english(step.body),
            english: step.english, translation: step.translation })),
        exercises: lesson.exercises!.map(step => ({
          id: step.id, kind: step.kind, title: step.title, body: step.body, bodyEnglish: step.bodyEnglish,
          english: step.english, cue: step.cue, contextHint: step.contextHint, options: step.options,
          answer: step.answer, acceptedAnswers: step.acceptedAnswers, explanation: step.explanation, explanationEnglish: step.explanationEnglish,
        })),
      })));
  // Changes to teaching or feedback copy leave saved answer positions valid.
  const exerciseIdentity = offlineLessons.map(lesson => [lesson.id, lesson.exercises.map(step =>
    [step.id, step.kind, step.options, step.answer, step.acceptedAnswers ?? []])]);
  const practiceVersion = `${contentVersion}.offline-${createHash('sha256').update(JSON.stringify(exerciseIdentity)).digest('hex').slice(0, 12)}`;
  return { version: 1, contentVersion: practiceVersion, resumeFrom: compatiblePracticeVersions[practiceVersion], lessons: offlineLessons };
}

/** Anonymous public ELTiS offline pack (36 Reading/Grammar/Vocab training/transfer items + strategy playbooks). */
export function createEltisOfflinePack() {
  const candidates = eltisCoachBank.filter(
    (item) =>
      item.section === 'Reading' &&
      (item.pool === 'training' || item.pool === 'transfer'),
  );
  const picked = [
    ...candidates.filter((i) => i.part === 'grammar').slice(0, 14),
    ...candidates.filter((i) => i.part === 'vocabulary').slice(0, 10),
    ...candidates.filter((i) => i.part === 'passage').slice(0, 12),
  ];
  const digest = createHash('sha256')
    .update(JSON.stringify(picked.map((i) => i.id)))
    .digest('hex')
    .slice(0, 12);
  return {
    version: 1,
    packVersion: `eltis-offline-${digest}`,
    items: picked,
    strategies: ELTIS_LEVEL5_STRATEGIES,
  };
}
