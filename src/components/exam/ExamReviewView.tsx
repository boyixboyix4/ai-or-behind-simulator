import {
  ArrowLeft,
  BookMarked,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Lightbulb,
  Sparkles,
  SunMoon,
  Type,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getDomainTitle, getObjectiveInfo } from '../../data/syllabus';
import {
  getCambridgeDictionaryUrl,
  getGoogleTranslateUrl,
  parseVocabNoteText,
} from '../../engine/vocab';
import { useQuestionSpeech } from '../../hooks/useSpeechSynthesis';
import type {
  ExamAttemptResult,
  ExamDeck,
  VocabContextRef,
  VocabEntry,
} from '../../types/exam';
import { buildAnswerDiff, formatMMSS, QUESTION_TYPE_LABELS } from './answerFormatters';
import { QuestionRenderer } from './questions/QuestionRenderer';
import { SpeechControlsBar } from './SpeechControlsBar';
import { SplitExhibitPane } from './SplitExhibitPane';
import { TextSelectionVocabBar } from './TextSelectionVocabBar';

export interface ExamReviewViewProps {
  result: ExamAttemptResult;
  deck: ExamDeck;
  initialIndex?: number;
  notes: Record<string, string>;
  vocabBank: VocabEntry[];
  onBackToReport: () => void;
  onBackToPortal: () => void;
  onCaptureTermFromReview: (term: string, context: VocabContextRef) => void;
}

type ReviewFilter = 'all' | 'wrong' | 'correct' | 'unanswered';

export function ExamReviewView({
  result,
  deck,
  initialIndex = 0,
  notes,
  vocabBank,
  onBackToReport,
  onBackToPortal,
  onCaptureTermFromReview,
}: ExamReviewViewProps) {
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [currentIndex, setCurrentIndex] = useState(() =>
    Math.min(Math.max(0, initialIndex), Math.max(0, deck.questions.length - 1)),
  );
  const [fontSize, setFontSize] = useState<'normal' | 'large'>('normal');
  const [highContrast, setHighContrast] = useState(false);
  const [exhibitWidthPct, setExhibitWidthPct] = useState(42);
  const splitContainerRef = useRef<HTMLDivElement>(null);
  const mainPaneRef = useRef<HTMLElement>(null);

  useEffect(() => {
    mainPaneRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [currentIndex]);

  useEffect(() => {
    setCurrentIndex(
      Math.min(Math.max(0, initialIndex), Math.max(0, deck.questions.length - 1)),
    );
  }, [initialIndex, deck.questions.length]);

  const items = useMemo(
    () =>
      deck.questions.map((q, idx) => {
        const qr = result.questionResults[q.id];
        const answered = qr ? qr.answered : false;
        const isCorrect = qr ? qr.isCorrect : false;
        return { q, idx, qr, answered, isCorrect };
      }),
    [deck.questions, result.questionResults],
  );

  const counts = useMemo(
    () => ({
      all: items.length,
      wrong: items.filter((i) => !i.isCorrect).length,
      correct: items.filter((i) => i.isCorrect).length,
      unanswered: items.filter((i) => !i.answered).length,
    }),
    [items],
  );

  const filteredIndices = useMemo(() => {
    return items
      .filter((i) => {
        if (filter === 'wrong') return !i.isCorrect;
        if (filter === 'correct') return i.isCorrect;
        if (filter === 'unanswered') return !i.answered;
        return true;
      })
      .map((i) => i.idx);
  }, [items, filter]);

  // If currentIndex falls outside active filter, jump to first matching index
  useEffect(() => {
    if (filteredIndices.length > 0 && !filteredIndices.includes(currentIndex)) {
      setCurrentIndex(filteredIndices[0]);
    }
  }, [filteredIndices, currentIndex]);

  const activePosInFilter = filteredIndices.indexOf(currentIndex);
  const currentItem = items[currentIndex] ?? null;
  const questionSpeech = useQuestionSpeech(
    currentItem?.q,
    currentItem ? `review:${result.id}:${currentIndex}:${currentItem.q.id}` : 'review:empty',
    Boolean(currentItem),
  );

  const handlePrev = () => {
    if (activePosInFilter > 0) {
      setCurrentIndex(filteredIndices[activePosInFilter - 1]);
    }
  };

  const handleNext = () => {
    if (activePosInFilter >= 0 && activePosInFilter < filteredIndices.length - 1) {
      setCurrentIndex(filteredIndices[activePosInFilter + 1]);
    }
  };

  // Keyboard navigation Left / Right
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (activePosInFilter > 0) {
          setCurrentIndex(filteredIndices[activePosInFilter - 1]);
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (activePosInFilter >= 0 && activePosInFilter < filteredIndices.length - 1) {
          setCurrentIndex(filteredIndices[activePosInFilter + 1]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePosInFilter, filteredIndices]);

  if (!currentItem) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F4F7FC] p-6 text-center space-y-4">
        <p className="text-slate-700 font-medium">
          Không tìm thấy câu hỏi gốc cho lượt thi này (có thể đề đã bị xóa trước khi bản cập nhật snapshot có hiệu lực).
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onBackToReport}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 cursor-pointer"
          >
            Quay lại Score Report
          </button>
          <button
            type="button"
            onClick={onBackToPortal}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white cursor-pointer"
          >
            Về Cổng luyện
          </button>
        </div>
      </div>
    );
  }

  const { q, qr, answered, isCorrect } = currentItem;
  const userAnswer = result.answers[q.id];
  const diff = buildAnswerDiff(q, userAnswer);
  const objInfo = getObjectiveInfo(result.track, q.objectiveId);
  const domainTitle = getDomainTitle(result.track, q.domainId);
  const sessionNotesMap = result.sessionNotes ?? notes;
  const rawQuestionNote = sessionNotesMap[q.id] ?? '';
  const vocabById = useMemo(
    () => new Map(vocabBank.map((v) => [v.id, v])),
    [vocabBank],
  );
  const questionVocab = parseVocabNoteText(rawQuestionNote).map((item) => {
    const bankItem = vocabById.get(item.id);
    return {
      ...item,
      meaning: bankItem?.meaning || item.meaning,
    };
  });

  const handleCaptureSelectedTerm = (term: string) => {
    const rawClean = q.prompt.replace(/\s+/g, ' ').trim();
    const snippet =
      rawClean.length > 140
        ? `${rawClean.slice(0, 140).replace(/\s+\S*$/, '')}…`
        : rawClean;
    onCaptureTermFromReview(term, {
      attemptId: result.id,
      deckId: deck.id,
      deckTitle: deck.title,
      questionId: q.id,
      questionNumber: currentIndex + 1,
      objectiveId: q.objectiveId,
      promptSnippet: snippet,
      addedAt: new Date().toISOString(),
    });
  };

  return (
    <div
      className={`h-screen flex flex-col overflow-hidden ${
        highContrast ? 'bg-slate-950 text-slate-100' : 'bg-[#F4F7FC] text-slate-900'
      }`}
    >
      {/* Top Review Header */}
      <header
        className={`border-b px-4 py-2.5 shrink-0 ${
          highContrast ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                questionSpeech.stop();
                onBackToReport();
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-semibold cursor-pointer ${
                highContrast
                  ? 'border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Quay lại Score Report</span>
            </button>
            <button
              type="button"
              onClick={() => {
                questionSpeech.stop();
                onBackToPortal();
              }}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                highContrast
                  ? 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Cổng luyện
            </button>
            <div className="min-w-0 pl-1">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-blue-600">
                <span>Chế độ Coi lại bài làm gốc (Chỉ đọc)</span>
                <span>·</span>
                <span className="tabular-nums text-slate-500">
                  {result.scaledScore}/1000 ({result.correctCount}/{result.totalQuestions} câu ·{' '}
                  {formatMMSS(result.elapsedSeconds)})
                </span>
              </div>
              <h1 className="text-sm font-bold truncate max-w-[420px]">{result.deckTitle}</h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  { id: 'all', label: 'Tất cả', count: counts.all },
                  { id: 'wrong', label: 'Sai', count: counts.wrong },
                  { id: 'correct', label: 'Đúng', count: counts.correct },
                  { id: 'unanswered', label: 'Bỏ sót', count: counts.unanswered },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer tabular-nums ${
                    filter === tab.id
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : highContrast
                        ? 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setFontSize((f) => (f === 'normal' ? 'large' : 'normal'))}
              title="Đổi cỡ chữ"
              className={`rounded-lg border p-1.5 cursor-pointer ${
                highContrast
                  ? 'border-slate-600 bg-slate-800 text-slate-200'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Type className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setHighContrast((h) => !h)}
              title="Đổi tương phản cao"
              className={`rounded-lg border p-1.5 cursor-pointer ${
                highContrast
                  ? 'border-slate-600 bg-slate-800 text-amber-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <SunMoon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Question Number Strip */}
      <div
        className={`border-b px-4 py-2 shrink-0 overflow-x-auto ${
          highContrast ? 'border-slate-800 bg-slate-900/70' : 'border-slate-200 bg-slate-50/90'
        }`}
      >
        <div className="max-w-[1600px] mx-auto flex items-center gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mr-1 shrink-0">
            Câu hỏi:
          </span>
          {filteredIndices.length === 0 ? (
            <span className="text-xs text-slate-500">Không có câu hỏi nào trong bộ lọc này.</span>
          ) : (
            filteredIndices.map((idx) => {
              const item = items[idx];
              const active = idx === currentIndex;
              let pillClass = '';
              if (item.isCorrect) {
                pillClass = active
                  ? 'border-emerald-700 bg-emerald-600 text-white ring-2 ring-emerald-300'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100';
              } else if (!item.answered) {
                pillClass = active
                  ? 'border-amber-700 bg-amber-600 text-white ring-2 ring-amber-300'
                  : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100';
              } else {
                pillClass = active
                  ? 'border-rose-700 bg-rose-600 text-white ring-2 ring-rose-300'
                  : 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100';
              }
              return (
                <button
                  key={item.q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`min-w-[32px] h-7 px-2 rounded-md border text-xs font-bold tabular-nums transition-colors cursor-pointer shrink-0 ${pillClass}`}
                >
                  {idx + 1}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Main Split Workspace (Identical Layout to Exam Room) */}
      <div
        ref={splitContainerRef}
        className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden"
      >
        {q.exhibit && (
          <SplitExhibitPane
            exhibit={q.exhibit}
            widthPercent={exhibitWidthPct}
            onWidthChange={setExhibitWidthPct}
            containerRef={splitContainerRef}
            fontSize={fontSize}
            highContrast={highContrast}
          />
        )}

        <main
          ref={mainPaneRef}
          className={`flex-1 lg:overflow-y-auto p-4 sm:p-6 lg:p-8 ${
            highContrast ? 'bg-slate-950 text-slate-100' : 'bg-white text-slate-900'
          }`}
        >
          <div className="max-w-4xl mx-auto space-y-5 pb-6">
            {/* Result Status Banner for This Question */}
            <div
              className={`rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-2 ${
                isCorrect
                  ? highContrast
                    ? 'border-emerald-600 bg-emerald-950/50 text-emerald-200'
                    : 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : !answered
                    ? highContrast
                      ? 'border-amber-600 bg-amber-950/50 text-amber-200'
                      : 'border-amber-300 bg-amber-50 text-amber-900'
                    : highContrast
                      ? 'border-rose-600 bg-rose-950/50 text-rose-200'
                      : 'border-rose-300 bg-rose-50 text-rose-900'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                    <span>Câu {currentIndex + 1} · Bạn trả lời ĐÚNG</span>
                  </>
                ) : !answered ? (
                  <>
                    <XCircle className="h-5 w-5 text-amber-600 shrink-0" />
                    <span>Câu {currentIndex + 1} · Bạn BỎ SÓT (chưa chọn đáp án)</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-rose-600 shrink-0" />
                    <span>
                      Câu {currentIndex + 1} · Chưa chính xác
                      {qr ? ` (${qr.matchedParts}/${qr.totalParts} ý đúng)` : ''}
                    </span>
                  </>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="rounded bg-white/70 px-2 py-0.5 text-slate-700 border border-slate-200">
                  {QUESTION_TYPE_LABELS[q.type]}
                </span>
                <span
                  className="rounded bg-white/70 px-2 py-0.5 text-slate-700 border border-slate-200"
                  title={domainTitle}
                >
                  Obj {q.objectiveId}
                  {objInfo ? `: ${objInfo.titleVi}` : ''}
                </span>
                {qr && (
                  <span className="tabular-nums">
                    {qr.earnedPoints}/{qr.maxPoints} điểm
                  </span>
                )}
              </div>
            </div>

            {/* Question TTS Controls Bar */}
            {questionSpeech.supported && (
              <div className="flex flex-wrap items-center justify-end gap-2">
                <SpeechControlsBar
                  supported={questionSpeech.supported}
                  isSpeaking={questionSpeech.isSpeaking}
                  rate={questionSpeech.rate}
                  readOptions={questionSpeech.readOptions}
                  autoRead={questionSpeech.autoRead}
                  voiceName={questionSpeech.voiceName}
                  highContrast={highContrast}
                  onToggleSpeak={questionSpeech.toggleSpeak}
                  onChangeRate={questionSpeech.setRate}
                  onToggleReadOptions={questionSpeech.toggleReadOptions}
                  onToggleAutoRead={questionSpeech.toggleAutoRead}
                />
              </div>
            )}

            {/* Prompt & Instruction */}
            <div className="space-y-2">
              <h2
                className={`font-semibold leading-relaxed whitespace-pre-line ${
                  fontSize === 'large' ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'
                }`}
              >
                {q.prompt}
              </h2>
              {q.instruction && (
                <p
                  className={`italic ${
                    fontSize === 'large' ? 'text-sm' : 'text-xs sm:text-sm'
                  } ${highContrast ? 'text-blue-300' : 'text-blue-700'}`}
                >
                  {q.instruction}
                </p>
              )}
            </div>

            {/* Original Question View — Locked & Showing User Selection vs Correct Answer */}
            <QuestionRenderer
              question={q}
              answer={userAnswer}
              onChange={() => {}}
              disabled={true}
              showFeedback={true}
              fontSize={fontSize}
              highContrast={highContrast}
            />

            {/* Side-by-side User vs Correct Text Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div
                className={`rounded-xl border p-3.5 ${
                  isCorrect
                    ? highContrast
                      ? 'border-emerald-700 bg-emerald-950/30'
                      : 'border-emerald-200 bg-emerald-50/50'
                    : highContrast
                      ? 'border-rose-700 bg-rose-950/30'
                      : 'border-rose-200 bg-rose-50/50'
                }`}
              >
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Đáp án bạn đã chọn
                </div>
                <ul className="space-y-1 list-disc pl-4">
                  {diff.userSummary.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </div>

              <div
                className={`rounded-xl border p-3.5 ${
                  highContrast
                    ? 'border-emerald-700 bg-emerald-950/30'
                    : 'border-emerald-200 bg-emerald-50/60'
                }`}
              >
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1.5">
                  Đáp án chuẩn
                </div>
                <ul className="space-y-1 list-disc pl-4">
                  {diff.correctSummary.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Detailed Explanation */}
            <div
              className={`rounded-xl border p-4 space-y-2 text-sm ${
                highContrast
                  ? 'border-slate-700 bg-slate-900 text-slate-100'
                  : 'border-blue-200 bg-blue-50/40 text-slate-800'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-700">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Giải thích chi tiết</span>
              </div>
              <p className="leading-relaxed">{q.explanation.summary}</p>
              {q.explanation.correctReason && (
                <p className="text-xs sm:text-sm">
                  <span className="font-semibold">Vì sao đúng:</span> {q.explanation.correctReason}
                </p>
              )}
              {q.explanation.distractorNotes &&
                Object.keys(q.explanation.distractorNotes).length > 0 && (
                  <div className="text-xs space-y-1 pt-1">
                    <div className="font-semibold">Phân tích các lựa chọn:</div>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {Object.entries(q.explanation.distractorNotes).map(([k, v]) => (
                        <li key={k}>
                          <span className="font-semibold">{k}:</span> {v}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              {q.explanation.tip && (
                <div className="flex items-start gap-1.5 pt-1 text-xs font-medium text-amber-700">
                  <Lightbulb className="h-4 w-4 shrink-0 text-amber-600" />
                  <span>Mẹo thi: {q.explanation.tip}</span>
                </div>
              )}
            </div>

            {/* Vocabulary captured on this question */}
            {questionVocab.length > 0 && (
              <div
                className={`rounded-xl border p-4 space-y-2 ${
                  highContrast
                    ? 'border-indigo-700 bg-indigo-950/30'
                    : 'border-indigo-200 bg-indigo-50/40'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700">
                  <BookMarked className="h-3.5 w-3.5" />
                  <span>Từ vựng bạn đã ghi chú ở câu này ({questionVocab.length})</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {questionVocab.map((item) => (
                    <span
                      key={item.id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-xs text-slate-800"
                    >
                      <strong className="font-bold text-slate-900">{item.term}</strong>
                      {item.meaning && <span className="text-slate-600">— {item.meaning}</span>}
                      <a
                        href={getCambridgeDictionaryUrl(item.term)}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Tra Cambridge"
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <a
                        href={getGoogleTranslateUrl(item.term)}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Google Dịch"
                        className="text-emerald-600 hover:text-emerald-800"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Text selection quick-capture works in Review Mode too! */}
      <TextSelectionVocabBar
        containerRef={splitContainerRef}
        onCaptureTerm={handleCaptureSelectedTerm}
      />

      {/* Bottom Prev / Next Bar */}
      <footer
        className={`border-t px-4 py-2.5 shrink-0 ${
          highContrast ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-[#F1F5F9]'
        }`}
      >
        <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-3">
          <span className="text-xs text-slate-500 hidden sm:inline">
            Mẹo: Dùng phím <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-300 font-mono text-[11px] text-slate-700">←</kbd>{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-300 font-mono text-[11px] text-slate-700">→</kbd> chuyển câu · Bôi đen từ tiếng Anh trên đề để lưu nhanh vào Sổ từ vựng.
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              disabled={activePosInFilter <= 0}
              onClick={handlePrev}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer disabled:cursor-default"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Câu trước</span>
            </button>
            <button
              type="button"
              disabled={activePosInFilter < 0 || activePosInFilter >= filteredIndices.length - 1}
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-40 px-4 py-2 text-xs sm:text-sm font-semibold text-white cursor-pointer disabled:cursor-default"
            >
              <span>Câu tiếp</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
