import { CheckCircle2, GripVertical, Link2, X, XCircle } from 'lucide-react';
import { useState, type DragEvent } from 'react';
import type { MatchingQuestion, QuestionAnswer } from '../../../types/exam';
import type { QuestionViewProps } from './types';

type MatchingAnswer = Extract<QuestionAnswer, { type: 'matching' }>;

export function MatchingQuestionView({
  question,
  answer,
  onChange,
  disabled = false,
  showFeedback = false,
  fontSize = 'normal',
  highContrast = false,
}: QuestionViewProps<MatchingQuestion, MatchingAnswer>) {
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);
  const [dragSourceId, setDragSourceId] = useState<string | null>(null);

  const allowReuse = Boolean(question.allowReuse);
  const textSize = fontSize === 'large' ? 'text-base' : 'text-sm';
  const sourceMap = new Map(question.sources.map((s) => [s.id, s]));

  const usedSourceIds = new Set(
    Object.values(answer.pairs).filter((v): v is string => Boolean(v)),
  );
  const matchedCount = question.targets.filter((t) => Boolean(answer.pairs[t.id])).length;

  const assignSourceToTarget = (targetId: string, sourceId: string | null) => {
    if (disabled) return;
    const nextPairs: Record<string, string | null> = { ...answer.pairs };
    if (sourceId && !allowReuse) {
      // Remove sourceId from any other target when reuse is disallowed
      for (const key of Object.keys(nextPairs)) {
        if (nextPairs[key] === sourceId) {
          nextPairs[key] = null;
        }
      }
    }
    nextPairs[targetId] = sourceId;
    onChange({ type: 'matching', pairs: nextPairs });
    setSelectedSourceId(null);
  };

  const handleDropOnTarget = (e: DragEvent, targetId: string) => {
    e.preventDefault();
    if (disabled || !dragSourceId) return;
    assignSourceToTarget(targetId, dragSourceId);
    setDragSourceId(null);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-md px-2.5 py-1 font-semibold border ${
              matchedCount === question.targets.length
                ? highContrast
                  ? 'border-emerald-600 bg-emerald-950/60 text-emerald-300'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : highContrast
                  ? 'border-amber-600 bg-amber-950/60 text-amber-300'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
            }`}
          >
            Đã ghép {matchedCount} / {question.targets.length} mục
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium border ${
              allowReuse
                ? highContrast
                  ? 'border-blue-600 bg-blue-950/50 text-blue-300'
                  : 'border-blue-200 bg-blue-50 text-blue-700'
                : highContrast
                  ? 'border-slate-600 bg-slate-800 text-slate-300'
                  : 'border-slate-200 bg-slate-100 text-slate-700'
            }`}
          >
            <Link2 className="h-3.5 w-3.5" />
            {allowReuse ? 'Cho phép dùng lại (Reuse allowed)' : 'Mỗi mục dùng 1 lần (1-1)'}
          </span>
        </div>
        {!disabled && selectedSourceId && (
          <span className="font-medium text-blue-600">
            Đang chọn: &ldquo;{sourceMap.get(selectedSourceId)?.text}&rdquo; — nhấn vào ô đích để ghép
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Source Chips */}
        <div
          className={`lg:col-span-5 rounded-lg border p-3.5 space-y-2.5 ${
            highContrast ? 'border-slate-700 bg-slate-900/80' : 'border-slate-200 bg-slate-50'
          }`}
        >
          <div
            className={`text-xs font-semibold uppercase tracking-wider ${
              highContrast ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            Danh sách nguồn (Kéo hoặc bấm để chọn)
          </div>
          <div className="space-y-2">
            {question.sources.map((src) => {
              const isUsed = usedSourceIds.has(src.id);
              const isPicked = selectedSourceId === src.id;
              return (
                <button
                  key={src.id}
                  type="button"
                  disabled={disabled}
                  draggable={!disabled}
                  onDragStart={() => setDragSourceId(src.id)}
                  onDragEnd={() => setDragSourceId(null)}
                  onClick={() => setSelectedSourceId(isPicked ? null : src.id)}
                  className={`w-full text-left flex items-center gap-2 rounded-md border p-2.5 transition-colors ${
                    isPicked
                      ? 'border-blue-600 bg-blue-50 text-blue-950 ring-1 ring-blue-600'
                      : isUsed && !allowReuse
                        ? highContrast
                          ? 'border-slate-700 bg-slate-800/50 text-slate-400'
                          : 'border-slate-200 bg-slate-100 text-slate-500'
                        : highContrast
                          ? 'border-slate-700 bg-slate-800 text-slate-100 hover:border-blue-400'
                          : 'border-slate-200 bg-white text-slate-900 hover:border-blue-400 shadow-xs'
                  } ${disabled ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'}`}
                >
                  <GripVertical className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className={`flex-1 leading-snug ${textSize}`}>{src.text}</span>
                  {isUsed && !allowReuse && (
                    <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-slate-200 text-slate-600">
                      Đã ghép
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Target Slots */}
        <div className="lg:col-span-7 space-y-2.5">
          {question.targets.map((target) => {
            const assignedId = answer.pairs[target.id] ?? null;
            const assignedSource = assignedId ? sourceMap.get(assignedId) : undefined;
            const correctSource = sourceMap.get(target.correctSourceId);
            const isCorrect = showFeedback && assignedId === target.correctSourceId;

            let cardStyle = highContrast
              ? 'border-slate-700 bg-slate-900 text-slate-100'
              : 'border-slate-200 bg-white text-slate-900';
            if (showFeedback) {
              cardStyle = isCorrect
                ? highContrast
                  ? 'border-emerald-500 bg-emerald-950/50 text-emerald-100'
                  : 'border-emerald-500 bg-emerald-50/70 text-emerald-950'
                : highContrast
                  ? 'border-rose-500 bg-rose-950/50 text-rose-100'
                  : 'border-rose-500 bg-rose-50/70 text-rose-950';
            }

            return (
              <div
                key={target.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleDropOnTarget(e, target.id)}
                onClick={() => {
                  if (!disabled && selectedSourceId) {
                    assignSourceToTarget(target.id, selectedSourceId);
                  }
                }}
                className={`rounded-lg border p-3 transition-colors ${cardStyle} ${
                  !disabled && selectedSourceId ? 'ring-1 ring-blue-400 cursor-pointer' : ''
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 justify-between">
                  <div className={`font-medium leading-snug sm:w-1/2 ${textSize}`}>
                    {target.text}
                  </div>
                  <div className="sm:w-1/2 flex items-center gap-2">
                    <select
                      aria-label={`Chọn nguồn ghép với ${target.text}`}
                      disabled={disabled}
                      value={assignedId ?? ''}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) =>
                        assignSourceToTarget(target.id, e.target.value ? e.target.value : null)
                      }
                      className={`w-full rounded-md border px-2.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        highContrast
                          ? 'border-slate-600 bg-slate-800 text-slate-100'
                          : 'border-slate-300 bg-slate-50 text-slate-900'
                      }`}
                    >
                      <option value="">-- Kéo vào hoặc chọn --</option>
                      {question.sources.map((src) => (
                        <option key={src.id} value={src.id}>
                          {src.text}
                        </option>
                      ))}
                    </select>
                    {!disabled && assignedSource && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          assignSourceToTarget(target.id, null);
                        }}
                        aria-label={`Xóa ghép cho ${target.text}`}
                        className="rounded p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-800 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                    {showFeedback &&
                      (isCorrect ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      ) : (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                      ))}
                  </div>
                </div>
                {showFeedback && !isCorrect && (
                  <div className="mt-1.5 text-xs font-medium text-emerald-700">
                    Đáp án đúng: {correctSource?.text ?? target.correctSourceId}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
