export type EltisDiagnosticAxis =
  | "listening"
  | "reading"
  | "vocabulary"
  | "grammar"
  | "literal"
  | "inferential";

export type EltisCoachPart =
  | "directions"
  | "math"
  | "dialogue"
  | "lecture"
  | "vocabulary"
  | "grammar"
  | "passage";

export type EltisTab = "dashboard" | "lessons" | "drills" | "exam" | "strategy" | "settings";

export type EltisExamAudioId = string;

export type EltisDataTable = {
  caption: string;
  headers: string[];
  rows: string[][];
};

export type EltisCoachItem = {
  id: string;
  section: "Listening" | "Reading";
  part: EltisCoachPart;
  partLabel: string;
  microSkill: string;
  targetSec: number;
  difficulty: 3 | 4 | 5;
  axes: EltisDiagnosticAxis[];
  prompt: string;
  options: [string, string, string, string];
  answer: string;
  explanationPt: string;
  trapPt: string;
  evidenceCue: string;
  audioId?: EltisExamAudioId;
  transcript?: string;
  speakerLabel?: string;
  maxPlays?: 1 | 2;
  passageTitle?: string;
  passageSubject?: "Science" | "History" | "Literature" | "School Policy" | "Geography" | "Technology";
  passage?: string;
  dataTable?: EltisDataTable;
  pool?: "training" | "diagnostic" | "exam" | "transfer";
  transferPairId?: string;
  distractorNotesPt?: Record<string, string>;
  grammarTags?: string[];
  vocabTags?: string[];
  prerequisites?: string[];
  reviewed?: boolean;
  listeningStage?: 1 | 2 | 3 | 4 | 5;
};

export type EltisOfficialBaseline = {
  studentName: string;
  organization: string;
  testDate: string;
  nextExamDate?: string;
  hasOfficialReport?: boolean;
  targetLevel: 4 | 5;
  targetScore: number;
  overall: number;
  skills: Record<EltisDiagnosticAxis, number>;
};

export type EltisLevelBand = {
  level: 1 | 2 | 3 | 4 | 5;
  min: number;
  max: number;
  labelPt: string;
  summaryPt: string;
  criteriaEn: string;
};

export type EltisItemMastery = {
  attempts: number;
  correct: number;
  streak: number;
  lastAnswer: string;
  lastCorrect: boolean;
  updatedAt: string;
  intervalHours: number;
  nextReviewAt: string;
  avgTimeSec: number;
};

export type EltisExamMode = "full-50" | "sprint-24";

export type EltisExamAnswerRecord = {
  itemId: string;
  selected: string;
  correct: boolean;
  elapsedSec?: number;
};

export type EltisAxisEvaluation = {
  correct: number;
  total: number;
  percent: number | null;
  status: "evaluated" | "insufficient_data";
};

export type EltisExamRecord = {
  id: string;
  mode: EltisExamMode;
  seed?: string;
  bankVersion?: string;
  completedAt: string;
  durationSec: number;
  total: number;
  evaluatedTotal?: number;
  technicalFailures?: string[];
  correct: number;
  percent: number;
  confidence?: "low" | "medium" | "high";
  estimatedScore: number;
  estimatedLevel: 1 | 2 | 3 | 4 | 5;
  axisScores: Record<EltisDiagnosticAxis, number>;
  axisBreakdown?: Record<EltisDiagnosticAxis, EltisAxisEvaluation>;
  answers: EltisExamAnswerRecord[];
};

export type EltisActiveExam = {
  id: string;
  mode: EltisExamMode;
  seed?: string;
  bankVersion?: string;
  itemIds: string[];
  index: number;
  answers: Record<string, string>;
  eliminated: Record<string, string[]>;
  playCounts: Record<string, number>;
  technicalFailures?: string[];
  startedAt: number;
  elapsedSec: number;
};

export type EltisProfessorPrefs = {
  autoSpeak: boolean;
  voiceRate: number;
  ttsTier: "expressive" | "fast";
};

export type EltisCoachState = {
  version: 1;
  onboardingCompleted: boolean;
  baseline: EltisOfficialBaseline;
  dailyGoalQuestions: number;
  dailyDay: string;
  dailyAnswered: number;
  drillMastery: Record<string, EltisItemMastery>;
  mistakeQueue: string[];
  examHistory: EltisExamRecord[];
  activeExam: EltisActiveExam | null;
  professorPrefs: EltisProfessorPrefs;
  watchedVideos: string[];
};

export type EltisStartupPref = {
  hasChosenInitialMode: boolean;
  preferredMode: "traditional" | "eltis";
};

export type EltisCuratedLessonLink = {
  lessonId: string;
  axis: EltisDiagnosticAxis;
  focusPt: string;
};
