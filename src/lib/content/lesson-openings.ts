import editorial from "./lesson-openings.json" with { type: "json" };

export const lessonOpeningLabels = {
  discovery: "Você sabia?",
  compare: "Compare",
  usage: "Na prática",
} as const;

export type LessonOpeningFormat = keyof typeof lessonOpeningLabels;
export type LessonOpening = {
  format: LessonOpeningFormat;
  rule: { portuguese: string; english: string };
  examples: { english: string; portuguese: string }[];
  usage: { portuguese: string; english: string };
};

type OpeningEditorial = {
  rule: string[];
  examples: string[][];
  usage: string[];
  gapFeedbackEnglish: string;
  feedback?: Partial<Record<string, string[]>>;
};

export const openingEditorial: Record<string, OpeningEditorial> = editorial;

const formats = Object.keys(lessonOpeningLabels) as LessonOpeningFormat[];

/** Shuffle short groups so the trail feels varied and each lesson keeps its opening on return. */
export function lessonOpeningFormats(lessonIds: readonly string[]) {
  const result = new Map<string, LessonOpeningFormat>();
  let last: LessonOpeningFormat | undefined;
  for (let start = 0; start < lessonIds.length; start += formats.length) {
    const group = [...formats];
    let seed = 2166136261;
    for (const char of lessonIds[start]) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
    for (let index = group.length - 1; index > 0; index--) {
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      const swap = (seed >>> 0) % (index + 1);
      [group[index], group[swap]] = [group[swap], group[index]];
    }
    if (group[0] === last) [group[0], group[1]] = [group[1], group[0]];
    for (const [index, lessonId] of lessonIds.slice(start, start + formats.length).entries()) {
      last = group[index];
      result.set(lessonId, last);
    }
  }
  return result;
}
