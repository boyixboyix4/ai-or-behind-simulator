export type ExamTrack = 'GEN_AI' | 'ITS_AI' | 'CUSTOM';

export type ExamMode = 'training' | 'testing';

export type QuestionType =
  | 'single_choice'
  | 'multiple_choice'
  | 'matrix_tf'
  | 'sequencing'
  | 'matching'
  | 'hotspot_table'
  | 'dropdown_fill';

export interface Exhibit {
  title?: string;
  kind: 'scenario' | 'prompt_output' | 'table' | 'code' | 'image';
  content?: string;
  promptText?: string;
  outputText?: string;
  tableHeaders?: string[];
  tableRows?: string[][];
  imageUrl?: string;
  imageCaption?: string;
}

export interface Explanation {
  summary: string;
  correctReason?: string;
  distractorNotes?: Record<string, string>;
  tip?: string;
}

export interface BaseQuestion {
  id: string;
  type: QuestionType;
  track?: ExamTrack;
  domainId: string;
  objectiveId: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  prompt: string;
  instruction?: string;
  exhibit?: Exhibit;
  partialCredit?: boolean;
  explanation: Explanation;
}

export interface ChoiceOption {
  id: string;
  text: string;
}

export interface SingleChoiceQuestion extends BaseQuestion {
  type: 'single_choice';
  options: ChoiceOption[];
  correctOptionId: string;
}

export interface MultipleChoiceQuestion extends BaseQuestion {
  type: 'multiple_choice';
  options: ChoiceOption[];
  requiredCount: number;
  correctOptionIds: string[];
}

export interface MatrixStatement {
  id: string;
  text: string;
  correct: boolean;
}

export interface MatrixTFQuestion extends BaseQuestion {
  type: 'matrix_tf';
  trueLabel?: string;
  falseLabel?: string;
  statements: MatrixStatement[];
}

export interface SequencingItem {
  id: string;
  text: string;
}

export interface SequencingQuestion extends BaseQuestion {
  type: 'sequencing';
  items: SequencingItem[];
  correctOrder: string[];
  requiredCount?: number;
}

export interface MatchingSource {
  id: string;
  text: string;
}

export interface MatchingTarget {
  id: string;
  text: string;
  correctSourceId: string;
}

export interface MatchingQuestion extends BaseQuestion {
  type: 'matching';
  sources: MatchingSource[];
  targets: MatchingTarget[];
  allowReuse?: boolean;
}

export interface HotspotCell {
  id: string;
  label: string;
  selectable?: boolean;
  tone?: 'default' | 'header' | 'accent';
}

export interface HotspotRow {
  rowLabel?: string;
  cells: HotspotCell[];
}

export interface HotspotGrid {
  title?: string;
  headers?: string[];
  rows: HotspotRow[];
}

export interface HotspotTableQuestion extends BaseQuestion {
  type: 'hotspot_table';
  grid: HotspotGrid;
  requiredSelections?: number;
  correctCellIds: string[];
}

export interface DropdownBlank {
  id: string;
  label?: string;
  options: string[];
  correctOption: string;
}

export interface DropdownFillQuestion extends BaseQuestion {
  type: 'dropdown_fill';
  template: string;
  blanks: DropdownBlank[];
}

export type ExamQuestion =
  | SingleChoiceQuestion
  | MultipleChoiceQuestion
  | MatrixTFQuestion
  | SequencingQuestion
  | MatchingQuestion
  | HotspotTableQuestion
  | DropdownFillQuestion;

export interface ExamDeck {
  id: string;
  title: string;
  description?: string;
  track: ExamTrack;
  language: 'vi' | 'en' | 'bilingual';
  durationMinutes: number;
  passScore: number;
  version?: string;
  createdAt: string;
  updatedAt: string;
  isBuiltIn?: boolean;
  questions: ExamQuestion[];
}

export type QuestionAnswer =
  | { type: 'single_choice'; optionId: string | null }
  | { type: 'multiple_choice'; optionIds: string[] }
  | { type: 'matrix_tf'; values: Record<string, boolean | null> }
  | { type: 'sequencing'; orderedIds: string[] }
  | { type: 'matching'; pairs: Record<string, string | null> }
  | { type: 'hotspot_table'; cellIds: string[] }
  | { type: 'dropdown_fill'; values: Record<string, string | null> };

export type AnswerMap = Record<string, QuestionAnswer>;

export interface QuestionGradeResult {
  questionId: string;
  objectiveId: string;
  domainId: string;
  answered: boolean;
  partialAttempted: boolean;
  isCorrect: boolean;
  earnedPoints: number;
  maxPoints: number;
  matchedParts: number;
  totalParts: number;
}

export interface DomainBreakdown {
  domainId: string;
  total: number;
  correct: number;
  earnedPoints: number;
  accuracy: number;
}

export interface ObjectiveBreakdown {
  objectiveId: string;
  total: number;
  correct: number;
  accuracy: number;
}

export interface ExamAttemptResult {
  id: string;
  deckId: string;
  deckTitle: string;
  track: ExamTrack;
  mode: ExamMode;
  startedAt: string;
  finishedAt: string;
  elapsedSeconds: number;
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  rawEarned: number;
  rawMax: number;
  accuracyPercent: number;
  scaledScore: number;
  passed: boolean;
  avgSecondsPerQuestion: number;
  questionResults: Record<string, QuestionGradeResult>;
  domainBreakdown: DomainBreakdown[];
  objectiveBreakdown: ObjectiveBreakdown[];
  wrongQuestionIds: string[];
  answers: AnswerMap;
  /** Snapshot of the exact exam deck taken in this attempt (for faithful Original Exam Review). */
  deckSnapshot?: ExamDeck;
  /** Raw question notes captured during this attempt (keyed by questionId). */
  sessionNotes?: Record<string, string>;
  /** Normalized vocabulary term IDs captured during this attempt. */
  vocabTermIds?: string[];
}

export interface ActiveExamSession {
  sessionId: string;
  deck: ExamDeck;
  mode: ExamMode;
  currentIndex: number;
  answers: AnswerMap;
  flaggedReview: string[];
  checkedInTraining: string[];
  /** Per-session vocabulary notes keyed by questionId (prevents cross-deck q-01 collisions). */
  sessionNotes?: Record<string, string>;
  remainingSeconds: number;
  elapsedSeconds: number;
  startedAt: string;
  lastSavedAt: string;
  view: 'exam' | 'summary';
}

export interface VocabContextRef {
  attemptId?: string;
  deckId: string;
  deckTitle: string;
  questionId: string;
  questionNumber: number;
  objectiveId?: string;
  promptSnippet: string;
  addedAt: string;
}

export interface VocabEntry {
  id: string;
  term: string;
  meaning: string;
  note?: string;
  mastered: boolean;
  encounterCount: number;
  contexts: VocabContextRef[];
  createdAt: string;
  updatedAt: string;
}

export interface WrongBankEntry {
  questionId: string;
  deckId: string;
  deckTitle: string;
  track: ExamTrack;
  objectiveId: string;
  domainId: string;
  question: ExamQuestion;
  wrongCount: number;
  lastMissedAt: string;
  mastered: boolean;
}

export interface ValidationIssue {
  path: string;
  questionIndex?: number;
  questionId?: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  deck?: ExamDeck;
  errors: ValidationIssue[];
  warnings: string[];
}

export interface AppBackupPayload {
  schemaVersion: number;
  exportedAt: string;
  decks: ExamDeck[];
  attempts: ExamAttemptResult[];
  wrongBank: WrongBankEntry[];
  questionNotes: Record<string, string>;
  vocabBank?: VocabEntry[];
}

export interface SyllabusObjective {
  id: string;
  code: string;
  titleEn: string;
  titleVi: string;
  keyPoints: string[];
  trapNotes?: string;
}

export interface SyllabusDomain {
  id: string;
  number: number;
  titleEn: string;
  titleVi: string;
  objectives: SyllabusObjective[];
}

export interface SyllabusTrack {
  track: Exclude<ExamTrack, 'CUSTOM'>;
  name: string;
  examCode: string;
  questionRange: string;
  durationMinutes: number;
  passScore: number;
  description: string;
  domains: SyllabusDomain[];
}
