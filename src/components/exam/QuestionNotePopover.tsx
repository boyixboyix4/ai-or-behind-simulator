import { StickyNote, X } from 'lucide-react';
import { useEffect, useState } from 'react';

export interface QuestionNotePopoverProps {
  open: boolean;
  questionId: string;
  questionNumber: number;
  initialNote: string;
  onSave: (questionId: string, note: string) => void;
  onClose: () => void;
}

export function QuestionNotePopover({
  open,
  questionId,
  questionNumber,
  initialNote,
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Ghi chú câu ${questionNumber}`}
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
          <div className="flex items-center gap-2 font-semibold text-slate-800 text-sm">
            <StickyNote className="h-4 w-4 text-blue-600" />
            <span>Ghi chú cá nhân — Câu {questionNumber}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng ghi chú"
            className="rounded p-1 text-slate-500 hover:bg-slate-200 cursor-pointer"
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
            className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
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
