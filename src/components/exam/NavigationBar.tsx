import {
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Flag,
  LayoutGrid,
  RotateCcw,
  StickyNote,
  SunMoon,
  Type,
  Wrench,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ExamMode } from '../../types/exam';

export interface NavigationBarProps {
  mode: ExamMode;
  currentIndex: number;
  totalQuestions: number;
  isFlagged: boolean;
  hasNote: boolean;
  noteWordCount?: number;
  isCheckedInTraining: boolean;
  fontSize: 'normal' | 'large';
  highContrast: boolean;
  onGoToSummary: () => void;
  onToggleFlag: () => void;
  onOpenNote: () => void;
  onOpenCalculator: () => void;
  onResetQuestion: () => void;
  onToggleFontSize: () => void;
  onToggleHighContrast: () => void;
  onCheckTrainingAnswer: () => void;
  onBack: () => void;
  onNext: () => void;
}

export function NavigationBar({
  mode,
  currentIndex,
  totalQuestions,
  isFlagged,
  hasNote,
  noteWordCount = 0,
  isCheckedInTraining,
  fontSize,
  highContrast,
  onGoToSummary,
  onToggleFlag,
  onOpenNote,
  onOpenCalculator,
  onResetQuestion,
  onToggleFontSize,
  onToggleHighContrast,
  onCheckTrainingAnswer,
  onBack,
  onNext,
}: NavigationBarProps) {
  const [toolsOpen, setToolsOpen] = useState(false);
  const toolsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!toolsOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (toolsRef.current && !toolsRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [toolsOpen]);

  const isFirst = currentIndex === 0;
  const isLast = currentIndex >= totalQuestions - 1;

  const baseBtn = highContrast
    ? 'border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700'
    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100';

  return (
    <footer
      className={`border-t px-3 sm:px-5 py-2.5 select-none ${
        highContrast ? 'border-slate-700 bg-slate-900' : 'border-slate-300 bg-[#F1F5F9]'
      }`}
    >
      <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2.5">
        {/* Left group: Summary, Mark for Review, Notes, Tools */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onGoToSummary}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${baseBtn}`}
          >
            <LayoutGrid className="h-4 w-4" />
            <span>Go to Summary</span>
          </button>

          <button
            type="button"
            onClick={onToggleFlag}
            aria-pressed={isFlagged}
            title="Đánh dấu xem lại (Alt+R)"
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              isFlagged
                ? 'border-amber-500 bg-amber-50 text-amber-800 hover:bg-amber-100'
                : baseBtn
            }`}
          >
            <Flag className={`h-4 w-4 ${isFlagged ? 'fill-amber-500 text-amber-600' : ''}`} />
            <span>{isFlagged ? 'Marked' : 'Mark for Review'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenNote}
            title="Sổ từ vựng & ghi chú câu này (Alt+N)"
            className={`relative inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              hasNote
                ? 'border-blue-500 bg-blue-50 text-blue-800 hover:bg-blue-100'
                : baseBtn
            }`}
          >
            <StickyNote className="h-4 w-4" />
            <span>{noteWordCount > 0 ? `Sổ từ (${noteWordCount})` : 'Sổ từ / Note'}</span>
            {hasNote && noteWordCount === 0 && (
              <span className="h-2 w-2 rounded-full bg-blue-600" aria-label="Có ghi chú" />
            )}
          </button>

          {/* Tools Dropdown */}
          <div className="relative" ref={toolsRef}>
            <button
              type="button"
              aria-expanded={toolsOpen}
              onClick={() => setToolsOpen((o) => !o)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${baseBtn}`}
            >
              <Wrench className="h-4 w-4" />
              <span>Tools</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            {toolsOpen && (
              <div
                className={`absolute bottom-full left-0 mb-2 w-64 rounded-lg border shadow-lg py-1.5 z-40 ${
                  highContrast
                    ? 'border-slate-600 bg-slate-800 text-slate-100'
                    : 'border-slate-200 bg-white text-slate-800'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onResetQuestion();
                    setToolsOpen(false);
                  }}
                  className={`w-full px-3.5 py-2 text-left text-sm flex items-center gap-2.5 cursor-pointer ${
                    highContrast ? 'hover:bg-slate-700' : 'hover:bg-slate-100'
                  }`}
                >
                  <RotateCcw className="h-4 w-4 text-rose-600" />
                  <span>Reset câu này</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenCalculator();
                    setToolsOpen(false);
                  }}
                  className={`w-full px-3.5 py-2 text-left text-sm flex items-center gap-2.5 cursor-pointer ${
                    highContrast ? 'hover:bg-slate-700' : 'hover:bg-slate-100'
                  }`}
                >
                  <Calculator className="h-4 w-4 text-blue-600" />
                  <span>Máy tính bỏ túi</span>
                </button>
                <div
                  className={`my-1 border-t ${
                    highContrast ? 'border-slate-700' : 'border-slate-200'
                  }`}
                />
                <button
                  type="button"
                  onClick={onToggleFontSize}
                  className={`w-full px-3.5 py-2 text-left text-sm flex items-center justify-between cursor-pointer ${
                    highContrast ? 'hover:bg-slate-700' : 'hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Type className="h-4 w-4" />
                    <span>Cỡ chữ</span>
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                    {fontSize === 'large' ? 'Lớn' : 'Chuẩn'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onToggleHighContrast}
                  className={`w-full px-3.5 py-2 text-left text-sm flex items-center justify-between cursor-pointer ${
                    highContrast ? 'hover:bg-slate-700' : 'hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <SunMoon className="h-4 w-4" />
                    <span>Tương phản cao (Tối)</span>
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-200 text-slate-800">
                    {highContrast ? 'Bật' : 'Tắt'}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right group: Training Check, Back, Next */}
        <div className="flex flex-wrap items-center gap-2 ml-auto">
          {mode === 'training' && (
            <button
              type="button"
              onClick={onCheckTrainingAnswer}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                isCheckedInTraining
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isCheckedInTraining ? 'Đã kiểm tra' : 'Kiểm tra đáp án'}</span>
            </button>
          )}

          <button
            type="button"
            disabled={isFirst}
            onClick={onBack}
            title="Câu trước (Alt+B)"
            className={`inline-flex items-center gap-1 rounded-md border px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors ${
              isFirst ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'
            } ${baseBtn}`}
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            title={isLast ? 'Đến trang Tổng kết' : 'Câu tiếp theo (Alt+N)'}
            className="inline-flex items-center gap-1 rounded-md bg-[#2563EB] hover:bg-[#1D4ED8] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer shadow-xs"
          >
            <span>{isLast ? 'Summary' : 'Next'}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}
