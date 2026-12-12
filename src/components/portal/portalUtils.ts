import type {
  ExamAttemptResult,
  ExamDeck,
  ExamQuestion,
  ExamTrack,
  QuestionType,
  WrongBankEntry,
} from '../../types/exam';
import { SYLLABUS_TRACKS } from '../../data/syllabus';

export type PortalNavTab = 'overview' | 'decks' | 'practice' | 'vocab' | 'syllabus';
export type DecksSubTab = 'library' | 'import' | 'sandbox' | 'prompt';

export interface PreExamConfig {
  deck: ExamDeck;
  defaultMode: 'training' | 'testing';
  sourceLabel?: string;
}

export const TRACK_META: Record<
  ExamTrack,
  {
    shortLabel: string;
    fullLabel: string;
    examCode: string;
    badgeClass: string;
    accentBorderClass: string;
    defaultRangeLabel: string;
  }
> = {
  GEN_AI: {
    shortLabel: 'Gen AI Foundations',
    fullLabel: 'Certiport Generative AI Foundations',
    examCode: 'CCS · Gen AI',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    accentBorderClass: 'border-l-blue-600',
    defaultRangeLabel: '40–45 câu · 50 phút',
  },
  ITS_AI: {
    shortLabel: 'ITS-307 Artificial Intelligence',
    fullLabel: 'IT Specialist 307: Artificial Intelligence',
    examCode: 'ITS-307 · AI',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    accentBorderClass: 'border-l-emerald-600',
    defaultRangeLabel: '45–50 câu · 50 phút',
  },
  CUSTOM: {
    shortLabel: 'Đề tùy chỉnh',
    fullLabel: 'Bộ đề luyện tập tùy chỉnh',
    examCode: 'Custom Deck',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    accentBorderClass: 'border-l-slate-500',
    defaultRangeLabel: 'Linh hoạt',
  },
};

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  single_choice: 'Trắc nghiệm 1 đáp án',
  multiple_choice: 'Chọn nhiều đáp án',
  matrix_tf: 'Bảng Đúng / Sai',
  sequencing: 'Sắp xếp thứ tự',
  matching: 'Ghép cặp khái niệm',
  hotspot_table: 'Chọn ô trên bảng (Hotspot)',
  dropdown_fill: 'Điền khuyết Dropdown',
};

export const ALL_QUESTION_TYPES: QuestionType[] = [
  'single_choice',
  'multiple_choice',
  'matrix_tf',
  'sequencing',
  'matching',
  'hotspot_table',
  'dropdown_fill',
];

export function formatSecondsClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatDateTimeVi(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function downloadJsonFile(filename: string, payload: unknown): void {
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function slugifyFilename(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'exam-deck'
  );
}

export function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export interface ObjectiveStat {
  track: Exclude<ExamTrack, 'CUSTOM'>;
  domainId: string;
  objectiveId: string;
  questionCount: number;
  attemptedCount: number;
  correctCount: number;
  accuracyPercent: number | null;
  activeWrongCount: number;
}

export interface SyllabusCoverageSummary {
  totalObjectives: number;
  coveredObjectives: number;
  coveragePercent: number;
  byKey: Record<string, ObjectiveStat>;
}

export function objectiveStatKey(
  track: Exclude<ExamTrack, 'CUSTOM'>,
  objectiveId: string,
): string {
  return `${track}::${objectiveId}`;
}

export function computeSyllabusCoverage(
  decks: ExamDeck[],
  attempts: ExamAttemptResult[],
  wrongBank: WrongBankEntry[],
): SyllabusCoverageSummary {
  const byKey: Record<string, ObjectiveStat> = {};

  for (const trackDef of SYLLABUS_TRACKS) {
    for (const domain of trackDef.domains) {
      for (const obj of domain.objectives) {
        const key = objectiveStatKey(trackDef.track, obj.id);
        byKey[key] = {
          track: trackDef.track,
          domainId: domain.id,
          objectiveId: obj.id,
          questionCount: 0,
          attemptedCount: 0,
          correctCount: 0,
          accuracyPercent: null,
          activeWrongCount: 0,
        };
      }
    }
  }

  for (const deck of decks) {
    for (const q of deck.questions) {
      const qTrack = q.track && q.track !== 'CUSTOM' ? q.track : deck.track;
      if (qTrack === 'CUSTOM') continue;
      const key = objectiveStatKey(qTrack, q.objectiveId);
      if (byKey[key]) {
        byKey[key].questionCount += 1;
      }
    }
  }

  for (const attempt of attempts) {
    if (attempt.track === 'CUSTOM') continue;
    for (const ob of attempt.objectiveBreakdown) {
      const key = objectiveStatKey(attempt.track, ob.objectiveId);
      if (byKey[key]) {
        byKey[key].attemptedCount += ob.total;
        byKey[key].correctCount += ob.correct;
      }
    }
  }

  for (const entry of wrongBank) {
    if (entry.mastered || entry.track === 'CUSTOM') continue;
    const key = objectiveStatKey(entry.track, entry.objectiveId);
    if (byKey[key]) {
      byKey[key].activeWrongCount += 1;
    }
  }

  let totalObjectives = 0;
  let coveredObjectives = 0;

  for (const stat of Object.values(byKey)) {
    totalObjectives += 1;
    if (stat.questionCount > 0) coveredObjectives += 1;
    if (stat.attemptedCount > 0) {
      stat.accuracyPercent = Math.round(
        (stat.correctCount / stat.attemptedCount) * 100,
      );
    }
  }

  return {
    totalObjectives,
    coveredObjectives,
    coveragePercent:
      totalObjectives > 0
        ? Math.round((coveredObjectives / totalObjectives) * 100)
        : 0,
    byKey,
  };
}

export function getLatestScoreForDeck(
  deckId: string,
  attempts: ExamAttemptResult[],
): ExamAttemptResult | undefined {
  return attempts.find((a) => a.deckId === deckId);
}

export function collectQuestionsByTrack(
  decks: ExamDeck[],
  track: Exclude<ExamTrack, 'CUSTOM'>,
): ExamQuestion[] {
  const out: ExamQuestion[] = [];
  for (const deck of decks) {
    for (const q of deck.questions) {
      const effectiveTrack = q.track && q.track !== 'CUSTOM' ? q.track : deck.track;
      if (effectiveTrack === track) {
        out.push({ ...q, track: effectiveTrack });
      }
    }
  }
  return out;
}

export function countQuestionTypes(
  questions: ExamQuestion[],
): Partial<Record<QuestionType, number>> {
  const counts: Partial<Record<QuestionType, number>> = {};
  for (const q of questions) {
    counts[q.type] = (counts[q.type] ?? 0) + 1;
  }
  return counts;
}
