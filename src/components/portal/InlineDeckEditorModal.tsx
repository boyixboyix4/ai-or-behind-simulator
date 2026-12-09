import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import {
  X,
  Save,
  AlertTriangle,
  CheckCircle2,
  Wand2,
  FileCode2,
} from 'lucide-react';
import type { ExamDeck } from '../../types/exam';
import { validateExamDeck } from '../../engine/validator';

export interface InlineDeckEditorModalProps {
  isOpen: boolean;
  deck: ExamDeck | null;
  onClose: () => void;
  onSaveDeck: (updatedDeck: ExamDeck) => void;
}

export function InlineDeckEditorModal({
  isOpen,
  deck,
  onClose,
  onSaveDeck,
}: InlineDeckEditorModalProps) {
  const [rawText, setRawText] = useState<string>('');

  useEffect(() => {
    if (!deck) return;
    setRawText(JSON.stringify(deck, null, 2));
  }, [deck]);

  const deferredRawText = useDeferredValue(rawText);
  const validation = useMemo(() => {
    if (!deferredRawText.trim()) return null;
    return validateExamDeck(deferredRawText);
  }, [deferredRawText]);

  if (!isOpen || !deck) return null;

  const handleFormat = () => {
    try {
      const parsed = JSON.parse(rawText);
      setRawText(JSON.stringify(parsed, null, 2));
    } catch {
      // Keep rawText as-is if JSON is currently malformed
    }
  };

  const handleSave = () => {
    const res = validateExamDeck(rawText);
    if (!res.valid || !res.deck) return;
    // Preserve original deck identity and timestamps cleanly
    const updated: ExamDeck = {
      ...res.deck,
      id: deck.id,
      createdAt: deck.createdAt,
      updatedAt: new Date().toISOString(),
      isBuiltIn: deck.isBuiltIn,
    };
    onSaveDeck(updated);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inline-editor-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 bg-slate-50/70">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <FileCode2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="inline-editor-title"
                className="text-base font-bold text-slate-900 truncate"
              >
                Sửa JSON bộ đề: {deck.title}
              </h2>
              <p className="text-xs text-slate-500">
                Kiểm tra cấu trúc trực tiếp bằng validator (tối đa 100 câu / đề)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleFormat}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5 text-slate-500" />
              <span>Format JSON</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
              aria-label="Đóng"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Split Body */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          {/* Code Editor */}
          <div className="lg:col-span-2 flex flex-col min-h-[340px]">
            <textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              spellCheck={false}
              className="w-full h-full flex-1 p-4 font-mono text-[13px] leading-relaxed text-slate-900 bg-white focus:outline-none resize-none"
              aria-label="Nội dung JSON bộ đề"
            />
          </div>

          {/* Live Validation Panel */}
          <div className="p-4 overflow-y-auto space-y-4 bg-white">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Trạng thái kiểm định
            </div>

            {!validation ? (
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-500">
                Chưa có nội dung JSON.
              </div>
            ) : validation.valid && validation.deck ? (
              <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/70 space-y-2">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>JSON hợp lệ · Sẵn sàng lưu</span>
                </div>
                <div className="text-xs text-emerald-900 space-y-1 tabular-nums">
                  <div>
                    Tên đề: <strong>{validation.deck.title}</strong>
                  </div>
                  <div>
                    Số câu hỏi:{' '}
                    <strong>{validation.deck.questions.length} / 100</strong>
                  </div>
                  <div>
                    Track: <strong>{validation.deck.track}</strong> · Thời
                    lượng: <strong>{validation.deck.durationMinutes} phút</strong>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/70 space-y-2.5">
                <div className="flex items-center gap-2 text-rose-800 font-bold text-sm">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Phát hiện {validation.errors.length} lỗi</span>
                </div>
                <ul className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                  {validation.errors.map((err, idx) => (
                    <li
                      key={`${err.path}-${idx}`}
                      className="text-xs text-rose-900 bg-white/80 border border-rose-200 rounded-lg p-2"
                    >
                      <div className="font-mono text-[11px] font-semibold text-rose-700">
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

            {validation && validation.warnings.length > 0 && (
              <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/70 space-y-1.5">
                <div className="text-xs font-bold text-amber-800">
                  Cảnh báo ({validation.warnings.length})
                </div>
                <ul className="list-disc pl-4 text-xs text-amber-900 space-y-1">
                  {validation.warnings.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="button"
            disabled={!validation?.valid}
            onClick={handleSave}
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors cursor-pointer inline-flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Lưu thay đổi</span>
          </button>
        </div>
      </div>
    </div>
  );
}
