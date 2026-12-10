import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Download,
  Dices,
  Eraser,
  FilterX,
  GripVertical,
  Layers,
  ListTree,
  Play,
  Plus,
  Puzzle,
  RefreshCw,
  Save,
  Search,
  Shuffle,
  Trash2,
  X,
} from 'lucide-react';
import type { ExamDeck, ExamTrack, QuestionType } from '../../types/exam';
import { MAX_QUESTIONS_PER_DECK } from '../../engine/validator';
import {
  SANDBOX_BLOCK_COLORS,
  type SandboxDraftState,
  type SandboxItem,
  addDeckBlock,
  addSingleQuestion,
  buildAssembledDeck,
  createEmptySandboxState,
  deduplicateItems,
  detectDuplicateItemUids,
  inferSandboxTrack,
  moveItemGlobally,
  regroupItemsByBlocks,
  removeDeckBlock,
  removeItem,
  reorderBlocks,
  reorderItemInBlock,
  rerollSandboxCombination,
  setAllBlocksExpanded,
  shuffleAllItems,
  shuffleBlockQuestions,
  toggleBlockExpanded,
  trimItemsToLimit,
  updateBlockSelection,
} from '../../engine/sandboxMatrix';
import { clearSandboxDraft, getSandboxDraft, saveSandboxDraft } from '../../storage/db';
import { NumericInput } from '../common/NumericInput';
import {
  QUESTION_TYPE_LABELS,
  TRACK_META,
  countQuestionTypes,
  downloadJsonFile,
  slugifyFilename,
} from './portalUtils';

export interface MatrixSandboxViewProps {
  decks: ExamDeck[];
  onSaveDeck: (deck: ExamDeck) => void;
  onSaveAndLaunch: (deck: ExamDeck) => void;
  onLaunchPreview: (deck: ExamDeck) => void;
  onNotify: (message: string, tone?: 'success' | 'error' | 'info') => void;
}

type BoardLayer = 'outer' | 'inner';

export function MatrixSandboxView({
  decks,
  onSaveDeck,
  onSaveAndLaunch,
  onLaunchPreview,
  onNotify,
}: MatrixSandboxViewProps) {
  const [draft, setDraft] = useState<SandboxDraftState>(() => {
    const saved = getSandboxDraft();
    return saved ?? createEmptySandboxState();
  });

  const [activeLayer, setActiveLayer] = useState<BoardLayer>('outer');
  const [sourceSearch, setSourceSearch] = useState('');
  const [sourceTrackFilter, setSourceTrackFilter] = useState<'ALL' | ExamTrack>('ALL');
  const [expandedSourceDecks, setExpandedSourceDecks] = useState<Record<string, boolean>>({});

  // HTML5 Drag & Drop indices
  const [dragBlockIdx, setDragBlockIdx] = useState<number | null>(null);
  const [dragItemGlobalIdx, setDragItemGlobalIdx] = useState<number | null>(null);
  const [dragLocalRef, setDragLocalRef] = useState<{
    blockId: string;
    localIdx: number;
  } | null>(null);

  // Auto-persist Sandbox draft whenever board changes
  useEffect(() => {
    saveSandboxDraft(draft);
  }, [draft]);

  const decksById = useMemo(() => {
    const map = new Map<string, ExamDeck>();
    for (const d of decks) map.set(d.id, d);
    return map;
  }, [decks]);

  const filteredSourceDecks = useMemo(() => {
    const q = sourceSearch.trim().toLowerCase();
    return decks.filter((d) => {
      if (sourceTrackFilter !== 'ALL' && d.track !== sourceTrackFilter) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        (d.description ?? '').toLowerCase().includes(q)
      );
    });
  }, [decks, sourceSearch, sourceTrackFilter]);

  const duplicateUids = useMemo(
    () => detectDuplicateItemUids(draft.items),
    [draft.items],
  );

  const resolvedTrack = useMemo(() => inferSandboxTrack(draft), [draft]);

  const typeCounts = useMemo(
    () => countQuestionTypes(draft.items.map((it) => it.question)),
    [draft.items],
  );

  const domainCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const it of draft.items) {
      const key = it.question.domainId || 'general';
      map[key] = (map[key] ?? 0) + 1;
    }
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
  }, [draft.items]);

  const blockItemCountMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const it of draft.items) {
      map.set(it.blockId, (map.get(it.blockId) ?? 0) + 1);
    }
    return map;
  }, [draft.items]);

  const globalItemIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    draft.items.forEach((it, idx) => map.set(it.uid, idx));
    return map;
  }, [draft.items]);

  const totalQuestions = draft.items.length;
  const isOverLimit = totalQuestions > MAX_QUESTIONS_PER_DECK;

  const handleAddDeckPiece = (deck: ExamDeck) => {
    setDraft((prev) => addDeckBlock(prev, deck));
    onNotify(`Đã thả mảnh "${deck.title}" (+${deck.questions.length} câu) vào bàn ghép.`, 'success');
  };

  const handleAddSingleQuestion = (deck: ExamDeck, qIdx: number) => {
    const q = deck.questions[qIdx];
    if (!q) return;
    setDraft((prev) => addSingleQuestion(prev, deck, q));
    onNotify(`Đã nhặt câu #${qIdx + 1} từ "${deck.title}" vào Sandbox.`, 'info');
  };

  const handleReroll = (shuffleGlobally: boolean) => {
    if (draft.blocks.length === 0) return;
    setDraft((prev) => rerollSandboxCombination(prev, decksById, shuffleGlobally));
    onNotify(
      shuffleGlobally
        ? 'Đã random tổ hợp mới & trộn chéo toàn bộ câu hỏi!'
        : 'Đã random lại số câu & thứ tự bên trong từng khối mảnh ghép.',
      'success',
    );
  };

  const handleBuildAndRun = (action: 'save' | 'saveAndLaunch' | 'preview' | 'export') => {
    const built = buildAssembledDeck(draft);
    if (!built.ok) {
      onNotify(built.error, 'error');
      return;
    }

    if (action === 'save') {
      onSaveDeck(built.deck);
    } else if (action === 'saveAndLaunch') {
      onSaveAndLaunch(built.deck);
    } else if (action === 'preview') {
      onLaunchPreview(built.deck);
    } else {
      downloadJsonFile(`${slugifyFilename(built.deck.title)}.json`, built.deck);
      onNotify(
        `Đã xuất "${built.deck.title}" (${built.deck.questions.length} câu) thành tệp JSON.`,
        'success',
      );
    }
  };

  const handleClearSandbox = () => {
    const fresh = createEmptySandboxState();
    setDraft(fresh);
    clearSandboxDraft();
    onNotify('Đã xóa trắng bàn ghép Ma trận Sandbox.', 'info');
  };

  return (
    <div className="space-y-5">
      {/* Intro & Continuous 2-Layer Explanation Banner */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
            <Puzzle className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">
                Ma trận ghép đề tự do (Sandbox 2 lớp liên thông)
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 text-[11px] font-bold">
                Tiết kiệm Quota Gemini
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl">
              Chọn các đề nhỏ làm mảnh ghép, xếp thứ tự khối ở <strong>Lớp ngoài</strong>, hoặc mở bung ra{' '}
              <strong>Lớp trong</strong> để kéo-thả từng câu cụ thể (tối đa {MAX_QUESTIONS_PER_DECK} câu/bộ đề). Mọi
              thay đổi chi tiết ở Lớp trong luôn được ưu tiên giữ nguyên.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={draft.blocks.length === 0}
            onClick={() => handleReroll(false)}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Dices className="w-3.5 h-3.5" />
            <span>Random tổ hợp mới</span>
          </button>
          <button
            type="button"
            disabled={draft.items.length <= 1}
            onClick={() => {
              setDraft((prev) => shuffleAllItems(prev));
              onNotify('Đã xáo trộn chéo ngẫu nhiên toàn bộ câu hỏi!', 'info');
            }}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 disabled:opacity-50 disabled:cursor-not-allowed text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5 text-indigo-600" />
            <span>Xáo trộn chéo toàn đề</span>
          </button>
          <button
            type="button"
            disabled={draft.blocks.length === 0 && draft.items.length === 0}
            onClick={handleClearSandbox}
            className="px-3 py-2 rounded-xl bg-white hover:bg-rose-50 border border-slate-300 hover:border-rose-300 disabled:opacity-50 disabled:cursor-not-allowed text-slate-700 hover:text-rose-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>Xóa trắng bàn</span>
          </button>
        </div>
      </section>

      {/* Main 12-Col Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT 4 COLS: Kho Mảnh Ghép (Source Pieces) */}
        <aside className="xl:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                1. Kho mảnh ghép ({decks.length} đề)
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Đề gốc luôn được giữ nguyên, có thể ghép nhiều lần.
              </p>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={sourceSearch}
              onChange={(e) => setSourceSearch(e.target.value)}
              placeholder="Tìm mảnh đề nguồn..."
              aria-label="Tìm mảnh đề nguồn"
              className="w-full min-h-[40px] pl-9 pr-8 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {sourceSearch && (
              <button
                type="button"
                onClick={() => setSourceSearch('')}
                aria-label="Xóa từ khóa tìm mảnh đề"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Track filter chips */}
          <div className="flex flex-wrap gap-1.5">
            {(['ALL', 'GEN_AI', 'ITS_AI', 'CUSTOM'] as const).map((tr) => (
              <button
                key={tr}
                type="button"
                onClick={() => setSourceTrackFilter(tr)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                  sourceTrackFilter === tr
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {tr === 'ALL' ? 'Tất cả Track' : TRACK_META[tr].examCode}
              </button>
            ))}
          </div>

          {/* Deck Pieces List */}
          <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
            {filteredSourceDecks.length === 0 ? (
              <div className="p-6 text-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500">
                Không tìm thấy bộ đề nguồn phù hợp.
              </div>
            ) : (
              filteredSourceDecks.map((deck) => {
                const trackMeta = TRACK_META[deck.track];
                const isQuestionsOpen = Boolean(expandedSourceDecks[deck.id]);
                const alreadyUsedCount = draft.blocks.filter(
                  (b) => b.sourceDeckId === deck.id,
                ).length;

                return (
                  <div
                    key={deck.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 overflow-hidden"
                  >
                    <div className="p-3.5 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${trackMeta.badgeClass}`}
                            >
                              {trackMeta.examCode}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-bold text-slate-700 tabular-nums">
                              {deck.questions.length} câu
                            </span>
                            {alreadyUsedCount > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-bold">
                                Đang dùng ×{alreadyUsedCount}
                              </span>
                            )}
                          </div>
                          <h4 className="text-xs font-bold text-slate-900 mt-1.5 leading-snug">
                            {deck.title}
                          </h4>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddDeckPiece(deck)}
                          className="flex-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Ghép mảnh này</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedSourceDecks((prev) => ({
                              ...prev,
                              [deck.id]: !prev[deck.id],
                            }))
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                        >
                          {isQuestionsOpen ? (
                            <ChevronDown className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronRight className="w-3.5 h-3.5" />
                          )}
                          <span>Nhặt câu lẻ</span>
                        </button>
                      </div>
                    </div>

                    {isQuestionsOpen && (
                      <div className="border-t border-slate-200 bg-white divide-y divide-slate-100 max-h-60 overflow-y-auto">
                        {deck.questions.map((q, qIdx) => (
                          <div
                            key={`${deck.id}-${q.id}-${qIdx}`}
                            className="px-3 py-2 flex items-start justify-between gap-2 hover:bg-slate-50"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1 text-[10px] font-semibold text-slate-500">
                                <span className="font-mono text-slate-700">
                                  #{qIdx + 1}
                                </span>
                                <span>·</span>
                                <span>{q.domainId}</span>
                                <span>·</span>
                                <span>{q.objectiveId}</span>
                                <span>·</span>
                                <span>{QUESTION_TYPE_LABELS[q.type]}</span>
                              </div>
                              <p className="text-[11px] text-slate-800 line-clamp-2 mt-0.5">
                                {q.prompt}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleAddSingleQuestion(deck, qIdx)}
                              title="Thêm câu này vào Sandbox"
                              className="px-2 py-1 rounded-md bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-[11px] font-bold shrink-0 cursor-pointer"
                            >
                              + Nhặt
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* RIGHT 8 COLS: Bàn Xếp Hình 2 Lớp Liên Thông + Thông số Xuất */}
        <div className="xl:col-span-8 space-y-5">
          {/* Top Config + Live Stats Card */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-12">
                <label
                  htmlFor="sandbox-deck-title"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Tên bộ đề sau khi lắp ghép
                </label>
                <input
                  id="sandbox-deck-title"
                  type="text"
                  value={draft.title}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="VD: Đề trộn Gen AI D3 + ITS-307 D4 (45 câu)"
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="md:col-span-6">
                <label
                  htmlFor="sandbox-track-select"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Track đích
                </label>
                <select
                  id="sandbox-track-select"
                  value={draft.track}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      track: e.target.value as ExamTrack | 'AUTO',
                    }))
                  }
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="AUTO">
                    Tự động ({TRACK_META[resolvedTrack].examCode})
                  </option>
                  <option value="GEN_AI">GEN_AI</option>
                  <option value="ITS_AI">ITS_AI</option>
                  <option value="CUSTOM">CUSTOM</option>
                </select>
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="sandbox-duration"
                  className="block text-xs font-semibold text-slate-700 mb-1 whitespace-nowrap"
                >
                  Thời lượng (phút)
                </label>
                <NumericInput
                  id="sandbox-duration"
                  min={1}
                  max={180}
                  value={draft.durationMinutes}
                  onChange={(val) =>
                    setDraft((prev) => ({ ...prev, durationMinutes: val }))
                  }
                />
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="sandbox-pass-score"
                  className="block text-xs font-semibold text-slate-700 mb-1 whitespace-nowrap"
                >
                  Điểm đạt
                </label>
                <NumericInput
                  id="sandbox-pass-score"
                  min={0}
                  max={1000}
                  value={draft.passScore}
                  onChange={(val) =>
                    setDraft((prev) => ({ ...prev, passScore: val }))
                  }
                />
              </div>
            </div>

            {/* Live Open Matrix Stats */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums border ${
                      isOverLimit
                        ? 'bg-rose-50 text-rose-800 border-rose-300'
                        : totalQuestions > 0
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    Tổng câu: {totalQuestions} / {MAX_QUESTIONS_PER_DECK}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 tabular-nums">
                    Mảnh đang ghép: {draft.blocks.length}
                  </span>
                  {duplicateUids.size > 0 && (
                    <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-300 text-amber-800 text-xs font-bold inline-flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Phát hiện {duplicateUids.size} câu trùng nội dung</span>
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {duplicateUids.size > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setDraft((prev) => deduplicateItems(prev));
                        onNotify(
                          `Đã loại bỏ ${duplicateUids.size} câu hỏi trùng lặp.`,
                          'success',
                        );
                      }}
                      className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <FilterX className="w-3.5 h-3.5" />
                      <span>Lọc {duplicateUids.size} câu trùng</span>
                    </button>
                  )}
                  {isOverLimit && (
                    <button
                      type="button"
                      onClick={() => {
                        setDraft((prev) =>
                          trimItemsToLimit(prev, MAX_QUESTIONS_PER_DECK),
                        );
                        onNotify(
                          `Đã cắt gọn giữ ${MAX_QUESTIONS_PER_DECK} câu đầu tiên.`,
                          'info',
                        );
                      }}
                      className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      Cắt gọn còn 100 câu
                    </button>
                  )}
                </div>
              </div>

              {totalQuestions > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-200/70">
                  {domainCounts.map(([dom, count]) => (
                    <span
                      key={`dom-${dom}`}
                      className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-semibold text-slate-700 tabular-nums"
                    >
                      {dom}: <strong>{count}</strong>
                    </span>
                  ))}
                  {Object.entries(typeCounts).map(([qt, count]) => (
                    <span
                      key={`qt-${qt}`}
                      className="px-2 py-0.5 rounded-md bg-blue-50/70 border border-blue-200 text-[11px] font-medium text-blue-900 tabular-nums"
                    >
                      {QUESTION_TYPE_LABELS[qt as QuestionType]}: <strong>{count}</strong>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={totalQuestions === 0 || isOverLimit}
                onClick={() => handleBuildAndRun('saveAndLaunch')}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Lưu &amp; Làm bài ngay</span>
              </button>
              <button
                type="button"
                disabled={totalQuestions === 0 || isOverLimit}
                onClick={() => handleBuildAndRun('save')}
                className="px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 disabled:opacity-50 disabled:cursor-not-allowed text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5 text-blue-600" />
                <span>Lưu thành bộ đề mới</span>
              </button>
              <button
                type="button"
                disabled={totalQuestions === 0 || isOverLimit}
                onClick={() => handleBuildAndRun('preview')}
                className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 disabled:opacity-50 disabled:cursor-not-allowed text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-emerald-600" />
                <span>Làm thử ngay (không lưu kho)</span>
              </button>
              <button
                type="button"
                disabled={totalQuestions === 0 || isOverLimit}
                onClick={() => handleBuildAndRun('export')}
                className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 disabled:opacity-50 disabled:cursor-not-allowed text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-slate-600" />
                <span>Xuất .json</span>
              </button>
            </div>
          </section>

          {/* 2-Layer Continuous Assembly Board */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            {/* Layer Switcher & Expand Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveLayer('outer')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    activeLayer === 'outer'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Lớp ngoài: Khối mảnh ghép ({draft.blocks.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveLayer('inner')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    activeLayer === 'inner'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                  }`}
                >
                  <ListTree className="w-3.5 h-3.5" />
                  <span>
                    Lớp trong: Chi tiết từng câu ({draft.items.length})
                  </span>
                </button>
              </div>

              {activeLayer === 'outer' && draft.blocks.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => setAllBlocksExpanded(prev, true))
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium cursor-pointer"
                  >
                    Bung tất cả câu
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => setAllBlocksExpanded(prev, false))
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium cursor-pointer"
                  >
                    Thu gọn khối
                  </button>
                </div>
              )}
            </div>

            {/* Inner Priority Notice Banner */}
            {draft.hasCrossBlockOrder && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-2.5">
                <p className="text-xs text-amber-900">
                  <strong>Ưu tiên Lớp trong đang bật:</strong> Bạn đã xáo trộn
                  hoặc kéo chéo câu hỏi qua lại giữa các mảnh. Việc kéo đổi thứ tự
                  Khối ở Lớp ngoài vẫn giữ nguyên thứ tự câu chi tiết bạn đã chỉnh.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDraft((prev) => regroupItemsByBlocks(prev));
                    onNotify(
                      'Đã gom lại toàn bộ câu hỏi theo đúng thứ tự Khối ngoài.',
                      'info',
                    );
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shrink-0 cursor-pointer"
                >
                  Gom lại theo thứ tự Khối ngoài
                </button>
              </div>
            )}

            {/* Empty State */}
            {draft.blocks.length === 0 && draft.items.length === 0 && (
              <div className="p-10 text-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 space-y-2">
                <Puzzle className="w-8 h-8 text-indigo-400 mx-auto" />
                <p className="text-sm font-bold text-slate-800">
                  Bàn xếp hình Ma trận đang trống
                </p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Hãy bấm <strong>+ Ghép mảnh này</strong> ở cột bên trái để đưa
                  2 hay nhiều đề nhỏ vào bàn, sau đó kéo-thả sắp xếp Khối hoặc bung
                  ra chỉnh từng câu hỏi cụ thể.
                </p>
              </div>
            )}

            {/* OUTER LAYER: Block Puzzle Board (with optional inline expansion of questions) */}
            {activeLayer === 'outer' && draft.blocks.length > 0 && (
              <div className="space-y-3">
                {draft.blocks.map((block, bIdx) => {
                  const color =
                    SANDBOX_BLOCK_COLORS[
                      block.colorIndex % SANDBOX_BLOCK_COLORS.length
                    ];
                  const sourceDeck = decksById.get(block.sourceDeckId);
                  const maxForBlock = sourceDeck?.questions.length ?? 0;
                  const blockItems = draft.items.filter(
                    (it) => it.blockId === block.blockId,
                  );

                  return (
                    <div
                      key={block.blockId}
                      draggable
                      onDragStart={(e) => {
                        setDragBlockIdx(bIdx);
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragOver={(e) => {
                        if (dragBlockIdx !== null) e.preventDefault();
                      }}
                      onDrop={(e) => {
                        if (dragBlockIdx === null) return;
                        e.preventDefault();
                        const from = dragBlockIdx;
                        setDragBlockIdx(null);
                        if (from !== bIdx) {
                          setDraft((prev) => reorderBlocks(prev, from, bIdx));
                        }
                      }}
                      onDragEnd={() => setDragBlockIdx(null)}
                      className={`rounded-2xl border border-slate-200 border-l-4 ${color.leftAccent} bg-white shadow-2xs transition-shadow ${
                        dragBlockIdx === bIdx ? 'opacity-60 ring-2 ring-blue-400' : ''
                      }`}
                    >
                      {/* Block Header Row */}
                      <div className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span
                            className="mt-0.5 text-slate-400 cursor-grab active:cursor-grabbing shrink-0"
                            title="Kéo-thả để đổi thứ tự khối mảnh ghép"
                          >
                            <GripVertical className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${color.badgeBg} ${color.badgeText} ${color.badgeBorder} inline-flex items-center gap-1`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${color.dot}`}
                                />
                                <span>Mảnh #{bIdx + 1}</span>
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold tabular-nums">
                                {blockItemCountMap.get(block.blockId) ?? 0} câu trên bàn
                              </span>
                            </div>
                            <h4 className="text-sm font-bold text-slate-900 mt-1 truncate">
                              {block.sourceTitle}
                            </h4>
                          </div>
                        </div>

                        {/* Block Controls */}
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {sourceDeck && maxForBlock > 0 && (
                            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2 py-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft((prev) =>
                                    updateBlockSelection(
                                      prev,
                                      block.blockId,
                                      'all',
                                      maxForBlock,
                                      sourceDeck,
                                    ),
                                  )
                                }
                                className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                                  block.mode === 'all'
                                    ? 'bg-blue-600 text-white'
                                    : 'text-slate-600 hover:bg-slate-200/70'
                                }`}
                              >
                                Lấy hết ({maxForBlock})
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft((prev) =>
                                    updateBlockSelection(
                                      prev,
                                      block.blockId,
                                      'sample',
                                      Math.min(block.sampleCount || 5, maxForBlock),
                                      sourceDeck,
                                    ),
                                  )
                                }
                                className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                                  block.mode === 'sample'
                                    ? 'bg-blue-600 text-white'
                                    : 'text-slate-600 hover:bg-slate-200/70'
                                }`}
                              >
                                Rút K câu
                              </button>
                              {block.mode === 'sample' && (
                                <div className="w-24">
                                  <NumericInput
                                    min={1}
                                    max={maxForBlock}
                                    value={block.sampleCount}
                                    aria-label={`Số câu rút cho ${block.sourceTitle}`}
                                    onChange={(nextK) =>
                                      setDraft((prev) =>
                                        updateBlockSelection(
                                          prev,
                                          block.blockId,
                                          'sample',
                                          nextK,
                                          sourceDeck,
                                        ),
                                      )
                                    }
                                    className="!min-h-[30px] !py-1 !px-2 !text-xs"
                                  />
                                </div>
                              )}
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              setDraft((prev) =>
                                shuffleBlockQuestions(prev, block.blockId),
                              )
                            }
                            title="Xáo trộn câu bên trong khối này"
                            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                          >
                            <Shuffle className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setDraft((prev) =>
                                reorderBlocks(prev, bIdx, bIdx - 1),
                              )
                            }
                            disabled={bIdx === 0}
                            title="Đưa khối lên"
                            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((prev) =>
                                reorderBlocks(prev, bIdx, bIdx + 1),
                              )
                            }
                            disabled={bIdx === draft.blocks.length - 1}
                            title="Đưa khối xuống"
                            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setDraft((prev) =>
                                toggleBlockExpanded(prev, block.blockId),
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            {block.expanded ? (
                              <>
                                <ChevronDown className="w-3.5 h-3.5" />
                                <span>Thu gọn ({blockItems.length})</span>
                              </>
                            ) : (
                              <>
                                <ChevronRight className="w-3.5 h-3.5" />
                                <span>Bung câu ({blockItems.length})</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setDraft((prev) =>
                                removeDeckBlock(prev, block.blockId),
                              )
                            }
                            title="Gỡ khối mảnh ghép khỏi bàn"
                            className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Expanded Inline Inner Questions for this Block */}
                      {block.expanded && (
                        <div className="border-t border-slate-100 bg-slate-50/70 p-3 space-y-2">
                          {blockItems.length === 0 ? (
                            <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-2 text-xs text-slate-600">
                              <span>
                                Bạn đã xóa hết câu trong mảnh này.
                              </span>
                              {sourceDeck && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDraft((prev) =>
                                      updateBlockSelection(
                                        prev,
                                        block.blockId,
                                        'all',
                                        sourceDeck.questions.length,
                                        sourceDeck,
                                      ),
                                    )
                                  }
                                  className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-semibold cursor-pointer"
                                >
                                  Khôi phục câu gốc
                                </button>
                              )}
                            </div>
                          ) : (
                            blockItems.map((it, localIdx) => {
                              const globalNum =
                                (globalItemIndexMap.get(it.uid) ?? localIdx) + 1;
                              const isDup = duplicateUids.has(it.uid);

                              return (
                                <div
                                  key={it.uid}
                                  draggable
                                  onDragStart={(e) => {
                                    e.stopPropagation();
                                    setDragLocalRef({
                                      blockId: block.blockId,
                                      localIdx,
                                    });
                                    e.dataTransfer.effectAllowed = 'move';
                                  }}
                                  onDragOver={(e) => {
                                    if (
                                      dragLocalRef &&
                                      dragLocalRef.blockId === block.blockId
                                    ) {
                                      e.preventDefault();
                                      e.stopPropagation();
                                    }
                                  }}
                                  onDrop={(e) => {
                                    if (
                                      !dragLocalRef ||
                                      dragLocalRef.blockId !== block.blockId
                                    ) {
                                      return;
                                    }
                                    e.preventDefault();
                                    e.stopPropagation();
                                    const from = dragLocalRef.localIdx;
                                    setDragLocalRef(null);
                                    if (from !== localIdx) {
                                      setDraft((prev) =>
                                        reorderItemInBlock(
                                          prev,
                                          block.blockId,
                                          from,
                                          localIdx,
                                        ),
                                      );
                                    }
                                  }}
                                  onDragEnd={() => setDragLocalRef(null)}
                                  className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-start justify-between gap-2.5"
                                >
                                  <div className="flex items-start gap-2 min-w-0">
                                    <span className="mt-0.5 text-slate-400 cursor-grab shrink-0">
                                      <GripVertical className="w-3.5 h-3.5" />
                                    </span>
                                    <span className="px-2 py-0.5 rounded-md bg-slate-900 text-white font-mono text-[11px] font-bold shrink-0 tabular-nums">
                                      #{globalNum}
                                    </span>
                                    <div className="min-w-0">
                                      <div className="flex flex-wrap items-center gap-1 text-[10px] font-semibold text-slate-500">
                                        <span>{it.question.domainId}</span>
                                        <span>·</span>
                                        <span>{it.question.objectiveId}</span>
                                        <span>·</span>
                                        <span>
                                          {QUESTION_TYPE_LABELS[it.question.type]}
                                        </span>
                                        {isDup && (
                                          <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                                            Trùng nội dung
                                          </span>
                                        )}
                                      </div>
                                      <p className="text-xs text-slate-800 line-clamp-2 mt-0.5">
                                        {it.question.prompt}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      type="button"
                                      disabled={localIdx === 0}
                                      onClick={() =>
                                        setDraft((prev) =>
                                          reorderItemInBlock(
                                            prev,
                                            block.blockId,
                                            localIdx,
                                            localIdx - 1,
                                          ),
                                        )
                                      }
                                      className="p-1.5 rounded-md bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 cursor-pointer"
                                      title="Đưa lên trong khối"
                                    >
                                      <ArrowUp className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={localIdx === blockItems.length - 1}
                                      onClick={() =>
                                        setDraft((prev) =>
                                          reorderItemInBlock(
                                            prev,
                                            block.blockId,
                                            localIdx,
                                            localIdx + 1,
                                          ),
                                        )
                                      }
                                      className="p-1.5 rounded-md bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 cursor-pointer"
                                      title="Đưa xuống trong khối"
                                    >
                                      <ArrowDown className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setDraft((prev) => removeItem(prev, it.uid))
                                      }
                                      className="p-1.5 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                                      title="Xóa câu này khỏi Sandbox"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* INNER LAYER: Full Unified Flat Question Sequence (#1..#N, free cross-block drag) */}
            {activeLayer === 'inner' && draft.items.length > 0 && (
              <div className="space-y-2 max-h-[700px] overflow-y-auto pr-1">
                {draft.items.map((it: SandboxItem, idx: number) => {
                  const color =
                    SANDBOX_BLOCK_COLORS[
                      it.colorIndex % SANDBOX_BLOCK_COLORS.length
                    ];
                  const isDup = duplicateUids.has(it.uid);

                  return (
                    <div
                      key={it.uid}
                      draggable
                      onDragStart={(e) => {
                        setDragItemGlobalIdx(idx);
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragOver={(e) => {
                        if (dragItemGlobalIdx !== null) e.preventDefault();
                      }}
                      onDrop={(e) => {
                        if (dragItemGlobalIdx === null) return;
                        e.preventDefault();
                        const from = dragItemGlobalIdx;
                        setDragItemGlobalIdx(null);
                        if (from !== idx) {
                          setDraft((prev) => moveItemGlobally(prev, from, idx));
                        }
                      }}
                      onDragEnd={() => setDragItemGlobalIdx(null)}
                      className={`p-3 rounded-xl border border-slate-200 border-l-4 ${color.leftAccent} bg-white flex items-start justify-between gap-3 transition-shadow ${
                        dragItemGlobalIdx === idx
                          ? 'opacity-60 ring-2 ring-blue-400'
                          : ''
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span
                          className="mt-1 text-slate-400 cursor-grab active:cursor-grabbing shrink-0"
                          title="Kéo-thả tự do câu này tới bất kỳ vị trí nào"
                        >
                          <GripVertical className="w-4 h-4" />
                        </span>
                        <span className="mt-0.5 px-2 py-0.5 rounded-md bg-slate-900 text-white font-mono text-xs font-bold shrink-0 tabular-nums">
                          #{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${color.badgeBg} ${color.badgeText} ${color.badgeBorder} inline-flex items-center gap-1 max-w-[200px] truncate`}
                              title={it.sourceTitle}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${color.dot} shrink-0`}
                              />
                              <span className="truncate">{it.sourceTitle}</span>
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold">
                              {it.question.domainId} · {it.question.objectiveId}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-800 text-[10px] font-semibold">
                              {QUESTION_TYPE_LABELS[it.question.type]}
                            </span>
                            {isDup && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                                Trùng nội dung
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-900 mt-1 leading-relaxed line-clamp-2">
                            {it.question.prompt}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            setDraft((prev) => moveItemGlobally(prev, idx, idx - 1))
                          }
                          title="Đưa lên 1 bậc"
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === draft.items.length - 1}
                          onClick={() =>
                            setDraft((prev) => moveItemGlobally(prev, idx, idx + 1))
                          }
                          title="Đưa xuống 1 bậc"
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) => removeItem(prev, it.uid))
                          }
                          title="Xóa câu này khỏi bàn Sandbox"
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
