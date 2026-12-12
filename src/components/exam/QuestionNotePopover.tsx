import { BookMarked, Plus, StickyNote, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  appendTermToNote,
  parseVocabNoteText,
  removeTermFromNote,
} from '../../engine/vocab';

export interface QuestionNotePopoverProps {
  open: boolean;
  questionId: string;
  questionNumber: number;
  initialNote: string;
  highContrast?: boolean;
  onSave: (questionId: string, note: string) => void;
  onClose: () => void;
}

export function QuestionNotePopover({
  open,
  questionId,
  questionNumber,
  initialNote,
  highContrast = false,
  onSave,
  onClose,
}: QuestionNotePopoverProps) {
  const [draft, setDraft] = useState(initialNote);
  const [quickTerm, setQuickTerm] = useState('');
  const [quickMeaning, setQuickMeaning] = useState('');

  useEffect(() => {
    setDraft(initialNote);
    setQuickTerm('');
    setQuickMeaning('');
  }, [initialNote, questionId, open]);

  const parsedItems = useMemo(() => parseVocabNoteText(draft), [draft]);

  if (!open) return null;

  const handleQuickAdd = () => {
    if (!quickTerm.trim()) return;
    const res = appendTermToNote(draft, quickTerm, quickMeaning);
    setDraft(res.nextNote);
    setQuickTerm('');
    setQuickMeaning('');
  };

  const handleRemoveChip = (termId: string) => {
    setDraft((prev) => removeTermFromNote(prev, termId));
  };

  const handleSave = () => {
    let finalNote = draft;
    if (quickTerm.trim()) {
      finalNote = appendTermToNote(finalNote, quickTerm, quickMeaning).nextNote;
    }
    onSave(questionId, finalNote.trim());
    onClose();
  };

  const inputClass = highContrast
    ? 'dark-control border-slate-600 bg-slate-950 text-slate-100 placeholder:text-slate-400'
    : 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Sổ từ vựng câu ${questionNumber}`}
    >
      <div
        className={`w-full max-w-lg rounded-2xl border shadow-xl overflow-hidden ${
          highContrast
            ? 'border-slate-700 bg-slate-900 text-slate-100'
            : 'border-slate-200 bg-white text-slate-900'
        }`}
      >
        <div
          className={`flex items-center justify-between border-b px-4 py-3 ${
            highContrast
              ? 'border-slate-700 bg-slate-800 text-slate-100'
              : 'border-slate-200 bg-slate-50 text-slate-800'
          }`}
        >
          <div className="flex items-center gap-2 font-semibold text-sm">
            <BookMarked className="h-4 w-4 text-blue-600" />
            <span>Sổ từ vựng / Ghi chú — Câu {questionNumber}</span>
            {parsedItems.length > 0 && (
              <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-bold text-blue-800 tabular-nums">
                {parsedItems.length} từ
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng sổ từ vựng"
            className={`rounded p-1 cursor-pointer ${
              highContrast
                ? 'text-slate-300 hover:bg-slate-700'
                : 'text-slate-500 hover:bg-slate-200'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 space-y-3.5">
          {/* Quick single-word add row */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 block">
              Thêm nhanh từ mới (có thể bỏ trống nghĩa để điền sau khi nộp bài)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={quickTerm}
                onChange={(e) => setQuickTerm(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleQuickAdd();
                  }
                }}
                placeholder="Từ tiếng Anh (vd: hallucination)"
                className={`flex-1 rounded-lg border px-3 py-2 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputClass}`}
              />
              <input
                type="text"
                value={quickMeaning}
                onChange={(e) => setQuickMeaning(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleQuickAdd();
                  }
                }}
                placeholder="Nghĩa (tùy chọn)"
                className={`flex-1 rounded-lg border px-3 py-2 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputClass}`}
              />
              <button
                type="button"
                onClick={handleQuickAdd}
                disabled={!quickTerm.trim()}
                className="inline-flex items-center justify-center gap-1 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-45 px-3 py-2 text-xs font-semibold text-white cursor-pointer shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Thêm</span>
              </button>
            </div>
          </div>

          {/* Parsed vocabulary chips */}
          {parsedItems.length > 0 && (
            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pt-0.5">
              {parsedItems.map((item) => (
                <span
                  key={item.id}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
                    highContrast
                      ? 'border-blue-600 bg-blue-950/60 text-blue-200'
                      : 'border-blue-200 bg-blue-50 text-blue-900'
                  }`}
                >
                  <span className="font-semibold">{item.term}</span>
                  {item.meaning && (
                    <span
                      className={
                        highContrast ? 'text-slate-300' : 'text-slate-600'
                      }
                    >
                      · {item.meaning}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveChip(item.id)}
                    aria-label={`Xóa từ ${item.term}`}
                    className="rounded-full p-0.5 hover:bg-blue-200/70 text-blue-700 cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Multi-line textarea for rapid freeform entry */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 font-medium">
                <StickyNote className="h-3.5 w-3.5" />
                Danh sách thô (mỗi dòng 1 từ hoặc &ldquo;từ - nghĩa&rdquo;)
              </span>
              <span className="text-[11px]">
                Mẹo: Bôi đen từ trên đề để lưu 1 chạm
              </span>
            </div>
            <textarea
              rows={4}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Ví dụ:\nhallucination\nmitigate - giảm thiểu\nprompt injection: tiêm lệnh`}
              className={`w-full rounded-lg border p-3 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputClass}`}
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-xs text-slate-500">
              Tự động gom vào danh sách từ mới sau khi nộp bài.
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className={`rounded-lg border px-3.5 py-1.5 text-sm font-medium cursor-pointer ${
                  highContrast
                    ? 'border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                Lưu sổ từ
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
