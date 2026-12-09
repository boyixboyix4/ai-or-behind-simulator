import { ArrowDown, ArrowUp, CheckCircle2, GripVertical, Plus, X, XCircle } from 'lucide-react';
import { useState, type DragEvent } from 'react';
import type { QuestionAnswer, SequencingQuestion } from '../../../types/exam';
import type { QuestionViewProps } from './types';

type SequencingAnswer = Extract<QuestionAnswer, { type: 'sequencing' }>;

export function SequencingQuestionView({
  question,
  answer,
  onChange,
  disabled = false,
  showFeedback = false,
  fontSize = 'normal',
  highContrast = false,
}: QuestionViewProps<SequencingQuestion, SequencingAnswer>) {
  const [dragState, setDragState] = useState<{
    source: 'pool' | 'target';
    id: string;
    index?: number;
  } | null>(null);

  const orderedIds = answer.orderedIds;
  const targetCount = question.requiredCount ?? question.correctOrder.length;
  const textSize = fontSize === 'large' ? 'text-base' : 'text-sm';

  const itemMap = new Map(question.items.map((it) => [it.id, it]));
  const poolItems = question.items.filter((it) => !orderedIds.includes(it.id));

  const addItem = (id: string, atIndex?: number) => {
    if (disabled || orderedIds.includes(id) || orderedIds.length >= targetCount) return;
    const next = [...orderedIds];
    if (atIndex !== undefined && atIndex >= 0 && atIndex <= next.length) {
      next.splice(atIndex, 0, id);
    } else {
      next.push(id);
    }
    onChange({ type: 'sequencing', orderedIds: next });
  };

  const removeItem = (id: string) => {
    if (disabled) return;
    onChange({
      type: 'sequencing',
      orderedIds: orderedIds.filter((x) => x !== id),
    });
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    if (disabled) return;
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= orderedIds.length) return;
    const next = [...orderedIds];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    onChange({ type: 'sequencing', orderedIds: next });
  };

  const reorderItem = (fromIndex: number, toIndex: number) => {
    if (disabled || fromIndex === toIndex) return;
    const next = [...orderedIds];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    onChange({ type: 'sequencing', orderedIds: next });
  };

  const handleDropOnTarget = (e: DragEvent, dropIndex?: number) => {
    e.preventDefault();
    if (disabled || !dragState) return;
    if (dragState.source === 'pool') {
      addItem(dragState.id, dropIndex);
    } else if (dragState.source === 'target' && dragState.index !== undefined) {
      const targetIdx = dropIndex !== undefined ? dropIndex : orderedIds.length - 1;
      reorderItem(dragState.index, targetIdx);
    }
    setDragState(null);
  };

  const handleDropOnPool = (e: DragEvent) => {
    e.preventDefault();
    if (disabled || !dragState) return;
    if (dragState.source === 'target') {
      removeItem(dragState.id);
    }
    setDragState(null);
  };

  const isFull = orderedIds.length >= targetCount;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span
          className={`inline-flex items-center rounded-md px-2.5 py-1 font-semibold border ${
            orderedIds.length === targetCount
              ? highContrast
                ? 'border-emerald-600 bg-emerald-950/60 text-emerald-300'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : highContrast
                ? 'border-amber-600 bg-amber-950/60 text-amber-300'
                : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}
        >
          Đã xếp {orderedIds.length} / {targetCount} bước
          {targetCount < question.items.length ? ` (chọn ${targetCount} từ ${question.items.length} mục)` : ''}
        </span>
        {!disabled && (
          <span className={highContrast ? 'text-slate-400' : 'text-slate-500'}>
            Kéo thả hoặc nhấn Thêm / mũi tên lên xuống để sắp xếp
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left Pool */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDropOnPool}
          className={`rounded-lg border p-3.5 flex flex-col gap-2.5 min-h-[220px] ${
            highContrast ? 'border-slate-700 bg-slate-900/80' : 'border-slate-200 bg-slate-50'
          }`}
        >
          <div
            className={`text-xs font-semibold uppercase tracking-wider ${
              highContrast ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            Kho tùy chọn ({poolItems.length})
          </div>
          {poolItems.length === 0 ? (
            <div
              className={`flex-1 flex items-center justify-center rounded-md border border-dashed p-4 text-xs ${
                highContrast ? 'border-slate-700 text-slate-400' : 'border-slate-300 text-slate-500'
              }`}
            >
              Tất cả các mục đã được chuyển sang danh sách thứ tự.
            </div>
          ) : (
            <div className="space-y-2">
              {poolItems.map((item) => (
                <div
                  key={item.id}
                  draggable={!disabled && !isFull}
                  onDragStart={() => setDragState({ source: 'pool', id: item.id })}
                  onDragEnd={() => setDragState(null)}
                  className={`flex items-center gap-2 rounded-md border p-2.5 transition-colors ${
                    highContrast
                      ? 'border-slate-700 bg-slate-800 text-slate-100'
                      : 'border-slate-200 bg-white text-slate-800 shadow-xs'
                  } ${!disabled && !isFull ? 'cursor-grab active:cursor-grabbing' : ''}`}
                >
                  <GripVertical className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className={`flex-1 leading-snug ${textSize}`}>{item.text}</span>
                  {!disabled && (
                    <button
                      type="button"
                      disabled={isFull}
                      onClick={() => addItem(item.id)}
                      aria-label={`Thêm ${item.text}`}
                      className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold transition-colors ${
                        isFull
                          ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          : 'bg-blue-600 text-white hover:bg-blue-700 cursor-pointer'
                      }`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Thêm
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Ordered Target */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => handleDropOnTarget(e)}
          className={`rounded-lg border p-3.5 flex flex-col gap-2.5 min-h-[220px] ${
            highContrast ? 'border-slate-700 bg-slate-900' : 'border-blue-200 bg-blue-50/30'
          }`}
        >
          <div
            className={`text-xs font-semibold uppercase tracking-wider ${
              highContrast ? 'text-blue-300' : 'text-blue-800'
            }`}
          >
            Thứ tự câu trả lời (1 → {targetCount})
          </div>

          {orderedIds.length === 0 ? (
            <div
              className={`flex-1 flex items-center justify-center rounded-md border border-dashed p-6 text-center text-xs ${
                highContrast ? 'border-slate-700 text-slate-400' : 'border-blue-300 text-slate-500'
              }`}
            >
              Kéo thả hoặc bấm &ldquo;Thêm&rdquo; các bước theo đúng thứ tự vào đây.
            </div>
          ) : (
            <div className="space-y-2">
              {orderedIds.map((id, idx) => {
                const item = itemMap.get(id);
                const expectedId = question.correctOrder[idx];
                const isSlotCorrect = showFeedback && id === expectedId;
                const expectedText = expectedId ? itemMap.get(expectedId)?.text : undefined;

                let slotStyle = highContrast
                  ? 'border-slate-600 bg-slate-800 text-slate-100'
                  : 'border-blue-200 bg-white text-slate-900 shadow-xs';
                if (showFeedback) {
                  slotStyle = isSlotCorrect
                    ? highContrast
                      ? 'border-emerald-500 bg-emerald-950/60 text-emerald-100'
                      : 'border-emerald-500 bg-emerald-50 text-emerald-950'
                    : highContrast
                      ? 'border-rose-500 bg-rose-950/60 text-rose-100'
                      : 'border-rose-500 bg-rose-50 text-rose-950';
                }

                return (
                  <div
                    key={id}
                    draggable={!disabled}
                    onDragStart={() => setDragState({ source: 'target', id, index: idx })}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.stopPropagation();
                      handleDropOnTarget(e, idx);
                    }}
                    onDragEnd={() => setDragState(null)}
                    className={`rounded-md border p-2.5 transition-colors ${slotStyle} ${
                      disabled ? '' : 'cursor-grab active:cursor-grabbing'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          showFeedback
                            ? isSlotCorrect
                              ? 'bg-emerald-600 text-white'
                              : 'bg-rose-600 text-white'
                            : 'bg-blue-600 text-white'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className={`flex-1 leading-snug ${textSize}`}>{item?.text ?? id}</span>
                      {showFeedback ? (
                        isSlotCorrect ? (
                          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                        ) : (
                          <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                        )
                      ) : (
                        !disabled && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveItem(idx, -1)}
                              aria-label="Di chuyển lên"
                              className="rounded p-1 hover:bg-slate-200/70 disabled:opacity-30 cursor-pointer disabled:cursor-default"
                            >
                              <ArrowUp className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === orderedIds.length - 1}
                              onClick={() => moveItem(idx, 1)}
                              aria-label="Di chuyển xuống"
                              className="rounded p-1 hover:bg-slate-200/70 disabled:opacity-30 cursor-pointer disabled:cursor-default"
                            >
                              <ArrowDown className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeItem(id)}
                              aria-label="Xóa khỏi thứ tự"
                              className="rounded p-1 text-rose-600 hover:bg-rose-100 cursor-pointer"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        )
                      )}
                    </div>
                    {showFeedback && !isSlotCorrect && expectedText && (
                      <p className="mt-1.5 pl-8 text-xs font-medium text-emerald-700">
                        Đúng tại vị trí {idx + 1}: {expectedText}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {showFeedback && orderedIds.length < targetCount && (
            <div className="mt-2 rounded-md border border-amber-300 bg-amber-50 p-2.5 text-xs text-amber-900">
              <div className="font-semibold mb-1">Thứ tự đáp án chuẩn:</div>
              <ol className="list-decimal pl-4 space-y-0.5">
                {question.correctOrder.slice(0, targetCount).map((cid) => (
                  <li key={cid}>{itemMap.get(cid)?.text ?? cid}</li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
