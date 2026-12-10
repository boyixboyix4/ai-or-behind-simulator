import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Play,
  Clock,
  FileEdit,
  Download,
  Trash2,
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  Sparkles,
  ChevronDown,
  ChevronRight,
  FolderOpen,
  Code2,
  Wand2,
  X,
  Bot,
  ExternalLink,
  Puzzle,
} from 'lucide-react';
import type {
  ExamAttemptResult,
  ExamDeck,
  ExamMode,
  ExamTrack,
  QuestionType,
  WrongBankEntry,
} from '../../types/exam';
import { MAX_QUESTIONS_PER_DECK, validateExamDeck } from '../../engine/validator';
import { NumericInput } from '../common/NumericInput';
import { SYLLABUS_TRACKS } from '../../data/syllabus';
import {
  JSON_SCHEMA_TEMPLATE_SNIPPET,
  buildGeminiCanvasPrompt,
} from '../../data/geminiPromptBuilder';
import {
  GEM_DESCRIPTION,
  GEM_INSTRUCTIONS_TEXT,
  GEM_KNOWLEDGE_FILES,
  GEM_NAME,
  GEM_QUICK_COMMANDS,
} from '../../data/gemSkill';
import {
  ALL_QUESTION_TYPES,
  QUESTION_TYPE_LABELS,
  TRACK_META,
  computeSyllabusCoverage,
  countQuestionTypes,
  downloadJsonFile,
  getLatestScoreForDeck,
  objectiveStatKey,
  slugifyFilename,
  type DecksSubTab,
} from './portalUtils';
import { MatrixSandboxView } from './MatrixSandboxView';

export interface PromptBuilderPreset {
  track: 'GEN_AI' | 'ITS_AI';
  domainIds: string[];
  objectiveIds: string[];
  nonce: number;
}

export interface DecksAndImportViewProps {
  decks: ExamDeck[];
  attempts: ExamAttemptResult[];
  wrongBank: WrongBankEntry[];
  activeSubTab: DecksSubTab;
  onChangeSubTab: (tab: DecksSubTab) => void;
  promptPreset: PromptBuilderPreset | null;
  onOpenPreExam: (deck: ExamDeck, mode: ExamMode) => void;
  onOpenInlineEditor: (deck: ExamDeck) => void;
  onDeleteDeck: (deckId: string) => void;
  onImportDeck: (deck: ExamDeck, launchImmediately: boolean) => void;
  onNotify: (message: string, tone?: 'success' | 'error' | 'info') => void;
}

export function DecksAndImportView({
  decks,
  attempts,
  wrongBank,
  activeSubTab,
  onChangeSubTab,
  promptPreset,
  onOpenPreExam,
  onOpenInlineEditor,
  onDeleteDeck,
  onImportDeck,
  onNotify,
}: DecksAndImportViewProps) {
  // Tab 1 state
  const [searchQuery, setSearchQuery] = useState('');
  const [trackFilter, setTrackFilter] = useState<'ALL' | ExamTrack>('ALL');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Tab 2 state
  const [importRaw, setImportRaw] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Tab 3 state
  const [promptTrack, setPromptTrack] = useState<'GEN_AI' | 'ITS_AI'>('GEN_AI');
  const [selectedDomains, setSelectedDomains] = useState<string[]>(['D1', 'D2']);
  const [selectedObjectives, setSelectedObjectives] = useState<string[]>([]);
  const [questionCount, setQuestionCount] = useState<number>(20);
  const [language, setLanguage] = useState<'vi' | 'en' | 'bilingual'>('vi');
  const [titleHint, setTitleHint] = useState<string>('');
  const [includeTypes, setIncludeTypes] = useState<QuestionType[]>([
    ...ALL_QUESTION_TYPES,
  ]);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [showSchemaSample, setShowSchemaSample] = useState(false);
  const [copiedGemInstructions, setCopiedGemInstructions] = useState(false);
  const [showGemDetails, setShowGemDetails] = useState(true);

  // Apply external preset from SyllabusCoverageView
  useEffect(() => {
    if (!promptPreset) return;
    setPromptTrack(promptPreset.track);
    setSelectedDomains(promptPreset.domainIds);
    setSelectedObjectives(promptPreset.objectiveIds);
    setQuestionCount(promptPreset.objectiveIds.length === 1 ? 10 : 20);
  }, [promptPreset]);

  // Tab 1 filtered decks
  const filteredDecks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return decks.filter((d) => {
      if (trackFilter !== 'ALL' && d.track !== trackFilter) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        (d.description ?? '').toLowerCase().includes(q)
      );
    });
  }, [decks, searchQuery, trackFilter]);

  // Tab 2 live validation (deferred so rapid typing/pasting never stutters)
  const deferredImportRaw = useDeferredValue(importRaw);
  const importValidation = useMemo(() => {
    if (!deferredImportRaw.trim()) return null;
    return validateExamDeck(deferredImportRaw);
  }, [deferredImportRaw]);

  const importPreviewStats = useMemo(() => {
    if (!importValidation?.valid || !importValidation.deck) return null;
    const qs = importValidation.deck.questions;
    const typeCounts = countQuestionTypes(qs);
    const domainIds = Array.from(new Set(qs.map((q) => q.domainId))).sort();
    return {
      total: qs.length,
      typeCounts,
      domainIds,
    };
  }, [importValidation]);

  // Tab 3 generated prompt
  const currentTrackDef = useMemo(
    () =>
      SYLLABUS_TRACKS.find((t) => t.track === promptTrack) ??
      SYLLABUS_TRACKS[0],
    [promptTrack],
  );

  const deferredTitleHint = useDeferredValue(titleHint);
  const generatedPrompt = useMemo(() => {
    return buildGeminiCanvasPrompt({
      track: promptTrack,
      domainIds: selectedDomains,
      objectiveIds: selectedObjectives,
      questionCount: Math.max(
        1,
        Math.min(MAX_QUESTIONS_PER_DECK, questionCount),
      ),
      language,
      titleHint: deferredTitleHint.trim() || undefined,
      includeTypes:
        includeTypes.length > 0 ? includeTypes : [...ALL_QUESTION_TYPES],
    });
  }, [
    promptTrack,
    selectedDomains,
    selectedObjectives,
    questionCount,
    language,
    deferredTitleHint,
    includeTypes,
  ]);

  const handleFileRead = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setImportRaw(content);
      onNotify(`Đã nạp tệp "${file.name}" vào khung kiểm định.`, 'info');
    };
    reader.onerror = () => {
      onNotify('Không thể đọc tệp JSON này.', 'error');
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleSaveImport = (launchImmediately: boolean) => {
    const res = validateExamDeck(importRaw);
    if (!res.valid || !res.deck) {
      onNotify('Vui lòng sửa các lỗi JSON trước khi lưu bộ đề.', 'error');
      return;
    }
    onImportDeck(res.deck, launchImmediately);
    setImportRaw('');
  };

  const handleSelectWeakObjectives = () => {
    const coverage = computeSyllabusCoverage(decks, attempts, wrongBank);
    const weakObjIds: string[] = [];
    const weakDomainSet = new Set<string>();

    for (const domain of currentTrackDef.domains) {
      for (const obj of domain.objectives) {
        const stat = coverage.byKey[objectiveStatKey(promptTrack, obj.id)];
        const isWeak =
          !stat ||
          stat.questionCount === 0 ||
          stat.activeWrongCount > 0 ||
          (stat.accuracyPercent !== null && stat.accuracyPercent < 70);
        if (isWeak) {
          weakObjIds.push(obj.id);
          weakDomainSet.add(domain.id);
        }
      }
    }

    if (weakObjIds.length === 0) {
      onNotify(
        'Tất cả mục tiêu trong Track này đều đã có câu hỏi và đạt ≥ 70%!',
        'info',
      );
      return;
    }

    setSelectedDomains(Array.from(weakDomainSet));
    setSelectedObjectives(weakObjIds);
    onNotify(
      `Đã chọn ${weakObjIds.length} mục tiêu còn yếu hoặc chưa có câu hỏi.`,
      'success',
    );
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopiedPrompt(true);
      onNotify('Đã sao chép Prompt để dán vào Gemini Web Canvas!', 'success');
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      onNotify(
        'Trình duyệt chặn clipboard tự động, hãy bôi đen và copy thủ công.',
        'error',
      );
    }
  };

  const handleCopyGemInstructions = async () => {
    try {
      await navigator.clipboard.writeText(GEM_INSTRUCTIONS_TEXT);
      setCopiedGemInstructions(true);
      onNotify(
        'Đã sao chép Gem Instructions! Dán vào ô "Hướng dẫn" khi tạo Gem trên Gemini Web.',
        'success',
      );
      setTimeout(() => setCopiedGemInstructions(false), 2200);
    } catch {
      onNotify(
        'Trình duyệt chặn clipboard tự động, vui lòng mở tệp 01-GEM-INSTRUCTIONS.md.',
        'error',
      );
    }
  };

  const toggleDomain = (domainId: string) => {
    setSelectedDomains((prev) =>
      prev.includes(domainId)
        ? prev.filter((id) => id !== domainId)
        : [...prev, domainId],
    );
  };

  const toggleObjective = (objId: string, parentDomainId: string) => {
    setSelectedObjectives((prev) => {
      const exists = prev.includes(objId);
      if (exists) {
        return prev.filter((id) => id !== objId);
      }
      if (!selectedDomains.includes(parentDomainId)) {
        setSelectedDomains((d) => [...d, parentDomainId]);
      }
      return [...prev, objId];
    });
  };

  const toggleQuestionType = (qt: QuestionType) => {
    setIncludeTypes((prev) => {
      if (prev.includes(qt)) {
        if (prev.length === 1) return prev; // Keep at least 1 type
        return prev.filter((t) => t !== qt);
      }
      return [...prev, qt];
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header + 3 Sub-tabs */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Bài tập &amp; thi · Quản lý Kho đề &amp; Gemini Canvas
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Mỗi bộ đề hỗ trợ tối đa {MAX_QUESTIONS_PER_DECK} câu hỏi với đầy
              đủ 7 dạng tương tác chuẩn Certiport.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => onChangeSubTab('library')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer inline-flex items-center gap-2 ${
              activeSubTab === 'library'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
            }`}
          >
            <FolderOpen className="w-4 h-4" />
            <span>Kho đề của tôi ({decks.length})</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeSubTab('import')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer inline-flex items-center gap-2 ${
              activeSubTab === 'import'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
            }`}
          >
            <UploadCloud className="w-4 h-4" />
            <span>Nạp đề từ Gemini / File</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeSubTab('sandbox')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer inline-flex items-center gap-2 ${
              activeSubTab === 'sandbox'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
            }`}
          >
            <Puzzle className="w-4 h-4" />
            <span>Ma trận ghép đề (Sandbox)</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeSubTab('prompt')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer inline-flex items-center gap-2 ${
              activeSubTab === 'prompt'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Tạo Prompt &amp; Công thức cho Gemini Web</span>
          </button>
        </div>
      </section>

      {/* TAB 1: KHO ĐỀ CỦA TÔI */}
      {activeSubTab === 'library' && (
        <div className="space-y-4">
          {/* Search + Filter */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm theo tên bộ đề hoặc mô tả..."
                aria-label="Tìm theo tên bộ đề hoặc mô tả"
                className="w-full min-h-[40px] pl-9 pr-9 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['ALL', 'GEN_AI', 'ITS_AI', 'CUSTOM'] as const).map((t) => {
                const active = trackFilter === t;
                const label =
                  t === 'ALL'
                    ? 'Tất cả'
                    : t === 'GEN_AI'
                      ? 'Gen AI'
                      : t === 'ITS_AI'
                        ? 'ITS-307'
                        : 'Custom';
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTrackFilter(t)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Deck Cards Grid */}
          {filteredDecks.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
              <p className="text-sm text-slate-600">
                Không tìm thấy bộ đề nào khớp với bộ lọc hiện tại.
              </p>
              <button
                type="button"
                onClick={() => onChangeSubTab('import')}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
              >
                Nạp đề mới từ Gemini Canvas
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredDecks.map((deck) => {
                const meta = TRACK_META[deck.track];
                const latestAttempt = getLatestScoreForDeck(deck.id, attempts);
                const isConfirmingDelete = confirmDeleteId === deck.id;
                const scoreVal = latestAttempt?.scaledScore ?? 0;
                const radius = 20;
                const circumference = 2 * Math.PI * radius;
                const strokeDashoffset = latestAttempt
                  ? circumference * (1 - Math.min(1, Math.max(0, scoreVal / 1000)))
                  : circumference;
                const ringStroke = !latestAttempt
                  ? '#CBD5E1'
                  : latestAttempt.passed
                    ? '#059669'
                    : '#E11D48';

                return (
                  <article
                    key={deck.id}
                    className={`bg-white border border-slate-200 border-l-4 ${meta.accentBorderClass} rounded-2xl p-4 sm:p-5 shadow-2xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4`}
                  >
                    {/* Left: Circular Score Ring + Deck Info */}
                    <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                      <div
                        className="relative w-13 h-13 shrink-0 flex items-center justify-center"
                        title={
                          latestAttempt
                            ? `Điểm gần nhất: ${latestAttempt.scaledScore}/1000`
                            : 'Chưa có lượt thi'
                        }
                      >
                        <svg
                          className="w-13 h-13 -rotate-90"
                          viewBox="0 0 48 48"
                        >
                          <circle
                            cx="24"
                            cy="24"
                            r={radius}
                            fill="none"
                            stroke="#E2E8F0"
                            strokeWidth="4"
                          />
                          <circle
                            cx="24"
                            cy="24"
                            r={radius}
                            fill="none"
                            stroke={ringStroke}
                            strokeWidth="4"
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            strokeDashoffset={strokeDashoffset}
                          />
                        </svg>
                        <span className="absolute text-[11px] font-bold text-slate-800 tabular-nums">
                          {latestAttempt ? latestAttempt.scaledScore : '—'}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${meta.badgeClass}`}
                          >
                            {meta.examCode}
                          </span>
                          {deck.isBuiltIn && (
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                              Đề mẫu hệ thống
                            </span>
                          )}
                          <span className="text-xs font-semibold text-slate-600 tabular-nums">
                            {deck.questions.length} / {MAX_QUESTIONS_PER_DECK}{' '}
                            câu
                          </span>
                          {latestAttempt && (
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                                latestAttempt.passed
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 border-rose-200'
                              }`}
                            >
                              {latestAttempt.passed ? 'Đạt chuẩn' : 'Chưa đạt'}
                            </span>
                          )}
                        </div>

                        <h3 className="text-base font-bold text-slate-900 mt-1.5 truncate">
                          {deck.title}
                        </h3>
                        {deck.description && (
                          <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">
                            {deck.description}
                          </p>
                        )}
                        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-500 tabular-nums">
                          <span>Thời lượng: {deck.durationMinutes} phút</span>
                          <span>·</span>
                          <span>Mốc đạt: {deck.passScore}/1000</span>
                          {latestAttempt && (
                            <>
                              <span>·</span>
                              <span>
                                Đúng {latestAttempt.correctCount}/
                                {latestAttempt.totalQuestions} (
                                {latestAttempt.accuracyPercent}%)
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                      <button
                        type="button"
                        onClick={() => onOpenPreExam(deck, 'training')}
                        className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Training Mode</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenPreExam(deck, 'testing')}
                        className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Clock className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Testing Mode</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenInlineEditor(deck)}
                        className="px-2.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                        title="Sửa JSON trực tiếp"
                      >
                        <FileEdit className="w-3.5 h-3.5 text-slate-500" />
                        <span>Sửa JSON</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadJsonFile(
                            `${slugifyFilename(deck.title)}.json`,
                            deck,
                          )
                        }
                        className="px-2.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                        title="Tải xuống tệp .json"
                      >
                        <Download className="w-3.5 h-3.5 text-slate-500" />
                        <span>Tải .json</span>
                      </button>

                      {!isConfirmingDelete ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(deck.id)}
                          className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 text-slate-500 hover:text-rose-600 cursor-pointer"
                          title="Xóa bộ đề"
                          aria-label={`Xóa ${deck.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteDeck(deck.id);
                              setConfirmDeleteId(null);
                            }}
                            className="text-[11px] font-bold text-rose-700 hover:underline cursor-pointer"
                          >
                            Xác nhận xóa
                          </button>
                          <span className="text-rose-300">|</span>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-[11px] font-medium text-slate-600 hover:underline cursor-pointer"
                          >
                            Hủy
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: NẠP ĐỀ TỪ GEMINI CANVAS / FILE */}
      {activeSubTab === 'import' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          {/* Left 2 cols: Dropzone + Monospace Paste Box */}
          <div className="xl:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) handleFileRead(file);
              }}
              className={`border-2 border-dashed rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 transition-colors ${
                isDragging
                  ? 'border-blue-500 bg-blue-50/70'
                  : 'border-slate-200 bg-slate-50/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    Kéo thả tệp <code>.json</code> hoặc dán trực tiếp từ Gemini
                    Canvas
                  </div>
                  <div className="text-xs text-slate-500">
                    Hỗ trợ cả JSON thuần lẫn khối mã{' '}
                    <code>```json ... ```</code> copy từ Gemini Web.
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 shrink-0 cursor-pointer"
              >
                Chọn tệp .json
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json,.txt"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    handleFileRead(f);
                    e.target.value = '';
                  }
                }}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="import-json-textarea"
                  className="text-xs font-semibold text-slate-700"
                >
                  Dán nội dung JSON / Markdown code block tại đây
                </label>
                {importRaw && (
                  <button
                    type="button"
                    onClick={() => setImportRaw('')}
                    className="text-xs text-slate-500 hover:text-rose-600 cursor-pointer"
                  >
                    Xóa trắng
                  </button>
                )}
              </div>
              <textarea
                id="import-json-textarea"
                value={importRaw}
                onChange={(e) => setImportRaw(e.target.value)}
                rows={16}
                spellCheck={false}
                placeholder={`Dán nguyên văn output từ Gemini Canvas vào đây, ví dụ:\n\`\`\`json\n{\n  "title": "Đề luyện Gen AI - Domain 1 & 2",\n  "track": "GEN_AI",\n  "language": "vi",\n  "durationMinutes": 50,\n  "passScore": 700,\n  "questions": [ ... ]\n}\n\`\`\``}
                className="w-full p-4 rounded-xl border border-slate-300 bg-white font-mono text-[13px] leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Right col: Live Validation & Action Buttons */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Kiểm định cấu trúc đề
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tự động kiểm tra tối đa 100 câu, đủ trường cho 7 dạng câu hỏi.
                </p>
              </div>

              {!importValidation && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
                  Hãy dán JSON từ Gemini Web hoặc chọn tệp <code>.json</code> ở
                  khung bên trái để xem báo cáo kiểm định ngay lập tức.
                </div>
              )}

              {importValidation &&
                importValidation.valid &&
                importValidation.deck &&
                importPreviewStats && (
                  <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-3">
                    <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                      <span>Hợp lệ! Sẵn sàng nạp vào kho</span>
                    </div>

                    <div className="text-xs text-emerald-950 space-y-1.5">
                      <div>
                        Tiêu đề:{' '}
                        <strong>{importValidation.deck.title}</strong>
                      </div>
                      <div className="tabular-nums">
                        Số câu:{' '}
                        <strong>
                          {importPreviewStats.total} / {MAX_QUESTIONS_PER_DECK}
                        </strong>{' '}
                        · Track: <strong>{importValidation.deck.track}</strong>
                      </div>
                      <div>
                        Các Domain:{' '}
                        <strong>
                          {importPreviewStats.domainIds.join(', ')}
                        </strong>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-emerald-200/70">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 mb-1.5">
                        Phân bố 7 dạng câu hỏi
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {Object.entries(importPreviewStats.typeCounts).map(
                          ([qType, count]) => (
                            <span
                              key={qType}
                              className="px-2 py-0.5 rounded-md bg-white border border-emerald-200 text-[11px] font-medium text-emerald-900 tabular-nums"
                            >
                              {QUESTION_TYPE_LABELS[qType as QuestionType]}:{' '}
                              <strong>{count}</strong>
                            </span>
                          ),
                        )}
                      </div>
                    </div>
                  </div>
                )}

              {importValidation && !importValidation.valid && (
                <div className="p-4 rounded-xl bg-rose-50/80 border border-rose-200 space-y-2.5">
                  <div className="flex items-center gap-2 text-rose-800 font-bold text-sm">
                    <AlertTriangle className="w-5 h-5 shrink-0" />
                    <span>
                      Tìm thấy {importValidation.errors.length} lỗi cần sửa
                    </span>
                  </div>
                  <ul className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                    {importValidation.errors.map((err, i) => (
                      <li
                        key={`${err.path}-${i}`}
                        className="p-2 rounded-lg bg-white border border-rose-200 text-xs text-rose-900"
                      >
                        <div className="font-mono text-[11px] font-bold text-rose-700">
                          {err.questionIndex !== undefined
                            ? `Câu #${err.questionIndex + 1}${
                                err.questionId ? ` (${err.questionId})` : ''
                              }`
                            : err.path}
                        </div>
                        <div className="mt-0.5">{err.message}</div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {importValidation && importValidation.warnings.length > 0 && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-1">
                  <div className="text-xs font-bold text-amber-800">
                    Cảnh báo nhẹ ({importValidation.warnings.length})
                  </div>
                  <ul className="list-disc pl-4 text-xs text-amber-900 space-y-0.5">
                    {importValidation.warnings.map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                disabled={!importValidation?.valid}
                onClick={() => handleSaveImport(false)}
                className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 disabled:opacity-50 disabled:cursor-not-allowed text-slate-800 text-sm font-semibold transition-colors cursor-pointer"
              >
                Lưu vào Kho đề
              </button>
              <button
                type="button"
                disabled={!importValidation?.valid}
                onClick={() => handleSaveImport(true)}
                className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Lưu &amp; Làm bài ngay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MA TRẬN GHÉP ĐỀ (SANDBOX 2 LỚP LIÊN THÔNG) */}
      {activeSubTab === 'sandbox' && (
        <MatrixSandboxView
          decks={decks}
          onSaveDeck={(deck) => onImportDeck(deck, false)}
          onSaveAndLaunch={(deck) => onImportDeck(deck, true)}
          onLaunchPreview={(deck) => onOpenPreExam(deck, 'training')}
          onNotify={onNotify}
        />
      )}

      {/* TAB 4: TẠO PROMPT & CÔNG THỨC CHO GEMINI WEB */}
      {activeSubTab === 'prompt' && (
        <div className="space-y-5">
          {/* Skill tạo đề riêng trên Gemini Web (Google Gem) */}
          <section className="bg-white border border-blue-200 rounded-2xl shadow-2xs overflow-hidden">
            <div className="p-5 bg-gradient-to-r from-blue-50/80 via-white to-indigo-50/60 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-slate-900">
                      Skill tạo đề riêng trên Gemini Web (Google Gem)
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold">
                      Cài 1 lần · Dùng mãi mãi
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 max-w-3xl">
                    {GEM_DESCRIPTION}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyGemInstructions}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedGemInstructions ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Đã copy Gem Instructions!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Gem Instructions</span>
                    </>
                  )}
                </button>

                <a
                  href="https://gemini.google.com/gems/create"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                  <span>Mở Gemini Gem Manager</span>
                </a>

                <button
                  type="button"
                  onClick={() => setShowGemDetails((v) => !v)}
                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  aria-expanded={showGemDetails}
                >
                  {showGemDetails ? (
                    <>
                      <ChevronDown className="w-3.5 h-3.5" />
                      <span>Thu gọn</span>
                    </>
                  ) : (
                    <>
                      <ChevronRight className="w-3.5 h-3.5" />
                      <span>Tệp Knowledge &amp; Lệnh tắt</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {showGemDetails && (
              <div className="p-5 border-t border-slate-100 grid grid-cols-1 xl:grid-cols-12 gap-5 bg-white">
                {/* Knowledge files download */}
                <div className="xl:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      1. Tải các tệp cấu hình Gem ({GEM_NAME})
                    </h3>
                    <span className="text-[11px] text-slate-500">
                      Tải 3 tệp Knowledge đính kèm vào mục Kiến thức trên Gemini Web
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {GEM_KNOWLEDGE_FILES.map((file) => (
                      <a
                        key={file.filename}
                        href={`${import.meta.env.BASE_URL}gemini-gem/${file.filename}`}
                        download={file.filename}
                        className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-blue-50/60 hover:border-blue-300 transition-colors flex items-start justify-between gap-2.5 group"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                                file.role === 'knowledge'
                                  ? 'bg-indigo-100 text-indigo-800'
                                  : file.role === 'instructions'
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {file.role === 'knowledge'
                                ? 'Knowledge'
                                : file.role === 'instructions'
                                  ? 'Instructions'
                                  : 'Hướng dẫn'}
                            </span>
                            <span className="text-xs font-mono font-bold text-slate-900 truncate">
                              {file.title}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 mt-1 line-clamp-2">
                            {file.description}
                          </p>
                        </div>
                        <Download className="w-4 h-4 text-slate-400 group-hover:text-blue-600 shrink-0 mt-0.5" />
                      </a>
                    ))}
                  </div>
                </div>

                {/* Quick commands cheat-sheet */}
                <div className="xl:col-span-5 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    2. Gõ lệnh tắt trong Gem (sinh mảnh ghép gọn)
                  </h3>
                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 divide-y divide-slate-200/70">
                    {GEM_QUICK_COMMANDS.map((item) => (
                      <div
                        key={item.cmd}
                        className="px-3.5 py-2 flex items-start gap-2.5 text-xs"
                      >
                        <code className="px-2 py-0.5 rounded-md bg-slate-900 text-slate-100 font-mono text-[11px] font-semibold shrink-0">
                          {item.cmd}
                        </code>
                        <span className="text-slate-700 leading-snug">
                          {item.desc}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          {/* Left 7 cols: Builder controls */}
          <div className="xl:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Cấu hình Prompt sinh đề cho Gemini Canvas
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Chọn Track, Domain/Objective và dạng câu hỏi — Prompt sẽ tự
                  nhúng đúng quy tắc Pearson/Certiport &amp; Schema JSON.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSelectWeakObjectives}
                className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>Chọn mục tiêu còn yếu</span>
              </button>
            </div>

            {/* Track + Count + Language */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Track thi
                </label>
                <select
                  value={promptTrack}
                  onChange={(e) => {
                    const nextTrack = e.target.value as 'GEN_AI' | 'ITS_AI';
                    setPromptTrack(nextTrack);
                    setSelectedDomains(['D1']);
                    setSelectedObjectives([]);
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="GEN_AI">Gen AI Foundations</option>
                  <option value="ITS_AI">ITS-307 AI</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="prompt-question-count"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Số câu hỏi (1–100)
                </label>
                <NumericInput
                  id="prompt-question-count"
                  min={1}
                  max={MAX_QUESTIONS_PER_DECK}
                  value={questionCount}
                  onChange={setQuestionCount}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ngôn ngữ đề
                </label>
                <select
                  value={language}
                  onChange={(e) =>
                    setLanguage(e.target.value as 'vi' | 'en' | 'bilingual')
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="vi">Tiếng Việt (kèm thuật ngữ Anh)</option>
                  <option value="bilingual">Song ngữ Việt – Anh</option>
                  <option value="en">English only</option>
                </select>
              </div>
            </div>

            {/* Optional Title Hint */}
            <div>
              <label
                htmlFor="prompt-title-hint"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Gợi ý tên bộ đề (tuỳ chọn)
              </label>
              <div className="relative">
                <input
                  id="prompt-title-hint"
                  type="text"
                  value={titleHint}
                  onChange={(e) => setTitleHint(e.target.value)}
                  placeholder="VD: Ôn tập Domain 4 ITS-307 & Confusion Matrix"
                  className="w-full min-h-[40px] pl-3 pr-9 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {titleHint && (
                  <button
                    type="button"
                    onClick={() => setTitleHint('')}
                    aria-label="Xóa gợi ý tên bộ đề"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Question Types */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-700">
                  Các dạng câu hỏi muốn Gemini sinh
                </span>
                <button
                  type="button"
                  onClick={() => setIncludeTypes([...ALL_QUESTION_TYPES])}
                  className="text-xs text-blue-600 hover:underline font-medium cursor-pointer"
                >
                  Chọn đủ 7 dạng
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {ALL_QUESTION_TYPES.map((qt) => {
                  const checked = includeTypes.includes(qt);
                  return (
                    <button
                      key={qt}
                      type="button"
                      onClick={() => toggleQuestionType(qt)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        checked
                          ? 'bg-blue-50 text-blue-700 border-blue-200 font-semibold'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {QUESTION_TYPE_LABELS[qt]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Domains & Specific Objectives */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-700">
                  Phạm vi Domain &amp; Objective ({selectedObjectives.length} mục
                  tiêu cụ thể)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDomains(currentTrackDef.domains.map((d) => d.id));
                    setSelectedObjectives([]);
                  }}
                  className="text-xs text-blue-600 hover:underline font-medium cursor-pointer"
                >
                  Chọn tất cả Domain
                </button>
              </div>

              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {currentTrackDef.domains.map((domain) => {
                  const dChecked = selectedDomains.includes(domain.id);
                  return (
                    <div
                      key={domain.id}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2"
                    >
                      <label className="flex items-center gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={dChecked}
                          onChange={() => toggleDomain(domain.id)}
                          className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                        />
                        <span className="text-xs font-bold text-slate-900">
                          Domain {domain.number}: {domain.titleVi}
                        </span>
                      </label>

                      <div className="pl-6 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {domain.objectives.map((obj) => {
                          const oChecked = selectedObjectives.includes(obj.id);
                          return (
                            <label
                              key={obj.id}
                              className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer hover:text-slate-900"
                            >
                              <input
                                type="checkbox"
                                checked={oChecked}
                                onChange={() =>
                                  toggleObjective(obj.id, domain.id)
                                }
                                className="w-3.5 h-3.5 mt-0.5 accent-blue-600 rounded cursor-pointer"
                              />
                              <span>
                                <strong className="tabular-nums">
                                  {obj.code}
                                </strong>{' '}
                                {obj.titleVi}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 5 cols: Prompt Preview + Collapsible JSON Schema */}
          <div className="xl:col-span-5 space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">
                  Prompt sẵn sàng cho Gemini Web
                </h3>
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedPrompt ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Đã copy!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Prompt để dán vào Gemini Web</span>
                    </>
                  )}
                </button>
              </div>

              <textarea
                readOnly
                value={generatedPrompt}
                rows={16}
                className="w-full p-3.5 rounded-xl border border-slate-300 bg-white font-mono text-xs leading-relaxed text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Prompt sinh đề cho Gemini Web"
              />

              <p className="text-xs text-slate-500">
                Mẹo: Dán Prompt này vào <strong>Gemini Web (Canvas)</strong>,
                chờ sinh xong khối JSON rồi bấm nút Copy và dán sang tab{' '}
                <button
                  type="button"
                  onClick={() => onChangeSubTab('import')}
                  className="text-blue-600 hover:underline font-semibold cursor-pointer"
                >
                  Nạp đề từ Gemini Canvas
                </button>
                .
              </p>
            </div>

            {/* Collapsible JSON Formula */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
              <button
                type="button"
                onClick={() => setShowSchemaSample((v) => !v)}
                className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <span className="text-xs font-bold text-slate-800 inline-flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-blue-600" />
                  <span>Xem công thức JSON mẫu (7 dạng câu hỏi)</span>
                </span>
                {showSchemaSample ? (
                  <ChevronDown className="w-4 h-4 text-slate-500" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-slate-500" />
                )}
              </button>

              {showSchemaSample && (
                <div className="px-5 pb-4 border-t border-slate-100">
                  <pre className="mt-3 p-3 rounded-xl bg-slate-900 text-slate-100 font-mono text-[11px] leading-relaxed overflow-x-auto max-h-80">
                    {JSON_SCHEMA_TEMPLATE_SNIPPET}
                  </pre>
                </div>
              )}
            </div>
          </div>
          </div>
        </div>
      )}
    </div>
  );
}
