import {
  BookMarked,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Layers,
  List,
  Plus,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  buildVocabExportText,
  buildVocabGeminiPrompt,
  getCambridgeDictionaryUrl,
  getGoogleTranslateUrl,
} from '../../engine/vocab';
import type { VocabEntry } from '../../types/exam';
import { shuffleArray } from './portalUtils';

export interface VocabBankViewProps {
  vocabBank: VocabEntry[];
  onAddVocab: (term: string, meaning: string, note?: string) => void;
  onUpdateVocab: (
    id: string,
    patch: Partial<Pick<VocabEntry, 'term' | 'meaning' | 'note' | 'mastered'>>,
  ) => void;
  onToggleMastered: (id: string, mastered: boolean) => void;
  onDeleteVocab: (id: string) => void;
  onBulkImportMeanings: (pastedText: string) => {
    updatedCount: number;
    createdCount: number;
  };
  onNotify: (msg: string, tone?: 'success' | 'error' | 'info') => void;
}

type VocabFilter = 'all' | 'learning' | 'mastered' | 'missing_meaning';
type ViewMode = 'list' | 'flashcard';

export function VocabBankView({
  vocabBank,
  onAddVocab,
  onUpdateVocab,
  onToggleMastered,
  onDeleteVocab,
  onBulkImportMeanings,
  onNotify,
}: VocabBankViewProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [filter, setFilter] = useState<VocabFilter>('all');
  const [deckFilter, setDeckFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  // Quick add state
  const [newTerm, setNewTerm] = useState('');
  const [newMeaning, setNewMeaning] = useState('');

  // Bulk paste panel state (for pasting Gemini translations)
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');

  // Inline meaning editing
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingMeaning, setEditingMeaning] = useState('');
  const [editingNote, setEditingNote] = useState('');

  // Flashcard state
  const [flashcardOnlyLearning, setFlashcardOnlyLearning] = useState(true);
  const [cardOrderIds, setCardOrderIds] = useState<string[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [cardMeaningDraft, setCardMeaningDraft] = useState('');

  const stats = useMemo(() => {
    const total = vocabBank.length;
    const mastered = vocabBank.filter((v) => v.mastered).length;
    const learning = total - mastered;
    const missingMeaning = vocabBank.filter((v) => !v.meaning.trim()).length;
    return { total, mastered, learning, missingMeaning };
  }, [vocabBank]);

  const deckOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const v of vocabBank) {
      for (const ctx of v.contexts) {
        if (!map.has(ctx.deckId)) {
          map.set(ctx.deckId, ctx.deckTitle);
        }
      }
    }
    return Array.from(map.entries()).map(([id, title]) => ({ id, title }));
  }, [vocabBank]);

  const filteredVocab = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vocabBank.filter((v) => {
      if (filter === 'learning' && v.mastered) return false;
      if (filter === 'mastered' && !v.mastered) return false;
      if (filter === 'missing_meaning' && v.meaning.trim().length > 0) return false;
      if (deckFilter !== 'all' && !v.contexts.some((c) => c.deckId === deckFilter)) {
        return false;
      }
      if (q) {
        const hay = `${v.term} ${v.meaning} ${v.note ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [vocabBank, filter, deckFilter, search]);

  // Flashcard deck pool
  const flashcardSource = useMemo(() => {
    if (flashcardOnlyLearning) {
      return vocabBank.filter((v) => !v.mastered);
    }
    return vocabBank;
  }, [vocabBank, flashcardOnlyLearning]);

  const flashcardDeck = useMemo(() => {
    const byId = new Map(flashcardSource.map((v) => [v.id, v]));
    if (cardOrderIds.length > 0) {
      const ordered = cardOrderIds
        .map((id) => byId.get(id))
        .filter((v): v is VocabEntry => Boolean(v));
      const inOrder = new Set(ordered.map((v) => v.id));
      for (const v of flashcardSource) {
        if (!inOrder.has(v.id)) ordered.push(v);
      }
      return ordered;
    }
    return flashcardSource;
  }, [flashcardSource, cardOrderIds]);

  const safeCardIndex = Math.min(cardIndex, Math.max(0, flashcardDeck.length - 1));
  const currentCard = flashcardDeck[safeCardIndex] ?? null;

  useEffect(() => {
    if (currentCard) {
      setCardMeaningDraft(currentCard.meaning);
    }
  }, [currentCard?.id, currentCard?.meaning]);

  // Keyboard shortcuts for Flashcard mode
  useEffect(() => {
    if (viewMode !== 'flashcard' || flashcardDeck.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setCardFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCardFlipped(false);
        setCardIndex((i) => (i + 1) % flashcardDeck.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCardFlipped(false);
        setCardIndex((i) => (i - 1 + flashcardDeck.length) % flashcardDeck.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, flashcardDeck.length]);

  const handleQuickAdd = () => {
    if (!newTerm.trim()) return;
    onAddVocab(newTerm, newMeaning);
    setNewTerm('');
    setNewMeaning('');
  };

  const handleStartEdit = (entry: VocabEntry) => {
    setEditingId(entry.id);
    setEditingMeaning(entry.meaning);
    setEditingNote(entry.note ?? '');
  };

  const handleCommitEdit = (id: string) => {
    onUpdateVocab(id, { meaning: editingMeaning.trim(), note: editingNote });
    setEditingId(null);
  };

  const handleCopyGeminiPrompt = async (onlyMissing: boolean) => {
    const target = onlyMissing
      ? filteredVocab.filter((v) => !v.meaning.trim())
      : filteredVocab;
    const pool = target.length > 0 ? target : filteredVocab;
    if (pool.length === 0) {
      onNotify('Chưa có từ vựng nào trong danh sách để tạo prompt.', 'info');
      return;
    }
    const prompt = buildVocabGeminiPrompt(pool);
    try {
      await navigator.clipboard.writeText(prompt);
      onNotify(
        `Đã copy Prompt Gemini dịch & giải thích ${pool.length} từ vựng!`,
        'success',
      );
    } catch {
      onNotify('Không thể copy tự động vào clipboard.', 'error');
    }
  };

  const handleCopyExport = async (format: 'tsv' | 'plain') => {
    if (filteredVocab.length === 0) {
      onNotify('Chưa có từ vựng nào để xuất.', 'info');
      return;
    }
    const text = buildVocabExportText(filteredVocab, format);
    try {
      await navigator.clipboard.writeText(text);
      onNotify(
        format === 'tsv'
          ? `Đã copy ${filteredVocab.length} từ dạng TSV (dán thẳng vào Quizlet / Anki)!`
          : `Đã copy danh sách ${filteredVocab.length} từ vựng!`,
        'success',
      );
    } catch {
      onNotify('Không thể copy tự động vào clipboard.', 'error');
    }
  };

  const handleApplyBulk = () => {
    if (!bulkText.trim()) return;
    const res = onBulkImportMeanings(bulkText);
    if (res.updatedCount === 0 && res.createdCount === 0) {
      onNotify(
        'Không nhận diện được cặp "từ - nghĩa" hợp lệ. Hãy viết mỗi dòng 1 mục dạng: hallucination - ảo giác AI',
        'info',
      );
      return;
    }
    setBulkText('');
    setBulkOpen(false);
    onNotify(
      `Đã cập nhật nghĩa cho ${res.updatedCount} từ và thêm mới ${res.createdCount} từ.`,
      'success',
    );
  };

  const handleShuffleCards = () => {
    const shuffled = shuffleArray(flashcardSource).map((v) => v.id);
    setCardOrderIds(shuffled);
    setCardIndex(0);
    setCardFlipped(false);
    onNotify('Đã xáo trộn bộ Flashcard!', 'info');
  };

  return (
    <div className="space-y-5">
      {/* Header & KPI Row */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-full">
              <BookMarked className="w-3.5 h-3.5" />
              <span>Sổ từ vựng tiếng Anh AI</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-2">
              Tổng hợp từ mới từ các bài thi
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Mọi từ bạn bôi đen hoặc ghi chú trong phòng thi sẽ tự động gom về đây kèm ngữ cảnh câu hỏi gốc để học Flashcard hoặc tra nghĩa nhanh.
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-4 h-4" />
              <span>Danh sách ({stats.total})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('flashcard');
                setCardFlipped(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'flashcard'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Học Flashcard</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-xs font-semibold text-slate-500 uppercase">Tổng từ vựng</div>
            <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">{stats.total}</div>
          </div>
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5">
            <div className="text-xs font-semibold text-indigo-700 uppercase">Chưa thuộc</div>
            <div className="mt-1 text-2xl font-bold text-indigo-900 tabular-nums">
              {stats.learning}
            </div>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
            <div className="text-xs font-semibold text-emerald-700 uppercase">Đã thuộc</div>
            <div className="mt-1 text-2xl font-bold text-emerald-900 tabular-nums">
              {stats.mastered}
            </div>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
            <div className="text-xs font-semibold text-amber-800 uppercase">Chưa điền nghĩa</div>
            <div className="mt-1 text-2xl font-bold text-amber-900 tabular-nums">
              {stats.missingMeaning}
            </div>
          </div>
        </div>
      </section>

      {viewMode === 'list' ? (
        <>
          {/* Quick Add + Action Bar */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
              <input
                type="text"
                value={newTerm}
                onChange={(e) => setNewTerm(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleQuickAdd();
                  }
                }}
                placeholder="Thêm từ tiếng Anh mới (vd: hallucination, grounding)..."
                className="lg:col-span-4 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                value={newMeaning}
                onChange={(e) => setNewMeaning(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleQuickAdd();
                  }
                }}
                placeholder="Nghĩa tiếng Việt (có thể bỏ trống điền sau)..."
                className="lg:col-span-6 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={handleQuickAdd}
                disabled={!newTerm.trim()}
                className="lg:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-45 px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Thêm từ</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyGeminiPrompt(stats.missingMeaning > 0)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 px-3 py-2 text-xs font-semibold text-blue-800 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {stats.missingMeaning > 0
                      ? `Copy Prompt Gemini dịch ${stats.missingMeaning} từ chưa có nghĩa`
                      : 'Copy Prompt Gemini giải thích danh sách'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setBulkOpen((o) => !o)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 px-3 py-2 text-xs font-semibold text-indigo-800 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Dán hàng loạt &ldquo;từ - nghĩa&rdquo;</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyExport('tsv')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" />
                  <span>Copy Quizlet / Anki (TSV)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyExport('plain')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>Copy văn bản</span>
                </button>
              </div>
            </div>

            {bulkOpen && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-3">
                <div className="text-xs font-semibold text-indigo-900">
                  Dán kết quả dịch từ Gemini (mỗi dòng dạng <code>từ tiếng Anh - nghĩa ngắn gọn</code>) để tự động điền nghĩa cho các từ đang trống hoặc thêm mới:
                </div>
                <textarea
                  rows={4}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={`hallucination - hiện tượng AI bịa thông tin sai lệch\ngrounding - neo câu trả lời vào nguồn dữ liệu thực tế\nmitigate - giảm thiểu rủi ro`}
                  className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setBulkOpen(false)}
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Đóng
                  </button>
                  <button
                    type="button"
                    onClick={handleApplyBulk}
                    disabled={!bulkText.trim()}
                    className="rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-45 px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    Cập nhật nghĩa hàng loạt
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Search & Filters */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm theo từ tiếng Anh hoặc nghĩa tiếng Việt..."
                  className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {deckOptions.length > 0 && (
                <select
                  aria-label="Lọc theo bộ đề nguồn"
                  value={deckFilter}
                  onChange={(e) => setDeckFilter(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 max-w-[260px]"
                >
                  <option value="all">Tất cả bài thi nguồn</option>
                  {deckOptions.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.title}
                    </option>
                  ))}
                </select>
              )}

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: 'Tất cả', count: stats.total },
                    { id: 'learning', label: 'Chưa thuộc', count: stats.learning },
                    { id: 'mastered', label: 'Đã thuộc', count: stats.mastered },
                    { id: 'missing_meaning', label: 'Chưa có nghĩa', count: stats.missingMeaning },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                      filter === tab.id
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {tab.label} ({tab.count})
                  </button>
                ))}
              </div>
            </div>

            {filteredVocab.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center space-y-2">
                <p className="text-sm font-semibold text-slate-700">
                  {vocabBank.length === 0
                    ? 'Sổ từ vựng của bạn đang trống.'
                    : 'Không có từ nào khớp bộ lọc hiện tại.'}
                </p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Trong lúc làm bài thi, bạn chỉ cần bôi đen từ tiếng Anh chưa biết trên đề rồi bấm &ldquo;Lưu từ mới&rdquo; hoặc mở nút &ldquo;Sổ từ / Note&rdquo;. Sau khi nộp bài, danh sách từ sẽ tự động tổng hợp vào đây.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredVocab.map((entry) => {
                  const isEditing = editingId === entry.id;
                  const latestCtx = entry.contexts[0];
                  return (
                    <div
                      key={entry.id}
                      className={`py-4 flex flex-col lg:flex-row lg:items-start justify-between gap-4 ${
                        entry.mastered ? 'opacity-80' : ''
                      }`}
                    >
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-bold text-slate-900">
                            {entry.term}
                          </span>
                          {entry.encounterCount > 1 && (
                            <span className="rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
                              Gặp {entry.encounterCount} lần
                            </span>
                          )}
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                              entry.mastered
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-indigo-200 bg-indigo-50 text-indigo-700'
                            }`}
                          >
                            {entry.mastered ? 'Đã thuộc' : 'Cần ôn'}
                          </span>
                          <a
                            href={getCambridgeDictionaryUrl(entry.term)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:text-blue-700"
                          >
                            <span>Cambridge</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                          <a
                            href={getGoogleTranslateUrl(entry.term)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-300 px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:text-emerald-700"
                          >
                            <span>Google Dịch</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>

                        {isEditing ? (
                          <div className="space-y-2 pt-1 max-w-2xl">
                            <input
                              type="text"
                              value={editingMeaning}
                              onChange={(e) => setEditingMeaning(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleCommitEdit(entry.id);
                                if (e.key === 'Escape') setEditingId(null);
                              }}
                              placeholder="Nhập nghĩa tiếng Việt..."
                              autoFocus
                              className="w-full rounded-lg border border-blue-400 bg-white px-3 py-1.5 text-sm leading-relaxed text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <input
                              type="text"
                              value={editingNote}
                              onChange={(e) => setEditingNote(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleCommitEdit(entry.id);
                                if (e.key === 'Escape') setEditingId(null);
                              }}
                              placeholder="Ví dụ / ghi chú nhớ nhanh (tùy chọn)..."
                              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs leading-relaxed text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleCommitEdit(entry.id)}
                                className="rounded-lg bg-blue-600 hover:bg-blue-700 px-3 py-1 text-xs font-semibold text-white cursor-pointer"
                              >
                                Lưu nghĩa
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                              >
                                Hủy
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            {entry.meaning ? (
                              <p
                                onClick={() => handleStartEdit(entry)}
                                title="Nhấn để sửa nghĩa"
                                className="text-sm font-medium text-slate-800 cursor-pointer hover:text-blue-700"
                              >
                                {entry.meaning}
                              </p>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleStartEdit(entry)}
                                className="text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-md px-2.5 py-1 cursor-pointer"
                              >
                                + Nhấn để điền nghĩa tiếng Việt
                              </button>
                            )}
                            {entry.note && (
                              <p className="text-xs text-slate-600 italic">
                                Ghi chú: {entry.note}
                              </p>
                            )}
                          </div>
                        )}

                        {latestCtx && (
                          <div className="text-xs text-slate-500 bg-slate-50 border border-slate-200/70 rounded-lg px-2.5 py-1.5">
                            <span className="font-semibold text-slate-700">
                              {latestCtx.deckTitle} · Câu {latestCtx.questionNumber}
                              {latestCtx.objectiveId ? ` (Obj ${latestCtx.objectiveId})` : ''}:
                            </span>{' '}
                            <span>&ldquo;{latestCtx.promptSnippet}&rdquo;</span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {!isEditing && (
                          <button
                            type="button"
                            onClick={() => handleStartEdit(entry)}
                            className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                          >
                            Sửa nghĩa
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onToggleMastered(entry.id, !entry.mastered)}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                            entry.mastered
                              ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{entry.mastered ? 'Ôn lại' : 'Đã thuộc'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteVocab(entry.id)}
                          aria-label={`Xóa từ ${entry.term}`}
                          className="rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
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
        </>
      ) : (
        /* FLASHCARD STUDY MODE */
        <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setFlashcardOnlyLearning(true);
                  setCardIndex(0);
                  setCardFlipped(false);
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  flashcardOnlyLearning
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                Chỉ từ chưa thuộc ({stats.learning})
              </button>
              <button
                type="button"
                onClick={() => {
                  setFlashcardOnlyLearning(false);
                  setCardIndex(0);
                  setCardFlipped(false);
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  !flashcardOnlyLearning
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                Tất cả từ ({stats.total})
              </button>
            </div>

            <div className="flex items-center gap-2">
              {flashcardDeck.length > 0 && (
                <span className="text-xs font-semibold text-slate-500 tabular-nums">
                  Thẻ {safeCardIndex + 1} / {flashcardDeck.length}
                </span>
              )}
              <button
                type="button"
                onClick={handleShuffleCards}
                disabled={flashcardDeck.length < 2}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Xáo trộn thẻ</span>
              </button>
            </div>
          </div>

          {!currentCard ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-800">
                {flashcardOnlyLearning && stats.total > 0
                  ? 'Tuyệt vời! Bạn đã thuộc hết tất cả từ vựng hiện tại.'
                  : 'Chưa có từ vựng nào để học Flashcard.'}
              </p>
              {flashcardOnlyLearning && stats.total > 0 && (
                <button
                  type="button"
                  onClick={() => setFlashcardOnlyLearning(false)}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                >
                  Ôn lại toàn bộ {stats.total} từ
                </button>
              )}
            </div>
          ) : (
            <div className="max-w-2xl mx-auto space-y-4">
              <div
                onClick={() => setCardFlipped((f) => !f)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') setCardFlipped((f) => !f);
                }}
                className={`min-h-[260px] rounded-2xl border-2 p-6 sm:p-8 flex flex-col justify-between transition-colors cursor-pointer select-none ${
                  cardFlipped
                    ? 'border-indigo-300 bg-indigo-50/40'
                    : 'border-slate-200 bg-white hover:border-blue-300'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold uppercase tracking-wider">
                    {cardFlipped ? 'Mặt sau · Nghĩa tiếng Việt' : 'Mặt trước · Từ tiếng Anh'}
                  </span>
                  <span className="text-[11px]">
                    Nhấn thẻ hoặc phím Space để lật
                  </span>
                </div>

                <div className="py-6 text-center space-y-3">
                  {!cardFlipped ? (
                    <>
                      <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 break-words">
                        {currentCard.term}
                      </div>
                      {currentCard.contexts[0] && (
                        <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
                          &ldquo;{currentCard.contexts[0].promptSnippet}&rdquo;
                        </p>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="text-sm font-bold text-indigo-700">
                        {currentCard.term}
                      </div>
                      {currentCard.meaning ? (
                        <div className="text-xl sm:text-2xl font-bold text-slate-900 leading-relaxed">
                          {currentCard.meaning}
                        </div>
                      ) : (
                        <div
                          className="max-w-md mx-auto space-y-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <p className="text-xs font-medium text-amber-800">
                            Từ này chưa có nghĩa. Điền nhanh ngay tại đây:
                          </p>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={cardMeaningDraft}
                              onChange={(e) => setCardMeaningDraft(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && cardMeaningDraft.trim()) {
                                  onUpdateVocab(currentCard.id, {
                                    meaning: cardMeaningDraft.trim(),
                                  });
                                }
                              }}
                              placeholder="Nhập nghĩa tiếng Việt..."
                              className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (cardMeaningDraft.trim()) {
                                  onUpdateVocab(currentCard.id, {
                                    meaning: cardMeaningDraft.trim(),
                                  });
                                }
                              }}
                              className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                            >
                              Lưu
                            </button>
                          </div>
                        </div>
                      )}
                      {currentCard.note && (
                        <p className="text-xs text-slate-600 italic">
                          {currentCard.note}
                        </p>
                      )}
                    </>
                  )}
                </div>

                <div
                  className="flex items-center justify-center gap-3 text-xs"
                  onClick={(e) => e.stopPropagation()}
                >
                  <a
                    href={getCambridgeDictionaryUrl(currentCard.term)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-blue-700 hover:underline font-medium"
                  >
                    <span>Tra Cambridge</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <span className="text-slate-300">·</span>
                  <a
                    href={getGoogleTranslateUrl(currentCard.term)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-emerald-700 hover:underline font-medium"
                  >
                    <span>Google Dịch</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setCardFlipped(false);
                    setCardIndex(
                      (safeCardIndex - 1 + flashcardDeck.length) % flashcardDeck.length,
                    );
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Thẻ trước (←)</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onToggleMastered(currentCard.id, !currentCard.mastered);
                      setCardFlipped(false);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
                      currentCard.mastered
                        ? 'border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    }`}
                  >
                    {currentCard.mastered ? (
                      <>
                        <RotateCcw className="w-4 h-4" />
                        <span>Đưa lại vào cần ôn</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Đánh dấu Đã thuộc ✓</span>
                      </>
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCardFlipped(false);
                    setCardIndex((safeCardIndex + 1) % flashcardDeck.length);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <span>Thẻ tiếp (→)</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
