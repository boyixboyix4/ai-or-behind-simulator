import { Check, CheckCircle2, XCircle } from 'lucide-react';
import { useState } from 'react';
import type { MultipleChoiceQuestion, QuestionAnswer } from '../../../types/exam';
import type { QuestionViewProps } from './types';

type MultiAnswer = Extract<QuestionAnswer, { type: 'multiple_choice' }>;

export function MultipleChoiceQuestionView({
  question,
  answer,
  onChange,
  disabled = false,
  showFeedback = false,
  fontSize = 'normal',
  highContrast = false,
}: QuestionViewProps<MultipleChoiceQuestion, MultiAnswer>) {
  const [limitWarning, setLimitWarning] = useState(false);
  const selectedIds = answer.optionIds;
  const required = question.requiredCount;
  const textSize = fontSize === 'large' ? 'text-base' : 'text-sm';

  const toggleOption = (optionId: string) => {
    if (disabled) return;
    if (selectedIds.includes(optionId)) {
      setLimitWarning(false);
      onChange({
        type: 'multiple_choice',
        optionIds: selectedIds.filter((id) => id !== optionId),
      });
      return;
    }
    if (selectedIds.length >= required) {
      setLimitWarning(true);
      return;
    }
    setLimitWarning(false);
    onChange({
      type: 'multiple_choice',
      optionIds: [...selectedIds, optionId],
    });
  };

  const isCompleteCount = selectedIds.length === required;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold border ${
            isCompleteCount
              ? highContrast
                ? 'border-emerald-600 bg-emerald-950/60 text-emerald-300'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : highContrast
                ? 'border-amber-600 bg-amber-950/60 text-amber-300'
                : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}
        >
          Đã chọn {selectedIds.length} / {required}
        </span>
        {limitWarning && !disabled && (
          <span className="text-xs font-medium text-amber-600">
            Chỉ được chọn tối đa {required} đáp án. Hãy bỏ chọn 1 mục trước khi đổi.
          </span>
        )}
      </div>

      <div role="group" aria-label={`Chọn ${required} đáp án`} className="space-y-2.5">
        {question.options.map((opt) => {
          const isSelected = selectedIds.includes(opt.id);
          const isCorrectOption = question.correctOptionIds.includes(opt.id);
          const distractorNote = question.explanation.distractorNotes?.[opt.id];

          let containerClass = highContrast
            ? 'border-slate-700 bg-slate-900 text-slate-100 hover:border-blue-400'
            : 'border-slate-200 bg-white text-slate-900 hover:border-blue-400 hover:bg-blue-50/40';

          if (showFeedback) {
            if (isCorrectOption && isSelected) {
              containerClass = highContrast
                ? 'border-emerald-500 bg-emerald-950/60 text-emerald-100'
                : 'border-emerald-500 bg-emerald-50 text-emerald-950';
            } else if (isCorrectOption && !isSelected) {
              containerClass = highContrast
                ? 'border-amber-500 border-dashed bg-amber-950/40 text-amber-100'
                : 'border-amber-500 border-dashed bg-amber-50 text-amber-950';
            } else if (!isCorrectOption && isSelected) {
              containerClass = highContrast
                ? 'border-rose-500 bg-rose-950/60 text-rose-100'
                : 'border-rose-500 bg-rose-50 text-rose-950';
            }
          } else if (isSelected) {
            containerClass = highContrast
              ? 'border-blue-400 bg-blue-950/70 text-white ring-1 ring-blue-400'
              : 'border-blue-600 bg-blue-50/80 text-slate-900 ring-1 ring-blue-600';
          }

          return (
            <button
              key={opt.id}
              type="button"
              role="checkbox"
              aria-checked={isSelected}
              disabled={disabled}
              onClick={() => toggleOption(opt.id)}
              className={`w-full text-left rounded-lg border p-3.5 transition-colors flex items-start gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${containerClass} ${
                disabled ? 'cursor-default opacity-95' : 'cursor-pointer'
              }`}
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                  isSelected
                    ? showFeedback && !isCorrectOption
                      ? 'border-rose-600 bg-rose-600 text-white'
                      : showFeedback && isCorrectOption
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-blue-600 bg-blue-600 text-white'
                    : highContrast
                      ? 'border-slate-500 bg-slate-800'
                      : 'border-slate-300 bg-white'
                }`}
              >
                {isSelected && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <div className={`leading-relaxed ${textSize}`}>{opt.text}</div>
                  {showFeedback && isSelected && isCorrectOption && (
                    <span className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                      Bạn chọn · Đúng
                    </span>
                  )}
                  {showFeedback && isSelected && !isCorrectOption && (
                    <span className="inline-flex items-center rounded-full border border-rose-300 bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-800">
                      Bạn chọn · Sai
                    </span>
                  )}
                </div>
                {showFeedback && isCorrectOption && !isSelected && (
                  <span className="mt-1 inline-block text-xs font-semibold text-amber-700">
                    Đáp án đúng (bạn chưa chọn)
                  </span>
                )}
                {showFeedback && distractorNote && (isSelected || isCorrectOption) && (
                  <p
                    className={`mt-1 text-xs ${
                      isCorrectOption
                        ? highContrast
                          ? 'text-emerald-300'
                          : 'text-emerald-700'
                        : highContrast
                          ? 'text-rose-300'
                          : 'text-rose-700'
                    }`}
                  >
                    {distractorNote}
                  </p>
                )}
              </div>
              {showFeedback && isCorrectOption && isSelected && (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
              )}
              {showFeedback && !isCorrectOption && isSelected && (
                <XCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
