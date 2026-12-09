import { Clock, LogOut } from 'lucide-react';
import type { ExamMode } from '../../types/exam';
import { formatMMSS } from './answerFormatters';

export interface InformationBarProps {
  deckTitle: string;
  mode: ExamMode;
  currentIndex: number;
  totalQuestions: number;
  completedCount: number;
  remainingSeconds: number;
  elapsedSeconds: number;
  view: 'exam' | 'summary';
  onRequestExit: () => void;
}

export function InformationBar({
  deckTitle,
  mode,
  currentIndex,
  totalQuestions,
  completedCount,
  remainingSeconds,
  elapsedSeconds,
  view,
  onRequestExit,
}: InformationBarProps) {
  const progressPct = totalQuestions > 0 ? Math.round((completedCount / totalQuestions) * 100) : 0;
  const isLowTime = mode === 'testing' && remainingSeconds <= 300;
  const isCriticalTime = mode === 'testing' && remainingSeconds <= 60;

  return (
    <header className="bg-[#0F2942] text-white border-b border-slate-700 px-3 sm:px-5 py-2.5 select-none">
      <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Exam Title & Question counter */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-600/90 text-white shrink-0">
                {mode === 'testing' ? 'Testing Mode' : 'Training Mode'}
              </span>
              <span className="text-sm font-semibold truncate text-slate-100 max-w-[200px] sm:max-w-[320px]">
                {deckTitle}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-2.5 text-xs text-slate-300">
              <span className="font-semibold text-white tabular-nums">
                {view === 'summary'
                  ? `Tổng kết (${totalQuestions} câu)`
                  : `Question ${currentIndex + 1} of ${totalQuestions}`}
              </span>
              <span className="text-slate-400">•</span>
              <span className="tabular-nums">
                Hoàn thành {completedCount}/{totalQuestions} ({progressPct}%)
              </span>
            </div>
          </div>
        </div>

        {/* Center: Progress Bar (desktop) */}
        <div className="hidden md:flex flex-col flex-1 max-w-xs px-2">
          <div className="h-2 w-full rounded-full bg-slate-700/80 overflow-hidden">
            <div
              className="h-full bg-blue-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Right: Timer & Exit */}
        <div className="flex items-center gap-2.5 sm:gap-4">
          <div
            className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-semibold tabular-nums border ${
              isCriticalTime
                ? 'border-rose-400 bg-rose-900/70 text-rose-100 animate-pulse'
                : isLowTime
                  ? 'border-amber-400 bg-amber-900/60 text-amber-100'
                  : 'border-slate-600 bg-slate-800/80 text-slate-100'
            }`}
          >
            <Clock className="h-4 w-4 shrink-0" />
            {mode === 'testing' ? (
              <span>Time Remaining {formatMMSS(remainingSeconds)}</span>
            ) : (
              <span>Training Mode · Elapsed {formatMMSS(elapsedSeconds)}</span>
            )}
          </div>

          <button
            type="button"
            onClick={onRequestExit}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-500 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-100 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Exit</span>
          </button>
        </div>
      </div>
    </header>
  );
}
