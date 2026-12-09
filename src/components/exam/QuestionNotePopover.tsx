import { StickyNote, X } from 'lucide-react';
import { useEffect, useState } from 'react';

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

  useEffect(() => {
    setDraft(initialNote);
  }, [initialNote, questionId, open]);

  if (!open) return null;

  const handleSave = () => {
    onSave(questionId, draft.trim());
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Ghi chú câu ${questionNumber}`}
    >
      <div
        className={`w-full max-w-md rounded-xl border shadow-xl overflow-hidden ${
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
            <StickyNote className="h-4 w-4 text-blue-600" />
            <span>Ghi chú cá nhân — Câu {questionNumber}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng ghi chú"
            className={`rounded p-1 cursor-pointer ${
              highContrast
                ? 'text-slate-300 hover:bg-slate-700'
                : 'text-slate-500 hover:bg-slate-200'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <textarea
            rows={5}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ghi lại từ khóa, bẫy đề thi hoặc công thức cần nhớ cho câu này..."
            className={`w-full rounded-lg border p-3 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              highContrast
                ? 'dark-control border-slate-600 bg-slate-950 text-slate-100 placeholder:text-slate-400'
                : 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400'
            }`}
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className={`rounded-md border px-3.5 py-1.5 text-sm font-medium cursor-pointer ${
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
              className="rounded-md bg-blue-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
            >
              Lưu ghi chú
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
