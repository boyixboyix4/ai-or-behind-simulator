import { CheckCircle2, Flag, Lightbulb, Sparkles, StickyNote, XCircle } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getDomainTitle, getObjectiveInfo } from '../../data/syllabus';
import { gradeExam, gradeQuestion, isQuestionComplete } from '../../engine/grader';
import { createEmptyAnswer } from '../../engine/normalizer';
import { appendTermToNote, parseVocabNoteText } from '../../engine/vocab';
import { useQuestionSpeech } from '../../hooks/useSpeechSynthesis';
import type {
  ActiveExamSession,
  ExamAttemptResult,
  QuestionAnswer,
} from '../../types/exam';
import { QUESTION_TYPE_LABELS } from './answerFormatters';
import { CalculatorModal } from './CalculatorModal';
import { ExamSummaryView } from './ExamSummaryView';
import { InformationBar } from './InformationBar';
import { NavigationBar } from './NavigationBar';
import { QuestionNotePopover } from './QuestionNotePopover';
import { QuestionRenderer } from './questions/QuestionRenderer';
import { SpeechControlsBar } from './SpeechControlsBar';
import { SplitExhibitPane } from './SplitExhibitPane';
import { TextSelectionVocabBar } from './TextSelectionVocabBar';

export interface ExamRunnerProps {
  session: ActiveExamSession;
  notes: Record<string, string>;
  onSaveNote: (questionId: string, note: string) => void;
  onUpdateSession: (session: ActiveExamSession) => void;
  onFinishExam: (result: ExamAttemptResult, finalSession: ActiveExamSession) => void;
  onExitWithoutFinish: () => void;
}

export function ExamRunner({
  session,
  notes,
  onSaveNote,
  onUpdateSession,
  onFinishExam,
  onExitWithoutFinish,
}: ExamRunnerProps) {
  const [fontSize, setFontSize] = useState<'normal' | 'large'>('normal');
  const [highContrast, setHighContrast] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [exitConfirmOpen, setExitConfirmOpen] = useState(false);
  const [exhibitWidthPct, setExhibitWidthPct] = useState(42);
  const [clock, setClock] = useState(() => ({
    elapsedSeconds: session.elapsedSeconds,
    remainingSeconds: session.remainingSeconds,
  }));

  const splitContainerRef = useRef<HTMLDivElement>(null);
  const sessionRef = useRef(session);
  sessionRef.current = session;
  const clockRef = useRef(clock);
  clockRef.current = clock;

  const finishedRef = useRef(false);
  const onUpdateRef = useRef(onUpdateSession);
  onUpdateRef.current = onUpdateSession;
  const onFinishRef = useRef(onFinishExam);
  onFinishRef.current = onFinishExam;

  useEffect(() => {
    setClock({
      elapsedSeconds: session.elapsedSeconds,
      remainingSeconds: session.remainingSeconds,
    });
  }, [session.sessionId]);

  const questions = session.deck.questions;
  const safeIndex = Math.min(Math.max(0, session.currentIndex), Math.max(0, questions.length - 1));
  const currentQuestion = questions[safeIndex];

  const questionSpeech = useQuestionSpeech(
    currentQuestion,
    currentQuestion
      ? `${session.sessionId}:${safeIndex}:${currentQuestion.id}`
      : `${session.sessionId}:empty`,
    session.view === 'exam' && Boolean(currentQuestion),
  );
  const speechStopRef = useRef(questionSpeech.stop);
  speechStopRef.current = questionSpeech.stop;

  const triggerFinish = useCallback((targetSession: ActiveExamSession) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    speechStopRef.current();
    const latestSession: ActiveExamSession = {
      ...targetSession,
      elapsedSeconds: clockRef.current.elapsedSeconds,
      remainingSeconds: clockRef.current.remainingSeconds,
    };
    const graded = gradeExam(
      latestSession.deck,
      latestSession.answers,
      latestSession.elapsedSeconds,
      latestSession.mode,
      latestSession.startedAt,
    );
    const result: ExamAttemptResult = {
      ...graded,
      deckSnapshot: latestSession.deck,
      sessionNotes: { ...(latestSession.sessionNotes ?? {}) },
    };
    onFinishRef.current(result, latestSession);
  }, []);

  // 1-second continuous local clock; throttles parent/localStorage sync to every 5s
  // to avoid serializing the full deck on every second while the user types in modals.
  useEffect(() => {
    finishedRef.current = false;
    let tickCount = 0;
    const timerId = window.setInterval(() => {
      if (finishedRef.current) return;
      const cur = sessionRef.current;
      const prevClock = clockRef.current;
      const nextElapsed = prevClock.elapsedSeconds + 1;
      const nextRemaining =
        cur.mode === 'testing' ? Math.max(0, prevClock.remainingSeconds - 1) : prevClock.remainingSeconds;

      const nextClock = { elapsedSeconds: nextElapsed, remainingSeconds: nextRemaining };
      clockRef.current = nextClock;
      setClock(nextClock);
      tickCount += 1;

      if (cur.mode === 'testing' && nextRemaining <= 0) {
        const finalSnapshot: ActiveExamSession = {
          ...cur,
          elapsedSeconds: nextElapsed,
          remainingSeconds: nextRemaining,
          lastSavedAt: new Date().toISOString(),
        };
        sessionRef.current = finalSnapshot;
        onUpdateRef.current(finalSnapshot);
        triggerFinish(finalSnapshot);
        return;
      }

      if (tickCount % 5 === 0) {
        const synced: ActiveExamSession = {
          ...cur,
          elapsedSeconds: nextElapsed,
          remainingSeconds: nextRemaining,
          lastSavedAt: new Date().toISOString(),
        };
        sessionRef.current = synced;
        onUpdateRef.current(synced);
      }
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [session.sessionId, triggerFinish]);

  const commitSession = useCallback((patch: Partial<ActiveExamSession>) => {
    const cur = sessionRef.current;
    const next: ActiveExamSession = {
      ...cur,
      ...patch,
      elapsedSeconds: clockRef.current.elapsedSeconds,
      remainingSeconds: clockRef.current.remainingSeconds,
      lastSavedAt: new Date().toISOString(),
    };
    sessionRef.current = next;
    onUpdateRef.current(next);
  }, []);

  const completedCount = useMemo(
    () => questions.filter((q) => isQuestionComplete(q, session.answers[q.id])).length,
    [questions, session.answers],
  );

  const handleAnswerChange = (nextAnswer: QuestionAnswer) => {
    if (!currentQuestion) return;
    commitSession({
      answers: {
        ...sessionRef.current.answers,
        [currentQuestion.id]: nextAnswer,
      },
    });
  };

  const handleToggleFlag = useCallback(() => {
    if (!currentQuestion) return;
    const curFlags = sessionRef.current.flaggedReview;
    const exists = curFlags.includes(currentQuestion.id);
    commitSession({
      flaggedReview: exists
        ? curFlags.filter((id) => id !== currentQuestion.id)
        : [...curFlags, currentQuestion.id],
    });
  }, [currentQuestion, commitSession]);

  const handleResetQuestion = () => {
    if (!currentQuestion) return;
    commitSession({
      answers: {
        ...sessionRef.current.answers,
        [currentQuestion.id]: createEmptyAnswer(currentQuestion),
      },
      checkedInTraining: sessionRef.current.checkedInTraining.filter(
        (id) => id !== currentQuestion.id,
      ),
    });
  };

  const handleCheckTraining = () => {
    if (!currentQuestion || session.mode !== 'training') return;
    const checked = sessionRef.current.checkedInTraining;
    if (!checked.includes(currentQuestion.id)) {
      commitSession({
        checkedInTraining: [...checked, currentQuestion.id],
      });
    }
  };

  const handleBack = useCallback(() => {
    if (safeIndex > 0) {
      commitSession({ currentIndex: safeIndex - 1 });
    }
  }, [safeIndex, commitSession]);

  const handleNext = useCallback(() => {
    if (safeIndex < questions.length - 1) {
      commitSession({ currentIndex: safeIndex + 1 });
    } else {
      commitSession({ view: 'summary' });
    }
  }, [safeIndex, questions.length, commitSession]);

  // Keyboard shortcuts: Alt+N (Next), Alt+B (Back), Alt+R (Review)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      if (calcOpen || noteOpen || exitConfirmOpen) return;
      if (sessionRef.current.view !== 'exam') return;

      const key = e.key.toLowerCase();
      if (key === 'n') {
        e.preventDefault();
        handleNext();
      } else if (key === 'b') {
        e.preventDefault();
        handleBack();
      } else if (key === 'r') {
        e.preventDefault();
        handleToggleFlag();
      } else if (key === 'n') {
        e.preventDefault();
        setNoteOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [calcOpen, noteOpen, exitConfirmOpen, handleNext, handleBack, handleToggleFlag]);

  if (!currentQuestion) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F4F7FC] p-6 text-center">
        <p className="text-slate-700 font-medium mb-4">Đề thi này chưa có câu hỏi nào.</p>
        <button
          type="button"
          onClick={onExitWithoutFinish}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white cursor-pointer"
        >
          Quay lại Cổng luyện
        </button>
      </div>
    );
  }

  const currentAnswer = session.answers[currentQuestion.id];
  const isFlagged = session.flaggedReview.includes(currentQuestion.id);
  const sessionNotesMap = session.sessionNotes ?? notes;
  const currentNote = sessionNotesMap[currentQuestion.id] ?? '';
  const currentVocabWords = parseVocabNoteText(currentNote);
  const hasNote = Boolean(currentNote.trim());
  const isCheckedInTraining =
    session.mode === 'training' && session.checkedInTraining.includes(currentQuestion.id);

  const handleSaveSessionNote = (questionId: string, note: string) => {
    const trimmed = note.trim();
    const nextNotes = { ...(sessionRef.current.sessionNotes ?? {}) };
    if (trimmed) {
      nextNotes[questionId] = trimmed;
    } else {
      delete nextNotes[questionId];
    }
    commitSession({ sessionNotes: nextNotes });
    onSaveNote(questionId, trimmed);
  };

  const handleCaptureSelectedTerm = (term: string) => {
    const existing = (sessionRef.current.sessionNotes ?? {})[currentQuestion.id] ?? '';
    const res = appendTermToNote(existing, term);
    handleSaveSessionNote(currentQuestion.id, res.nextNote);
  };

  const trainingGrade = isCheckedInTraining
    ? gradeQuestion(currentQuestion, currentAnswer)
    : null;
  const objInfo = getObjectiveInfo(session.deck.track, currentQuestion.objectiveId);
  const domainTitle = getDomainTitle(session.deck.track, currentQuestion.domainId);

  return (
    <div
      className={`h-screen flex flex-col overflow-hidden ${
        highContrast ? 'bg-slate-950 text-slate-100' : 'bg-[#F4F7FC] text-slate-900'
      }`}
    >
      {/* Top Information Bar */}
      <InformationBar
        deckTitle={session.deck.title}
        mode={session.mode}
        currentIndex={safeIndex}
        totalQuestions={questions.length}
        completedCount={completedCount}
        remainingSeconds={clock.remainingSeconds}
        elapsedSeconds={clock.elapsedSeconds}
        view={session.view}
        onRequestExit={() => {
          commitSession({});
          setExitConfirmOpen(true);
        }}
      />

      {/* Main Content: Summary or 2/3-pane Exam Workspace */}
      {session.view === 'summary' ? (
        <ExamSummaryView
          questions={questions}
          answers={session.answers}
          flaggedReview={session.flaggedReview}
          notes={sessionNotesMap}
          mode={session.mode}
          highContrast={highContrast}
          onSelectQuestion={(index) => commitSession({ currentIndex: index, view: 'exam' })}
          onReturnToExam={() => commitSession({ view: 'exam' })}
          onFinishExam={() => triggerFinish(sessionRef.current)}
        />
      ) : (
        <>
          <div
            ref={splitContainerRef}
            className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden"
          >
            {currentQuestion.exhibit && (
              <SplitExhibitPane
                exhibit={currentQuestion.exhibit}
                widthPercent={exhibitWidthPct}
                onWidthChange={setExhibitWidthPct}
                containerRef={splitContainerRef}
                fontSize={fontSize}
                highContrast={highContrast}
              />
            )}

            {/* Right Interactive Question Workspace */}
            <main
              className={`flex-1 lg:overflow-y-auto p-4 sm:p-6 lg:p-8 ${
                highContrast ? 'bg-slate-950 text-slate-100' : 'bg-white text-slate-900'
              }`}
            >
              <div className="max-w-4xl mx-auto space-y-5">
                {/* Question Meta Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold px-2.5 py-1 rounded-md bg-blue-50 text-blue-800 border border-blue-200">
                      {QUESTION_TYPE_LABELS[currentQuestion.type]}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-md font-medium border ${
                        highContrast
                          ? 'border-slate-700 bg-slate-800 text-slate-300'
                          : 'border-slate-200 bg-slate-50 text-slate-700'
                      }`}
                      title={domainTitle}
                    >
                      Obj {currentQuestion.objectiveId}
                      {objInfo ? `: ${objInfo.titleVi}` : ''}
                    </span>
                    {currentQuestion.partialCredit && (
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                        Có điểm thành phần
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 text-xs">
                    {isFlagged && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-1 font-semibold text-amber-800">
                        <Flag className="h-3.5 w-3.5 fill-amber-500 text-amber-600" />
                        Đang xem lại
                      </span>
                    )}
                    {hasNote && (
                      <button
                        type="button"
                        onClick={() => setNoteOpen(true)}
                        className="inline-flex items-center gap-1 rounded-md bg-blue-100 px-2 py-1 font-semibold text-blue-800 cursor-pointer"
                      >
                        <StickyNote className="h-3.5 w-3.5" />
                        {currentVocabWords.length > 0
                          ? `Sổ từ (${currentVocabWords.length})`
                          : 'Có ghi chú'}
                      </button>
                    )}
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
                </div>

                {/* Question Prompt & Instruction */}
                <div className="space-y-2">
                  <h2
                    className={`font-semibold leading-relaxed whitespace-pre-line ${
                      fontSize === 'large' ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'
                    }`}
                  >
                    {currentQuestion.prompt}
                  </h2>
                  {currentQuestion.instruction && (
                    <p
                      className={`italic ${
                        fontSize === 'large' ? 'text-sm' : 'text-xs sm:text-sm'
                      } ${highContrast ? 'text-blue-300' : 'text-blue-700'}`}
                    >
                      {currentQuestion.instruction}
                    </p>
                  )}
                </div>

                {/* Interactive Question Widget */}
                <QuestionRenderer
                  question={currentQuestion}
                  answer={currentAnswer}
                  onChange={handleAnswerChange}
                  showFeedback={isCheckedInTraining}
                  fontSize={fontSize}
                  highContrast={highContrast}
                />

                {/* Training Mode Instant Feedback Panel */}
                {isCheckedInTraining && trainingGrade && (
                  <div
                    className={`rounded-xl border p-4 sm:p-5 space-y-3 ${
                      trainingGrade.isCorrect
                        ? highContrast
                          ? 'border-emerald-600 bg-emerald-950/40'
                          : 'border-emerald-300 bg-emerald-50/70'
                        : highContrast
                          ? 'border-rose-600 bg-rose-950/40'
                          : 'border-rose-300 bg-rose-50/70'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
                        {trainingGrade.isCorrect ? (
                          <>
                            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                            <span className="text-emerald-700">Chính xác!</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-5 w-5 text-rose-600" />
                            <span className="text-rose-700">
                              Chưa chính xác ({trainingGrade.matchedParts}/{trainingGrade.totalParts}{' '}
                              ý đúng)
                            </span>
                          </>
                        )}
                      </div>
                      <span className="text-xs font-semibold tabular-nums text-slate-600">
                        Điểm câu: {trainingGrade.earnedPoints} / {trainingGrade.maxPoints}
                      </span>
                    </div>

                    <div
                      className={`rounded-lg border p-3.5 space-y-2 text-sm ${
                        highContrast
                          ? 'border-slate-700 bg-slate-900 text-slate-100'
                          : 'border-slate-200 bg-white text-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-700">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Giải thích</span>
                      </div>
                      <p className="leading-relaxed">{currentQuestion.explanation.summary}</p>
                      {currentQuestion.explanation.correctReason && (
                        <p className="text-xs sm:text-sm">
                          <span className="font-semibold">Lý do đáp án đúng:</span>{' '}
                          {currentQuestion.explanation.correctReason}
                        </p>
                      )}
                      {currentQuestion.explanation.distractorNotes &&
                        Object.keys(currentQuestion.explanation.distractorNotes).length > 0 && (
                          <div className="text-xs space-y-1 pt-1">
                            <div className="font-semibold">Ghi chú các lựa chọn:</div>
                            <ul className="list-disc pl-4 space-y-0.5">
                              {Object.entries(currentQuestion.explanation.distractorNotes).map(
                                ([k, v]) => (
                                  <li key={k}>
                                    <span className="font-medium">{k}:</span> {v}
                                  </li>
                                ),
                              )}
                            </ul>
                          </div>
                        )}
                      {currentQuestion.explanation.tip && (
                        <div className="flex items-start gap-1.5 pt-1 text-xs font-medium text-amber-700">
                          <Lightbulb className="h-4 w-4 shrink-0 text-amber-600" />
                          <span>Mẹo: {currentQuestion.explanation.tip}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </main>
          </div>

          {/* Bottom Navigation Bar */}
          <NavigationBar
            mode={session.mode}
            currentIndex={safeIndex}
            totalQuestions={questions.length}
            isFlagged={isFlagged}
            hasNote={hasNote}
            noteWordCount={currentVocabWords.length}
            isCheckedInTraining={isCheckedInTraining}
            fontSize={fontSize}
            highContrast={highContrast}
            onGoToSummary={() => commitSession({ view: 'summary' })}
            onToggleFlag={handleToggleFlag}
            onOpenNote={() => setNoteOpen(true)}
            onOpenCalculator={() => setCalcOpen(true)}
            onResetQuestion={handleResetQuestion}
            onToggleFontSize={() =>
              setFontSize((prev) => (prev === 'normal' ? 'large' : 'normal'))
            }
            onToggleHighContrast={() => setHighContrast((prev) => !prev)}
            onCheckTrainingAnswer={handleCheckTraining}
            onBack={handleBack}
            onNext={handleNext}
          />
          <TextSelectionVocabBar
            containerRef={splitContainerRef}
            disabled={noteOpen || calcOpen || exitConfirmOpen}
            onCaptureTerm={handleCaptureSelectedTerm}
          />
        </>
      )}

      {/* Modals */}
      <CalculatorModal
        open={calcOpen}
        highContrast={highContrast}
        onClose={() => setCalcOpen(false)}
      />
      <QuestionNotePopover
        open={noteOpen}
        questionId={currentQuestion.id}
        questionNumber={safeIndex + 1}
        initialNote={currentNote}
        highContrast={highContrast}
        onSave={handleSaveSessionNote}
        onClose={() => setNoteOpen(false)}
      />

      {exitConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Xác nhận thoát phiên làm bài"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white text-slate-900 shadow-2xl overflow-hidden">
            <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5 font-bold text-base">
              Tạm thoát phiên làm bài?
            </div>
            <div className="p-5 text-sm text-slate-700 space-y-2">
              <p>
                Tiến độ trả lời và đồng hồ hiện tại đã được lưu cục bộ. Bạn có thể bấm{' '}
                <span className="font-semibold">Tiếp tục làm bài</span> ở trang Tổng quan để quay
                lại bất cứ lúc nào.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50 px-5 py-3">
              <button
                type="button"
                onClick={() => setExitConfirmOpen(false)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Ở lại làm tiếp
              </button>
              <button
                type="button"
                onClick={() => {
                  questionSpeech.stop();
                  setExitConfirmOpen(false);
                  onExitWithoutFinish();
                }}
                className="rounded-lg bg-rose-600 hover:bg-rose-700 px-4 py-2 text-sm font-semibold text-white cursor-pointer"
              >
                Thoát về Cổng luyện
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
