import {
  AlertCircle,
  ArrowLeft,
  Award,
  BookMarked,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Lightbulb,
  RotateCcw,
  Sparkles,
  StickyNote,
  Target,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { getDomainTitle, getObjectiveInfo } from '../../data/syllabus';
import {
  buildVocabExportText,
  buildVocabGeminiPrompt,
  extractVocabFromExamNotes,
  getCambridgeDictionaryUrl,
  getGoogleTranslateUrl,
} from '../../engine/vocab';
import type {
  ExamAttemptResult,
  ExamDeck,
  ExamQuestion,
  VocabEntry,
} from '../../types/exam';
import { buildAnswerDiff, formatMMSS, QUESTION_TYPE_LABELS } from './answerFormatters';

export interface ScoreReportViewProps {
  result: ExamAttemptResult;
  deck: ExamDeck;
  notes: Record<string, string>;
  vocabBank: VocabEntry[];
  onBackToPortal: () => void;
  onOpenOriginalReview: (startIndex?: number) => void;
  onOpenVocabBank: () => void;
  onUpdateVocab: (
    id: string,
    patch: Partial<Pick<VocabEntry, 'term' | 'meaning' | 'note' | 'mastered'>>,
  ) => void;
  onToggleVocabMastered: (id: string, mastered: boolean) => void;
  onRetryWrong: (wrongQuestions: ExamQuestion[]) => void;
  onRetakeAll: () => void;
  onCopyRemediationPrompt: () => void;
  onNotify: (msg: string, tone?: 'success' | 'error' | 'info') => void;
}

type ReviewFilter = 'all' | 'wrong' | 'correct' | 'unanswered';

export function ScoreReportView({
  result,
  deck,
  notes,
  vocabBank,
  onBackToPortal,
  onOpenOriginalReview,
  onOpenVocabBank,
  onUpdateVocab,
  onToggleVocabMastered,
  onRetryWrong,
  onRetakeAll,
  onCopyRemediationPrompt,
  onNotify,
}: ScoreReportViewProps) {
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [editingVocabId, setEditingVocabId] = useState<string | null>(null);
  const [meaningDraft, setMeaningDraft] = useState('');

  const effectiveNotes = result.sessionNotes ?? notes;

  // Build vocabulary entries captured during this specific exam attempt
  const sessionVocabEntries = useMemo(() => {
    const bankById = new Map(vocabBank.map((v) => [v.id, v]));
    const orderedIds: string[] = [];
    const seen = new Set<string>();

    if (Array.isArray(result.vocabTermIds) && result.vocabTermIds.length > 0) {
      for (const id of result.vocabTermIds) {
        if (!seen.has(id)) {
          seen.add(id);
          orderedIds.push(id);
        }
      }
    }

    const extracted = extractVocabFromExamNotes(deck, effectiveNotes, result.id);
    const extractedMap = new Map(extracted.map((item) => [item.id, item]));
    for (const item of extracted) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        orderedIds.push(item.id);
      }
    }

    return orderedIds
      .map((id): VocabEntry | null => {
        const fromBank = bankById.get(id);
        if (fromBank) return fromBank;
        const fromExtract = extractedMap.get(id);
        if (!fromExtract) return null;
        return {
          id: fromExtract.id,
          term: fromExtract.term,
          meaning: fromExtract.meaning,
          mastered: false,
          encounterCount: 1,
          contexts: [fromExtract.context],
          createdAt: result.finishedAt,
          updatedAt: result.finishedAt,
        };
      })
      .filter((v): v is VocabEntry => Boolean(v));
  }, [vocabBank, result.vocabTermIds, result.id, result.finishedAt, deck, effectiveNotes]);

  const handleCopyVocabGeminiPrompt = async () => {
    if (sessionVocabEntries.length === 0) return;
    const prompt = buildVocabGeminiPrompt(sessionVocabEntries);
    try {
      await navigator.clipboard.writeText(prompt);
      onNotify(
        `Đã copy Prompt Gemini dịch & giải thích ${sessionVocabEntries.length} từ mới!`,
        'success',
      );
    } catch {
      onNotify('Không thể copy tự động vào clipboard.', 'error');
    }
  };

  const handleCopyVocabTsv = async () => {
    if (sessionVocabEntries.length === 0) return;
    const text = buildVocabExportText(sessionVocabEntries, 'tsv');
    try {
      await navigator.clipboard.writeText(text);
      onNotify(
        `Đã copy ${sessionVocabEntries.length} từ định dạng Quizlet/Anki (TSV)!`,
        'success',
      );
    } catch {
      onNotify('Không thể copy tự động vào clipboard.', 'error');
    }
  };

  const passScore = deck.passScore ?? 700;
  const wrongQuestions = useMemo(
    () => deck.questions.filter((q) => result.wrongQuestionIds.includes(q.id)),
    [deck.questions, result.wrongQuestionIds],
  );

  const reviewItems = useMemo(() => {
    return deck.questions.map((q, index) => {
      const qResult = result.questionResults[q.id];
      const answered = qResult ? qResult.answered : false;
      const isCorrect = qResult ? qResult.isCorrect : false;
      return { q, index, qResult, answered, isCorrect };
    });
  }, [deck.questions, result.questionResults]);

  const counts = useMemo(() => {
    return {
      all: reviewItems.length,
      wrong: reviewItems.filter((i) => !i.isCorrect).length,
      correct: reviewItems.filter((i) => i.isCorrect).length,
      unanswered: reviewItems.filter((i) => !i.answered).length,
    };
  }, [reviewItems]);

  const filteredItems = useMemo(() => {
    switch (filter) {
      case 'wrong':
        return reviewItems.filter((i) => !i.isCorrect);
      case 'correct':
        return reviewItems.filter((i) => i.isCorrect);
      case 'unanswered':
        return reviewItems.filter((i) => !i.answered);
      default:
        return reviewItems;
    }
  }, [reviewItems, filter]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyPrompt = () => {
    onCopyRemediationPrompt();
    setCopiedPrompt(true);
    window.setTimeout(() => setCopiedPrompt(false), 2500);
  };

  // SVG gauge geometry (semi-circle / ring)
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const ratio = Math.min(1, Math.max(0, result.scaledScore / 1000));
  const strokeOffset = circumference * (1 - ratio);

  return (
    <div className="min-h-screen bg-[#F4F7FC] text-slate-900 pb-12">
      {/* Top Action Bar */}
      <div className="border-b border-slate-200 bg-white px-4 sm:px-6 py-3.5 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToPortal}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Về Cổng luyện</span>
            </button>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Certiport Score Report
              </div>
              <h1 className="text-sm sm:text-base font-bold text-slate-900 line-clamp-1">
                {result.deckTitle}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenOriginalReview(0)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-300 bg-indigo-50 hover:bg-indigo-100 px-3.5 py-2 text-xs sm:text-sm font-semibold text-indigo-900 cursor-pointer"
            >
              <Eye className="h-4 w-4" />
              <span>Coi lại bài làm gốc</span>
            </button>
            {wrongQuestions.length > 0 && (
              <button
                type="button"
                onClick={() => onRetryWrong(wrongQuestions)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 px-3.5 py-2 text-xs sm:text-sm font-semibold text-amber-900 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Làm lại chỉ các câu sai ({wrongQuestions.length})</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleCopyPrompt}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 px-3.5 py-2 text-xs sm:text-sm font-semibold text-blue-800 cursor-pointer"
            >
              {copiedPrompt ? <CheckCircle2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>
                {copiedPrompt ? 'Đã copy Prompt!' : 'Copy Prompt Gemini bù lỗ hổng'}
              </span>
            </button>
            <button
              type="button"
              onClick={onRetakeAll}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] px-3.5 py-2 text-xs sm:text-sm font-semibold text-white cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Thi lại toàn bộ</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Hero Score Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-6">
            <div className="relative flex items-center justify-center shrink-0">
              <svg className="h-36 w-36 -rotate-90" viewBox="0 0 128 128">
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="10"
                />
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke={result.passed ? '#059669' : '#E11D48'}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-3xl font-extrabold tabular-nums text-slate-900">
                  {result.scaledScore}
                </span>
                <span className="text-xs font-medium text-slate-500">/ 1000 điểm</span>
              </div>
            </div>

            <div className="space-y-2.5 text-center sm:text-left lg:text-center xl:text-left">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border ${
                  result.passed
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-rose-200 bg-rose-50 text-rose-700'
                }`}
              >
                <Award className="h-4 w-4" />
                {result.passed ? `ĐẠT (≥${passScore})` : `CHƯA ĐẠT (<${passScore})`}
              </span>
              <p className="text-sm text-slate-600 leading-relaxed">
                {result.passed
                  ? 'Kết quả vượt chuẩn Certiport. Hãy rà soát các câu còn lưỡng lự để giữ phong độ ổn định.'
                  : `Bạn cần đạt tối thiểu ${passScore}/1000 để qua chuẩn. Tập trung ôn lại các Domain và Objective có tỷ lệ đúng thấp bên dưới.`}
              </p>
            </div>
          </div>

          {/* 3 KPI Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
                <span>Điểm thô &amp; Tỷ lệ</span>
                <Target className="h-4 w-4 text-blue-600" />
              </div>
              <div className="mt-3">
                <div className="text-2xl font-extrabold tabular-nums text-slate-900">
                  {result.correctCount} / {result.totalQuestions} câu
                </div>
                <div className="mt-1 text-sm font-semibold text-blue-700 tabular-nums">
                  Chính xác: {result.accuracyPercent}%
                </div>
                <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
                  Raw: {result.rawEarned} / {result.rawMax} điểm
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
                <span>Tốc độ làm bài</span>
                <Clock className="h-4 w-4 text-emerald-600" />
              </div>
              <div className="mt-3">
                <div className="text-2xl font-extrabold tabular-nums text-slate-900">
                  {result.avgSecondsPerQuestion}s / câu
                </div>
                <div className="mt-1 text-sm text-slate-600 tabular-nums">
                  Tổng thời gian: {formatMMSS(result.elapsedSeconds)}
                </div>
                <div className="mt-0.5 text-xs text-slate-500">
                  Chế độ: {result.mode === 'testing' ? 'Testing Mode' : 'Training Mode'}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
                <span>Tình trạng trả lời</span>
                <AlertCircle className="h-4 w-4 text-amber-600" />
              </div>
              <div className="mt-3 space-y-1 text-sm">
                <div className="flex justify-between tabular-nums">
                  <span className="text-slate-600">Đã hoàn thành:</span>
                  <span className="font-bold text-slate-900">{result.answeredCount}</span>
                </div>
                <div className="flex justify-between tabular-nums">
                  <span className="text-slate-600">Bỏ sót (Unanswered):</span>
                  <span className="font-bold text-amber-700">{counts.unanswered}</span>
                </div>
                <div className="flex justify-between tabular-nums">
                  <span className="text-slate-600">Câu cần ôn lại:</span>
                  <span className="font-bold text-rose-700">{wrongQuestions.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Domain & Objective Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900">Phân tích theo Domain</h2>
            <div className="space-y-3.5">
              {result.domainBreakdown.map((dom) => {
                const title = getDomainTitle(result.track, dom.domainId);
                const barColor =
                  dom.accuracy >= 75
                    ? 'bg-emerald-500'
                    : dom.accuracy >= 50
                      ? 'bg-amber-500'
                      : 'bg-rose-500';
                return (
                  <div key={dom.domainId} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                      <span className="font-medium text-slate-800 line-clamp-1">{title}</span>
                      <span className="font-bold tabular-nums shrink-0 text-slate-900">
                        {dom.correct}/{dom.total} ({dom.accuracy}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${barColor}`}
                        style={{ width: `${Math.min(100, dom.accuracy)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900">Phân tích theo Objective</h2>
            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
              {result.objectiveBreakdown.map((obj) => {
                const info = getObjectiveInfo(result.track, obj.objectiveId);
                const badgeColor =
                  obj.accuracy >= 75
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : obj.accuracy >= 50
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200';
                return (
                  <div
                    key={obj.objectiveId}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs sm:text-sm"
                  >
                    <div className="min-w-0">
                      <span className="font-bold text-slate-900 mr-1.5">Obj {obj.objectiveId}</span>
                      <span className="text-slate-600">
                        {info ? info.titleVi : 'Mục tiêu'}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 rounded-md border px-2 py-0.5 text-xs font-bold tabular-nums ${badgeColor}`}
                    >
                      {obj.correct}/{obj.total} ({obj.accuracy}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Vocabulary Summary Captured During This Exam */}
        <div className="rounded-xl border border-indigo-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <BookMarked className="h-5 w-5 text-indigo-600" />
                <h2 className="text-base font-bold text-slate-900">
                  Từ vựng mới tổng hợp từ bài thi này ({sessionVocabEntries.length})
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Toàn bộ từ bạn ghi chú hoặc bôi đen trong lúc làm bài đã được gom tự động vào Sổ từ vựng để ôn tập.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {sessionVocabEntries.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={handleCopyVocabGeminiPrompt}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 text-xs font-semibold text-blue-800 cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Copy Prompt Gemini dịch cả danh sách</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyVocabTsv}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Copy Quizlet / Anki</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={onOpenVocabBank}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
              >
                <BookMarked className="h-3.5 w-3.5" />
                <span>Mở Sổ từ vựng &amp; Flashcard</span>
              </button>
            </div>
          </div>

          {sessionVocabEntries.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-4 py-4 text-xs text-slate-500">
              Bạn chưa ghi chú từ vựng nào trong bài thi này. Mẹo: Khi làm bài hoặc khi <strong>Coi lại bài làm gốc</strong>, bạn có thể bôi đen từ tiếng Anh trên đề rồi bấm <strong>&ldquo;Lưu từ mới&rdquo;</strong> để tự động gom vào đây.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {sessionVocabEntries.map((entry) => {
                const isEditing = editingVocabId === entry.id;
                const ctx =
                  entry.contexts.find((c) => c.attemptId === result.id) ??
                  entry.contexts[0];
                return (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 flex flex-col justify-between gap-2.5"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-bold text-slate-900">
                            {entry.term}
                          </span>
                          {ctx && (
                            <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700">
                              Câu {ctx.questionNumber}
                              {ctx.objectiveId ? ` · Obj ${ctx.objectiveId}` : ''}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px]">
                          <a
                            href={getCambridgeDictionaryUrl(entry.term)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 rounded border border-slate-200 bg-white hover:border-blue-300 px-1.5 py-0.5 font-medium text-blue-700"
                          >
                            <span>Cambridge</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                          <a
                            href={getGoogleTranslateUrl(entry.term)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 rounded border border-slate-200 bg-white hover:border-emerald-300 px-1.5 py-0.5 font-medium text-emerald-700"
                          >
                            <span>Dịch</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>

                      {isEditing ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={meaningDraft}
                            onChange={(e) => setMeaningDraft(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                onUpdateVocab(entry.id, {
                                  meaning: meaningDraft.trim(),
                                });
                                setEditingVocabId(null);
                              } else if (e.key === 'Escape') {
                                setEditingVocabId(null);
                              }
                            }}
                            autoFocus
                            placeholder="Nhập nghĩa tiếng Việt..."
                            className="flex-1 rounded-lg border border-blue-400 bg-white px-2.5 py-1 text-xs leading-relaxed text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateVocab(entry.id, {
                                meaning: meaningDraft.trim(),
                              });
                              setEditingVocabId(null);
                            }}
                            className="rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white cursor-pointer"
                          >
                            Lưu
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2">
                          {entry.meaning ? (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingVocabId(entry.id);
                                setMeaningDraft(entry.meaning);
                              }}
                              title="Nhấn để sửa nghĩa"
                              className="text-left text-xs font-medium text-slate-700 hover:text-blue-700 cursor-pointer"
                            >
                              {entry.meaning}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingVocabId(entry.id);
                                setMeaningDraft('');
                              }}
                              className="text-xs font-semibold text-amber-700 hover:underline cursor-pointer"
                            >
                              + Điền nghĩa tiếng Việt
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              onToggleVocabMastered(entry.id, !entry.mastered)
                            }
                            className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-semibold cursor-pointer ${
                              entry.mastered
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {entry.mastered ? 'Đã thuộc ✓' : 'Chưa thuộc'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Question Review List */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900">
              Chi tiết từng câu hỏi &amp; Giải thích
            </h2>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: 'Tất cả', count: counts.all },
                  { id: 'wrong', label: 'Câu sai', count: counts.wrong },
                  { id: 'correct', label: 'Câu đúng', count: counts.correct },
                  { id: 'unanswered', label: 'Bỏ sót', count: counts.unanswered },
                ] as const
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      active
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="tabular-nums">({tab.count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            {filteredItems.map(({ q, index, qResult, answered, isCorrect }) => {
              const isExpanded = Boolean(expandedIds[q.id]);
              const diff = buildAnswerDiff(q, result.answers[q.id]);
              const note = effectiveNotes[q.id];
              const objInfo = getObjectiveInfo(result.track, q.objectiveId);

              return (
                <div
                  key={q.id}
                  className={`rounded-xl border overflow-hidden ${
                    isCorrect
                      ? 'border-emerald-200 bg-emerald-50/20'
                      : !answered
                        ? 'border-amber-200 bg-amber-50/20'
                        : 'border-rose-200 bg-rose-50/20'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleExpand(q.id)}
                    className="w-full text-left px-4 py-3.5 flex items-start justify-between gap-3 hover:bg-slate-50/70 cursor-pointer"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      {isCorrect ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-bold text-slate-900">Câu {index + 1}</span>
                          <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                            Obj {q.objectiveId}
                          </span>
                          <span className="text-slate-500">{QUESTION_TYPE_LABELS[q.type]}</span>
                          {!answered && (
                            <span className="rounded bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                              Unanswered
                            </span>
                          )}
                          {qResult && (
                            <span className="text-slate-500 tabular-nums">
                              ({qResult.earnedPoints}/{qResult.maxPoints} điểm)
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm font-medium text-slate-900">{q.prompt}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 mt-0.5">
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenOriginalReview(index);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            e.stopPropagation();
                            onOpenOriginalReview(index);
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-800 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Xem câu gốc</span>
                      </span>
                      <span className="text-slate-500">
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </span>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-slate-200/80 bg-white px-4 py-4 space-y-4">
                      {objInfo && (
                        <div className="text-xs text-slate-500">
                          Mục tiêu {objInfo.code}: {objInfo.titleVi} ({objInfo.titleEn})
                        </div>
                      )}

                      {/* User vs Correct Diff */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                        <div
                          className={`rounded-lg border p-3 ${
                            isCorrect
                              ? 'border-emerald-200 bg-emerald-50/50'
                              : 'border-rose-200 bg-rose-50/50'
                          }`}
                        >
                          <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                            Đáp án của bạn
                          </div>
                          <ul className="space-y-1 text-slate-800 list-disc pl-4">
                            {diff.userSummary.map((line, i) => (
                              <li key={i}>{line}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3">
                          <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1.5">
                            Đáp án chuẩn
                          </div>
                          <ul className="space-y-1 text-emerald-950 list-disc pl-4">
                            {diff.correctSummary.map((line, i) => (
                              <li key={i}>{line}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Explanation */}
                      <div className="rounded-lg border border-blue-200 bg-blue-50/40 p-3.5 space-y-2 text-sm">
                        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-800">
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Giải thích chi tiết</span>
                        </div>
                        <p className="text-slate-800 leading-relaxed">{q.explanation.summary}</p>
                        {q.explanation.correctReason && (
                          <p className="text-slate-700 text-xs sm:text-sm">
                            <span className="font-semibold">Vì sao đúng:</span>{' '}
                            {q.explanation.correctReason}
                          </p>
                        )}
                        {q.explanation.distractorNotes &&
                          Object.keys(q.explanation.distractorNotes).length > 0 && (
                            <div className="pt-1 text-xs text-slate-700 space-y-1">
                              <div className="font-semibold">Phân tích đáp án nhiễu:</div>
                              <ul className="list-disc pl-4 space-y-0.5">
                                {Object.entries(q.explanation.distractorNotes).map(([k, val]) => (
                                  <li key={k}>
                                    <span className="font-medium">{k}:</span> {val}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        {q.explanation.tip && (
                          <div className="flex items-start gap-1.5 pt-1 text-xs font-medium text-amber-800">
                            <Lightbulb className="h-4 w-4 shrink-0 text-amber-600" />
                            <span>Mẹo thi: {q.explanation.tip}</span>
                          </div>
                        )}
                      </div>

                      {note && (
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 flex items-start gap-2">
                          <StickyNote className="h-4 w-4 shrink-0 text-blue-600 mt-0.5" />
                          <div>
                            <span className="font-semibold">Ghi chú cá nhân:</span> {note}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
