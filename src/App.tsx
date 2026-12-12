import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, X, ChevronRight } from 'lucide-react';
import type {
  ActiveExamSession,
  ExamAttemptResult,
  ExamDeck,
  ExamMode,
  ExamQuestion,
  VocabContextRef,
  VocabEntry,
  WrongBankEntry,
} from './types/exam';
import {
  bulkImportVocabMeanings,
  clearActiveSession,
  deleteDeck,
  deleteVocabEntry,
  exportFullBackup,
  getActiveSession,
  getAttempts,
  getDecks,
  getQuestionNotes,
  getVocabBank,
  getWrongBank,
  importFullBackup,
  markWrongMastered,
  saveActiveSession,
  saveAttempt,
  saveDeck,
  saveQuestionNote,
  seedStarterDecksIfNeeded,
  syncVocabFromExam,
  toggleVocabMastered,
  updateVocabEntry,
  updateWrongBankFromAttempt,
  upsertVocabEntry,
} from './storage/db';
import { STARTER_DECKS } from './data/sampleDecks';
import { buildWeaknessRemediationPrompt } from './data/geminiPromptBuilder';
import { ExamRunner } from './components/exam/ExamRunner';
import { ExamReviewView } from './components/exam/ExamReviewView';
import { ScoreReportView } from './components/exam/ScoreReportView';
import { Sidebar } from './components/portal/Sidebar';
import { OverviewView } from './components/portal/OverviewView';
import {
  DecksAndImportView,
  type PromptBuilderPreset,
} from './components/portal/DecksAndImportView';
import { PracticeRoomView } from './components/portal/PracticeRoomView';
import { VocabBankView } from './components/portal/VocabBankView';
import { SyllabusCoverageView } from './components/portal/SyllabusCoverageView';
import {
  PreExamModal,
  type StartExamOptions,
} from './components/portal/PreExamModal';
import { InlineDeckEditorModal } from './components/portal/InlineDeckEditorModal';
import {
  collectQuestionsByTrack,
  downloadJsonFile,
  shuffleArray,
  type DecksSubTab,
  type PortalNavTab,
  type PreExamConfig,
} from './components/portal/portalUtils';

type AppScreen = 'portal' | 'exam' | 'report' | 'review';

interface ToastItem {
  id: number;
  message: string;
  tone: 'success' | 'error' | 'info';
}

const TAB_BREADCRUMB: Record<PortalNavTab, string> = {
  overview: 'Tổng quan',
  decks: 'Bài tập & thi',
  practice: 'Phòng luyện',
  vocab: 'Sổ từ vựng',
  syllabus: 'Khung 45 Mục tiêu',
};

function reconstructDeckForAttempt(
  attempt: ExamAttemptResult,
  decks: ExamDeck[],
  wrongBank: WrongBankEntry[],
): ExamDeck {
  if (attempt.deckSnapshot && attempt.deckSnapshot.questions.length > 0) {
    return attempt.deckSnapshot;
  }

  const existing = decks.find((d) => d.id === attempt.deckId);
  if (existing && existing.questions.length > 0) {
    // Preserve exact question subset if attempt was a slice/mix of a deck
    const resultIds = Object.keys(attempt.questionResults);
    const matched = existing.questions.filter((q) => resultIds.includes(q.id));
    if (matched.length === resultIds.length) {
      return { ...existing, questions: matched };
    }
    return existing;
  }

  // Reconstruct from all local decks + wrong bank for historical mixed/drill attempts
  const questionMap = new Map<string, ExamQuestion>();
  for (const d of decks) {
    for (const q of d.questions) {
      questionMap.set(q.id, q);
    }
  }
  for (const w of wrongBank) {
    if (!questionMap.has(w.questionId)) {
      questionMap.set(w.questionId, w.question);
    }
  }

  const reconstructedQuestions: ExamQuestion[] = [];
  for (const qId of Object.keys(attempt.questionResults)) {
    const found = questionMap.get(qId);
    if (found) reconstructedQuestions.push(found);
  }

  return {
    id: attempt.deckId,
    title: attempt.deckTitle,
    track: attempt.track,
    language: 'vi',
    durationMinutes: Math.max(1, Math.ceil(attempt.elapsedSeconds / 60)),
    passScore: 700,
    createdAt: attempt.startedAt,
    updatedAt: attempt.finishedAt,
    questions: reconstructedQuestions,
  };
}

export default function App() {
  const [decks, setDecks] = useState<ExamDeck[]>(() =>
    seedStarterDecksIfNeeded(STARTER_DECKS),
  );
  const [attempts, setAttempts] = useState<ExamAttemptResult[]>(() =>
    getAttempts(),
  );
  const [activeSession, setActiveSession] = useState<ActiveExamSession | null>(
    () => getActiveSession(),
  );
  const [wrongBank, setWrongBank] = useState<WrongBankEntry[]>(() =>
    getWrongBank(),
  );
  const [notes, setNotes] = useState<Record<string, string>>(() =>
    getQuestionNotes(),
  );
  const [vocabBank, setVocabBank] = useState<VocabEntry[]>(() =>
    getVocabBank(),
  );

  const [screen, setScreen] = useState<AppScreen>('portal');
  const [navTab, setNavTab] = useState<PortalNavTab>('overview');
  const [decksSubTab, setDecksSubTab] = useState<DecksSubTab>('library');
  const [promptPreset, setPromptPreset] = useState<PromptBuilderPreset | null>(
    null,
  );

  const [preExamConfig, setPreExamConfig] = useState<PreExamConfig | null>(
    null,
  );
  const [editingDeck, setEditingDeck] = useState<ExamDeck | null>(null);
  const [reportState, setReportState] = useState<{
    result: ExamAttemptResult;
    deck: ExamDeck;
  } | null>(null);
  const [reviewStartIndex, setReviewStartIndex] = useState(0);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback(
    (message: string, tone: 'success' | 'error' | 'info' = 'info') => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev, { id, message, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    [],
  );

  const refreshFromStorage = useCallback(() => {
    setDecks(getDecks());
    setAttempts(getAttempts());
    setActiveSession(getActiveSession());
    setWrongBank(getWrongBank());
    setNotes(getQuestionNotes());
    setVocabBank(getVocabBank());
  }, []);

  useEffect(() => {
    refreshFromStorage();
  }, [refreshFromStorage]);

  const launchSessionImmediately = useCallback(
    (deck: ExamDeck, mode: ExamMode) => {
      const now = new Date().toISOString();
      const newSession: ActiveExamSession = {
        sessionId: `session-${Date.now()}`,
        deck,
        mode,
        currentIndex: 0,
        answers: {},
        flaggedReview: [],
        checkedInTraining: [],
        sessionNotes: {},
        remainingSeconds: Math.max(1, deck.durationMinutes) * 60,
        elapsedSeconds: 0,
        startedAt: now,
        lastSavedAt: now,
        view: 'exam',
      };
      saveActiveSession(newSession);
      setActiveSession(newSession);
      setScreen('exam');
    },
    [],
  );

  const handleStartFromPreExam = (options: StartExamOptions) => {
    const sourceQs = options.shuffleQuestions
      ? shuffleArray(options.deck.questions)
      : [...options.deck.questions];
    const slicedQs = sourceQs.slice(0, options.questionCount);
    const preparedDeck: ExamDeck = {
      ...options.deck,
      durationMinutes: options.durationMinutes,
      questions: slicedQs,
    };
    setPreExamConfig(null);
    launchSessionImmediately(preparedDeck, options.mode);
  };

  const handleUpdateSession = useCallback((updated: ActiveExamSession) => {
    saveActiveSession(updated);
    setActiveSession(updated);
  }, []);

  const handleFinishExam = useCallback(
    (result: ExamAttemptResult, finalSession: ActiveExamSession) => {
      const sessionNotes = finalSession.sessionNotes ?? {};
      const vocabSync = syncVocabFromExam(finalSession.deck, sessionNotes, result.id);
      const enrichedResult: ExamAttemptResult = {
        ...result,
        deckSnapshot: result.deckSnapshot ?? finalSession.deck,
        sessionNotes,
        vocabTermIds: vocabSync.touchedIds,
      };
      const nextAttempts = saveAttempt(enrichedResult);
      const nextWrong = updateWrongBankFromAttempt(finalSession.deck, enrichedResult);
      clearActiveSession();
      setAttempts(nextAttempts);
      setWrongBank(nextWrong);
      setVocabBank(vocabSync.nextBank);
      setActiveSession(null);
      setReportState({ result: enrichedResult, deck: finalSession.deck });
      setScreen('report');
      const vocabSuffix =
        vocabSync.touchedIds.length > 0
          ? ` · Đã tổng hợp ${vocabSync.touchedIds.length} từ vựng mới.`
          : '';
      notify(
        (enrichedResult.passed
          ? `Chúc mừng! Bạn đạt ${enrichedResult.scaledScore}/1000 điểm.`
          : `Hoàn thành bài thi với ${enrichedResult.scaledScore}/1000 điểm.`) + vocabSuffix,
        enrichedResult.passed ? 'success' : 'info',
      );
    },
    [notify],
  );

  const handleExitWithoutFinish = useCallback(() => {
    setScreen('portal');
    notify('Đã lưu tiến độ làm bài. Bạn có thể tiếp tục bất kỳ lúc nào.', 'info');
  }, [notify]);

  const handleSaveNote = useCallback((questionId: string, note: string) => {
    const nextNotes = saveQuestionNote(questionId, note);
    setNotes(nextNotes);
  }, []);

  const handleDiscardSession = () => {
    clearActiveSession();
    setActiveSession(null);
    notify('Đã hủy phiên làm bài dang dở.', 'info');
  };

  const handleOpenPreExam = (
    deck: ExamDeck,
    mode: ExamMode,
    sourceLabel?: string,
  ) => {
    setPreExamConfig({ deck, defaultMode: mode, sourceLabel });
  };

  const handleQuickStartTrackMix = (
    track: 'GEN_AI' | 'ITS_AI',
    mode: ExamMode,
  ) => {
    const pool = collectQuestionsByTrack(decks, track);
    if (pool.length === 0) {
      notify('Chưa có câu hỏi nào cho Track này.', 'error');
      return;
    }
    const targetCount = Math.min(pool.length, track === 'GEN_AI' ? 45 : 50);
    const chosen = shuffleArray(pool).slice(0, targetCount);
    const now = new Date().toISOString();
    const mixedDeck: ExamDeck = {
      id: `practice-mix-${track.toLowerCase()}-${Date.now()}`,
      title: `Thi thử trộn đề chuẩn Quốc gia · ${
        track === 'GEN_AI' ? 'Gen AI Foundations' : 'ITS-307'
      } (${chosen.length} câu)`,
      track,
      language: 'vi',
      durationMinutes: 50,
      passScore: 700,
      createdAt: now,
      updatedAt: now,
      questions: chosen,
    };
    handleOpenPreExam(mixedDeck, mode, 'Thi thử trộn đề chuẩn Quốc gia');
  };

  const handleImportDeck = (deck: ExamDeck, launchImmediately: boolean) => {
    const nextDecks = saveDeck(deck);
    setDecks(nextDecks);
    notify(
      `Đã nạp bộ đề "${deck.title}" (${deck.questions.length} câu).`,
      'success',
    );
    if (launchImmediately) {
      handleOpenPreExam(deck, 'training', 'Bộ đề vừa nạp');
    } else {
      setDecksSubTab('library');
    }
  };

  const handleSaveEditedDeck = (updated: ExamDeck) => {
    const nextDecks = saveDeck(updated);
    setDecks(nextDecks);
    setEditingDeck(null);
    notify(`Đã cập nhật bộ đề "${updated.title}".`, 'success');
  };

  const handleDeleteDeck = (deckId: string) => {
    const nextDecks = deleteDeck(deckId);
    setDecks(nextDecks);
    notify('Đã xóa bộ đề khỏi kho cục bộ.', 'info');
  };

  const handleToggleWrongMastered = (
    questionId: string,
    mastered: boolean,
  ) => {
    const next = markWrongMastered(questionId, mastered);
    setWrongBank(next);
    notify(
      mastered ? 'Đã đánh dấu câu hỏi là Đã thuộc.' : 'Đã đưa lại vào danh sách cần ôn.',
      'info',
    );
  };

  const handleExportBackup = () => {
    const payload = exportFullBackup();
    const dateTag = new Date().toISOString().slice(0, 10);
    downloadJsonFile(`ai-or-behind-backup-${dateTag}.json`, payload);
    notify(
      `Đã xuất sao lưu (${payload.decks.length} bộ đề, ${payload.attempts.length} lượt thi).`,
      'success',
    );
  };

  const handleImportBackupFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const res = importFullBackup(content, 'merge');
      if (!res.ok) {
        notify(res.error ?? 'Lỗi khôi phục sao lưu.', 'error');
        return;
      }
      refreshFromStorage();
      notify(
        `Đã khôi phục: ${res.stats?.decks ?? 0} bộ đề, ${res.stats?.attempts ?? 0} lượt thi.`,
        'success',
      );
    };
    reader.onerror = () => notify('Không thể đọc tệp sao lưu.', 'error');
    reader.readAsText(file, 'utf-8');
  };

  const handleOpenAttemptReport = (attempt: ExamAttemptResult) => {
    const deck = reconstructDeckForAttempt(attempt, decks, wrongBank);
    setReportState({ result: attempt, deck });
    setScreen('report');
  };

  const handleOpenAttemptOriginalReview = (
    attempt: ExamAttemptResult,
    startIndex = 0,
  ) => {
    const deck = reconstructDeckForAttempt(attempt, decks, wrongBank);
    setReportState({ result: attempt, deck });
    setReviewStartIndex(startIndex);
    setScreen('review');
  };

  const handleAddVocab = (term: string, meaning: string, note?: string) => {
    const next = upsertVocabEntry(term, meaning, undefined, note);
    setVocabBank(next);
    notify(`Đã lưu từ "${term.trim()}" vào Sổ từ vựng.`, 'success');
  };

  const handleUpdateVocab = (
    id: string,
    patch: Partial<Pick<VocabEntry, 'term' | 'meaning' | 'note' | 'mastered'>>,
  ) => {
    const next = updateVocabEntry(id, patch);
    setVocabBank(next);
  };

  const handleToggleVocabMastered = (id: string, mastered: boolean) => {
    const next = toggleVocabMastered(id, mastered);
    setVocabBank(next);
  };

  const handleDeleteVocab = (id: string) => {
    const next = deleteVocabEntry(id);
    setVocabBank(next);
    notify('Đã xóa từ khỏi Sổ từ vựng.', 'info');
  };

  const handleBulkImportVocab = (pastedText: string) => {
    const res = bulkImportVocabMeanings(pastedText, true);
    setVocabBank(res.nextBank);
    return { updatedCount: res.updatedCount, createdCount: res.createdCount };
  };

  const handleCaptureTermFromReview = (term: string, context: VocabContextRef) => {
    const next = upsertVocabEntry(term, '', context);
    setVocabBank(next);
    const matched = next.find(
      (v) => v.term.toLowerCase() === term.trim().toLowerCase(),
    );
    if (matched && reportState && context.attemptId === reportState.result.id) {
      const prevIds = reportState.result.vocabTermIds ?? [];
      if (!prevIds.includes(matched.id)) {
        const updatedResult: ExamAttemptResult = {
          ...reportState.result,
          vocabTermIds: [...prevIds, matched.id],
        };
        setAttempts(saveAttempt(updatedResult));
        setReportState({ ...reportState, result: updatedResult });
      }
    }
  };

  const handleCopyRemediationPrompt = async () => {
    if (!reportState) return;
    const weakObjectives = reportState.result.objectiveBreakdown
      .filter((ob) => ob.accuracy < 100)
      .map((ob) => ({ objectiveId: ob.objectiveId, accuracy: ob.accuracy }));

    const promptText = buildWeaknessRemediationPrompt(
      reportState.result.track,
      weakObjectives,
      15,
    );
    try {
      await navigator.clipboard.writeText(promptText);
      notify('Đã sao chép Prompt Gemini bù lỗ hổng!', 'success');
    } catch {
      notify(
        'Không thể ghi tự động vào clipboard. Hãy thử lại hoặc dùng Tab Tạo Prompt.',
        'error',
      );
    }
  };

  const handleRetryWrongFromReport = (wrongQuestions: ExamQuestion[]) => {
    if (!reportState || wrongQuestions.length === 0) return;
    const now = new Date().toISOString();
    const retryDeck: ExamDeck = {
      id: `retry-wrong-${Date.now()}`,
      title: `Làm lại câu sai · ${reportState.deck.title} (${wrongQuestions.length} câu)`,
      track: reportState.result.track,
      language: reportState.deck.language ?? 'vi',
      durationMinutes: Math.max(10, Math.ceil(wrongQuestions.length * 1.5)),
      passScore: reportState.deck.passScore ?? 700,
      createdAt: now,
      updatedAt: now,
      questions: wrongQuestions,
    };
    launchSessionImmediately(retryDeck, 'training');
  };

  const activeWrongCount = wrongBank.filter((w) => !w.mastered).length;
  const activeVocabCount = vocabBank.filter((v) => !v.mastered).length;

  return (
    <div className="min-h-screen bg-[#F4F7FC] text-slate-900">
      {/* SCREEN: EXAM RUNNER */}
      {screen === 'exam' && activeSession && (
        <ExamRunner
          session={activeSession}
          notes={notes}
          onSaveNote={handleSaveNote}
          onUpdateSession={handleUpdateSession}
          onFinishExam={handleFinishExam}
          onExitWithoutFinish={handleExitWithoutFinish}
        />
      )}

      {/* SCREEN: SCORE REPORT */}
      {screen === 'report' && reportState && (
        <div className="max-w-6xl mx-auto p-4 sm:p-6">
          <ScoreReportView
            result={reportState.result}
            deck={reportState.deck}
            notes={notes}
            vocabBank={vocabBank}
            onBackToPortal={() => setScreen('portal')}
            onOpenOriginalReview={(startIndex = 0) => {
              setReviewStartIndex(startIndex);
              setScreen('review');
            }}
            onOpenVocabBank={() => {
              setScreen('portal');
              setNavTab('vocab');
            }}
            onUpdateVocab={handleUpdateVocab}
            onToggleVocabMastered={handleToggleVocabMastered}
            onRetryWrong={handleRetryWrongFromReport}
            onRetakeAll={() =>
              handleOpenPreExam(
                reportState.deck,
                reportState.result.mode,
                'Làm lại toàn bộ đề',
              )
            }
            onCopyRemediationPrompt={handleCopyRemediationPrompt}
            onNotify={notify}
          />
        </div>
      )}

      {/* SCREEN: ORIGINAL EXAM REVIEW */}
      {screen === 'review' && reportState && (
        <ExamReviewView
          result={reportState.result}
          deck={reportState.deck}
          initialIndex={reviewStartIndex}
          notes={notes}
          vocabBank={vocabBank}
          onBackToReport={() => setScreen('report')}
          onBackToPortal={() => setScreen('portal')}
          onCaptureTermFromReview={handleCaptureTermFromReview}
        />
      )}

      {/* SCREEN: PORTAL SHELL */}
      {screen === 'portal' && (
        <div className="max-w-[1440px] mx-auto p-3 sm:p-5 flex flex-col md:flex-row gap-5 items-start">
          <Sidebar
            activeTab={navTab}
            onSelectTab={(tab) => setNavTab(tab)}
            totalDecks={decks.length}
            activeWrongCount={activeWrongCount}
            activeVocabCount={activeVocabCount}
            onExportBackup={handleExportBackup}
            onImportBackupFile={handleImportBackupFile}
          />

          <main className="flex-1 min-w-0 w-full space-y-4">
            {/* Top Breadcrumb mimicking IIG LMS */}
            <div className="flex items-center justify-between px-1">
              <nav
                className="flex items-center gap-1.5 text-xs text-slate-500"
                aria-label="Breadcrumb"
              >
                <button
                  type="button"
                  onClick={() => setNavTab('overview')}
                  className="hover:text-blue-600 font-medium cursor-pointer"
                >
                  Trang chủ
                </button>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-semibold text-slate-800">
                  {TAB_BREADCRUMB[navTab]}
                </span>
              </nav>
            </div>

            {navTab === 'overview' && (
              <OverviewView
                decks={decks}
                attempts={attempts}
                wrongBank={wrongBank}
                activeSession={activeSession}
                onResumeSession={() => {
                  if (activeSession) setScreen('exam');
                }}
                onDiscardSession={handleDiscardSession}
                onOpenPreExam={(deck, mode) => handleOpenPreExam(deck, mode)}
                onOpenAttemptReport={handleOpenAttemptReport}
                onOpenAttemptOriginalReview={(attempt) =>
                  handleOpenAttemptOriginalReview(attempt, 0)
                }
                onNavigateTab={(tab) => setNavTab(tab)}
                onQuickStartTrackMix={handleQuickStartTrackMix}
              />
            )}

            {navTab === 'decks' && (
              <DecksAndImportView
                decks={decks}
                attempts={attempts}
                wrongBank={wrongBank}
                activeSubTab={decksSubTab}
                onChangeSubTab={setDecksSubTab}
                promptPreset={promptPreset}
                onOpenPreExam={(deck, mode) => handleOpenPreExam(deck, mode)}
                onOpenInlineEditor={(deck) => setEditingDeck(deck)}
                onDeleteDeck={handleDeleteDeck}
                onImportDeck={handleImportDeck}
                onNotify={notify}
              />
            )}

            {navTab === 'practice' && (
              <PracticeRoomView
                decks={decks}
                wrongBank={wrongBank}
                onLaunchCustomDeck={(deck, mode, label) =>
                  handleOpenPreExam(deck, mode, label)
                }
                onToggleWrongMastered={handleToggleWrongMastered}
                onNavigateToPromptBuilder={() => {
                  setNavTab('decks');
                  setDecksSubTab('prompt');
                }}
                onNotify={notify}
              />
            )}

            {navTab === 'vocab' && (
              <VocabBankView
                vocabBank={vocabBank}
                onAddVocab={handleAddVocab}
                onUpdateVocab={handleUpdateVocab}
                onToggleMastered={handleToggleVocabMastered}
                onDeleteVocab={handleDeleteVocab}
                onBulkImportMeanings={handleBulkImportVocab}
                onNotify={notify}
              />
            )}

            {navTab === 'syllabus' && (
              <SyllabusCoverageView
                decks={decks}
                attempts={attempts}
                wrongBank={wrongBank}
                onGeneratePromptForObjective={(track, domainId, objectiveId) => {
                  setPromptPreset({
                    track,
                    domainIds: [domainId],
                    objectiveIds: [objectiveId],
                    nonce: Date.now(),
                  });
                  setNavTab('decks');
                  setDecksSubTab('prompt');
                }}
                onGeneratePromptForDomain={(track, domainId, objectiveIds) => {
                  setPromptPreset({
                    track,
                    domainIds: [domainId],
                    objectiveIds,
                    nonce: Date.now(),
                  });
                  setNavTab('decks');
                  setDecksSubTab('prompt');
                }}
              />
            )}
          </main>
        </div>
      )}

      {/* MODALS */}
      <PreExamModal
        isOpen={preExamConfig !== null}
        deck={preExamConfig?.deck ?? null}
        defaultMode={preExamConfig?.defaultMode ?? 'training'}
        sourceLabel={preExamConfig?.sourceLabel}
        onClose={() => setPreExamConfig(null)}
        onStartExam={handleStartFromPreExam}
      />

      <InlineDeckEditorModal
        isOpen={editingDeck !== null}
        deck={editingDeck}
        onClose={() => setEditingDeck(null)}
        onSaveDeck={handleSaveEditedDeck}
      />

      {/* TOAST NOTIFICATIONS */}
      {toasts.length > 0 && (
        <div
          className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
          aria-live="polite"
        >
          {toasts.map((toast) => {
            const toneStyles =
              toast.tone === 'success'
                ? 'bg-emerald-900 text-white border-emerald-700'
                : toast.tone === 'error'
                  ? 'bg-rose-900 text-white border-rose-700'
                  : 'bg-slate-900 text-white border-slate-700';
            const ToneIcon =
              toast.tone === 'success'
                ? CheckCircle2
                : toast.tone === 'error'
                  ? AlertTriangle
                  : Info;

            return (
              <div
                key={toast.id}
                className={`pointer-events-auto flex items-start gap-2.5 px-4 py-3 rounded-xl border shadow-lg text-xs font-medium ${toneStyles}`}
              >
                <ToneIcon className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="flex-1 leading-relaxed">{toast.message}</span>
                <button
                  type="button"
                  onClick={() =>
                    setToasts((prev) => prev.filter((t) => t.id !== toast.id))
                  }
                  className="text-white/70 hover:text-white cursor-pointer"
                  aria-label="Đóng thông báo"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
