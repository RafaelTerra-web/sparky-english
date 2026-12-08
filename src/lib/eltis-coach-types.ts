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

/**
 * 1 = Base / Introdutório (fundamentos de inglês, frases diretas)
 * 2 = Fácil / Interpretação Literal (consolidação guiada)
 * 3 = ELTiS Intermediário
 * 4 = ELTiS Forte (Nível 4)
 * 5 = ELTiS Desafio (Nível 5)
 */
export type EltisDifficulty = 1 | 2 | 3 | 4 | 5;

export type EltisVideoTrack = "english_foundations" | "exam_strategy";

export type EltisDrillLevelMode = "easy" | "progressive" | "exam";

export type EltisDrillLaunchRequest = {
  labelPt?: string;
  levelMode?: EltisDrillLevelMode;
  questionIds?: string[];
  axis?: EltisDiagnosticAxis;
  part?: EltisCoachPart;
  topicId?: string;
  videoEpisodeId?: string;
  count?: number;
  planBlockId?: string;
};

export type EltisActiveStudyContext = {
  kind: "video" | "topic";
  id: string;
  title: string;
  summaryPt?: string;
  keyPoints?: string[];
  grammarTopicId?: string;
  studyTopicId?: string;
};

export type EltisDataTable = {
  caption: string;
  headers: string[];
  rows: string[][];
};

export type EltisVisualScene = {
  kind: "whiteboard" | "lab-bench" | "school-map" | "desk-layout" | "notice-board";
  title: string;
  subtitle?: string;
  items: Array<{ label: string; detail?: string; badge?: string }>;
};

export type EltisConfusingPair = {
  leftEn: string;
  leftPt: string;
  rightEn: string;
  rightPt: string;
  tipPt: string;
};

export type EltisCoachItem = {
  id: string;
  section: "Listening" | "Reading";
  part: EltisCoachPart;
  partLabel: string;
  microSkill: string;
  targetSec: number;
  difficulty: EltisDifficulty;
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
  visualScene?: EltisVisualScene;
  pool?: "training" | "diagnostic" | "exam" | "transfer";
  /** Keep this item in lessons and drills, outside timed mock forms. */
  practiceOnly?: boolean;
  transferPairId?: string;
  topicId?: string;
  distractorNotesPt?: Record<string, string>;
  wordGlossPt?: Record<string, string>;
  confusingPairsPt?: EltisConfusingPair[];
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
  firstAttemptCorrect?: boolean;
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
  itemTimings?: Record<string, number>;
  technicalFailures?: string[];
  startedAt: number;
  elapsedSec: number;
};

export type PublicEltisCoachItem = {
  id: string;
  section: "Listening" | "Reading";
  part: EltisCoachPart;
  partLabel: string;
  microSkill: string;
  targetSec: number;
  difficulty: EltisDifficulty;
  axes: EltisDiagnosticAxis[];
  prompt: string;
  options: string[];
  audioId?: EltisExamAudioId;
  speakerLabel?: string;
  maxPlays?: 1 | 2;
  passageTitle?: string;
  passageSubject?: EltisCoachItem["passageSubject"];
  passage?: string;
  dataTable?: EltisDataTable;
  visualScene?: EltisVisualScene;
};

export type PublicEltisExamSession = {
  id: string;
  mode: EltisExamMode;
  bankVersion: string;
  section: "Listening" | "Reading";
  awaitingReadingStart: boolean;
  listeningCount: number;
  total: number;
  index: number;
  listeningDurationSec: number;
  readingDurationSec: number;
  sectionStartedAt: number;
  sectionDeadlineAt: number;
  startedAt: number;
  answers: Record<string, string>;
  flagged: string[];
  eliminated: Record<string, string[]>;
  playCounts: Record<string, number>;
  technicalFailures: string[];
  items: PublicEltisCoachItem[];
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
  planDuration?: 15 | 30 | 45 | 60 | 90 | 120 | 150;
  completedPlanBlocksDay?: string;
  completedPlanBlocks?: string[];
  drillMastery: Record<string, EltisItemMastery>;
  mistakeQueue: string[];
  examHistory: EltisExamRecord[];
  activeExam: EltisActiveExam | null;
  professorPrefs: EltisProfessorPrefs;
  watchedVideos: string[];
  completedTopics?: string[];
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

export type EltisVideoSceneDef = {
  id: string;
  label: string;
  subtitle: string;
  narrationPt: string;
  defaultDurationSec: number;
};

export type EltisVideoScene = EltisVideoSceneDef & {
  startSec: number;
  endSec: number;
};

export type EltisVideoPracticeCta =
  | { label: string; kind: "optimal" }
  | { label: string; kind: "axis"; axis: EltisDiagnosticAxis; levelMode?: EltisDrillLevelMode }
  | { label: string; kind: "topic"; topicId: string; levelMode?: EltisDrillLevelMode }
  | { label: string; kind: "launch"; request: EltisDrillLaunchRequest }
  | { label: string; kind: "exam"; examMode: EltisExamMode };

export type EltisVideoMetadata = {
  track?: EltisVideoTrack;
  studyTopicId?: string;
  grammarTopicId?: string;
  sparkyLessonId?: string;
  guidedQuestionIds?: string[];
  eltisQuestionIds?: string[];
  needsAudioRegen?: boolean;
};

export type EltisDemoVideoBeat = {
  range: string;
  visualPt: string;
};

export type EltisDemoVideoSpec = {
  titlePt: string;
  sceneHookPt: string;
  pedagogicalFocusPt: string;
  videoSrc: string;
  referenceImage: string;
  available: boolean;
  durationSec: number;
  resolution: "360p" | "720p" | "1080p";
  beats: [EltisDemoVideoBeat, EltisDemoVideoBeat, EltisDemoVideoBeat];
};

export type EltisVideoEpisode = EltisVideoMetadata & {
  id: string;
  number: string;
  tag: string;
  title: string;
  summary: string;
  takeaway: string;
  accent: string;
  illustration: string;
  audioSrc: string;
  durationSec: number;
  scenes: EltisVideoScene[];
  practiceCta: EltisVideoPracticeCta;
  demoVideo?: EltisDemoVideoSpec;
};

export type EltisStudyTrack = EltisCoachItem["section"];

export type EltisStudyPoint = {
  audioId: string;
  example: string;
  explanation: string;
};

export type EltisStudySection = {
  id: string;
  headingPt: string;
  bodyPt: string;
  formulaEn?: string;
  tipPt?: string;
};

export type EltisStudyExample = {
  audioId?: string;
  sentenceEn: string;
  translationPt: string;
  breakdownPt: string;
  contrastEn?: string;
};

export type EltisStudyTrap = {
  wrongEn: string;
  rightEn: string;
  whyPt: string;
};

export type EltisStudyTopic = {
  id: string;
  track: EltisStudyTrack;
  title: string;
  subtitlePt?: string;
  levelRange?: string;
  summaryPt?: string;
  sections?: EltisStudySection[];
  examples?: EltisStudyExample[];
  ptBrTraps?: EltisStudyTrap[];
  points?: EltisStudyPoint[];
  videoEpisodeId?: string;
  grammarTopicId?: string;
  sparkyLessonId?: string;
  guidedQuestionIds?: string[];
  eltisQuestionIds?: string[];
  questionIds: string[];
  prerequisites?: string[];
};
