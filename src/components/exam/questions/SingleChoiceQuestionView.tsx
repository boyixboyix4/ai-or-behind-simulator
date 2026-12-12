import { CheckCircle2, XCircle } from 'lucide-react';
import type { QuestionAnswer, SingleChoiceQuestion } from '../../../types/exam';
import type { QuestionViewProps } from './types';

type SingleAnswer = Extract<QuestionAnswer, { type: 'single_choice' }>;

export function SingleChoiceQuestionView({
  question,
  answer,
  onChange,
  disabled = false,
  showFeedback = false,
  fontSize = 'normal',
  highContrast = false,
}: QuestionViewProps<SingleChoiceQuestion, SingleAnswer>) {
  const selectedId = answer.optionId;
  const textSize = fontSize === 'large' ? 'text-base' : 'text-sm';

  return (
    <div role="radiogroup" aria-label="Chọn một đáp án đúng" className="space-y-2.5">
      {question.options.map((opt, idx) => {
        const isSelected = selectedId === opt.id;
        const isCorrectOption = opt.id === question.correctOptionId;
        const distractorNote = question.explanation.distractorNotes?.[opt.id];
        const letter = String.fromCharCode(65 + idx);

        let containerClass = highContrast
          ? 'border-slate-700 bg-slate-900 text-slate-100 hover:border-blue-400'
          : 'border-slate-200 bg-white text-slate-900 hover:border-blue-400 hover:bg-blue-50/40';

        if (showFeedback) {
          if (isCorrectOption) {
            containerClass = highContrast
              ? 'border-emerald-500 bg-emerald-950/60 text-emerald-100'
              : 'border-emerald-500 bg-emerald-50 text-emerald-950';
          } else if (isSelected && !isCorrectOption) {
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
            role="radio"
            aria-checked={isSelected}
            disabled={disabled}
            onClick={() => onChange({ type: 'single_choice', optionId: opt.id })}
            className={`w-full text-left rounded-lg border p-3.5 transition-colors flex items-start gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${containerClass} ${
              disabled ? 'cursor-default opacity-95' : 'cursor-pointer'
            }`}
          >
            <span
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                showFeedback && isCorrectOption
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : showFeedback && isSelected && !isCorrectOption
                    ? 'border-rose-600 bg-rose-600 text-white'
                    : isSelected
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : highContrast
                        ? 'border-slate-500 text-slate-300'
                        : 'border-slate-300 text-slate-600'
              }`}
            >
              {letter}
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <div className={`leading-relaxed ${textSize}`}>{opt.text}</div>
                {showFeedback && isSelected && isCorrectOption && (
                  <span className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                    Bạn chọn · Đúng
                  </span>
                )}
                {showFeedback && !isSelected && isCorrectOption && (
                  <span className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                    Đáp án đúng
                  </span>
                )}
                {showFeedback && isSelected && !isCorrectOption && (
                  <span className="inline-flex items-center rounded-full border border-rose-300 bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-800">
                    Bạn chọn
                  </span>
                )}
              </div>
              {showFeedback && distractorNote && (isSelected || isCorrectOption) && (
                <p
                  className={`mt-1.5 text-xs ${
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
            {showFeedback && isCorrectOption && (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
            )}
            {showFeedback && isSelected && !isCorrectOption && (
              <XCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
            )}
          </button>
        );
      })}
    </div>
  );
}
