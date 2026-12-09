import type { DropdownBlank, DropdownFillQuestion, QuestionAnswer } from '../../../types/exam';
import type { QuestionViewProps } from './types';

type DropdownAnswer = Extract<QuestionAnswer, { type: 'dropdown_fill' }>;

export function DropdownFillQuestionView({
  question,
  answer,
  onChange,
  disabled = false,
  showFeedback = false,
  fontSize = 'normal',
  highContrast = false,
}: QuestionViewProps<DropdownFillQuestion, DropdownAnswer>) {
  const blankMap = new Map(question.blanks.map((b) => [b.id, b]));
  const filledCount = question.blanks.filter((b) => Boolean(answer.values[b.id])).length;
  const textSize = fontSize === 'large' ? 'text-base leading-loose' : 'text-sm leading-loose';

  const setBlank = (blankId: string, val: string) => {
    if (disabled) return;
    onChange({
      type: 'dropdown_fill',
      values: {
        ...answer.values,
        [blankId]: val || null,
      },
    });
  };

  const parts = question.template.split(/(\{\{[^}]+\}\})/g);
  const renderedIds = new Set<string>();

  const renderSelect = (blank: DropdownBlank) => {
    const val = answer.values[blank.id] ?? '';
    const isCorrect = val === blank.correctOption;

    let selectClass = highContrast
      ? 'border-slate-500 bg-slate-800 text-slate-100'
      : 'border-blue-300 bg-blue-50/50 text-slate-900';

    if (showFeedback) {
      selectClass = isCorrect
        ? highContrast
          ? 'border-emerald-500 bg-emerald-950/60 text-emerald-200'
          : 'border-emerald-500 bg-emerald-50 text-emerald-900'
        : highContrast
          ? 'border-rose-500 bg-rose-950/60 text-rose-200'
          : 'border-rose-500 bg-rose-50 text-rose-900';
    }

    return (
      <span className="inline-flex flex-wrap items-center gap-1.5 mx-1 align-baseline">
        <select
          aria-label={blank.label || `Chỗ trống ${blank.id}`}
          disabled={disabled}
          value={val}
          onChange={(e) => setBlank(blank.id, e.target.value)}
          className={`rounded-md border px-2.5 py-1 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 ${selectClass}`}
        >
          <option value="">-- Chọn --</option>
          {blank.options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        {showFeedback && !isCorrect && (
          <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-xs font-semibold text-emerald-800">
            Đúng: {blank.correctOption}
          </span>
        )}
      </span>
    );
  };

  // Pre-collect renderedIds before JSX to detect any unreferenced blanks
  parts.forEach((p) => {
    const m = p.match(/^\{\{([^}]+)\}\}$/);
    if (m) renderedIds.add(m[1].trim());
  });
  const orphanBlanks = question.blanks.filter((b) => !renderedIds.has(b.id));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span
          className={`inline-flex items-center rounded-md px-2.5 py-1 font-semibold border ${
            filledCount === question.blanks.length
              ? highContrast
                ? 'border-emerald-600 bg-emerald-950/60 text-emerald-300'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : highContrast
                ? 'border-amber-600 bg-amber-950/60 text-amber-300'
                : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}
        >
          Đã điền {filledCount} / {question.blanks.length} chỗ trống
        </span>
      </div>

      <div
        className={`rounded-lg border p-4 whitespace-pre-line ${textSize} ${
          highContrast
            ? 'border-slate-700 bg-slate-900 text-slate-100'
            : 'border-slate-200 bg-white text-slate-900'
        }`}
      >
        {parts.map((part, idx) => {
          const match = part.match(/^\{\{([^}]+)\}\}$/);
          if (!match) {
            return <span key={idx}>{part}</span>;
          }
          const blankId = match[1].trim();
          const blank = blankMap.get(blankId);
          if (!blank) {
            return <span key={idx}>{part}</span>;
          }
          return <span key={`${blankId}-${idx}`}>{renderSelect(blank)}</span>;
        })}
      </div>

      {orphanBlanks.length > 0 && (
        <div className="space-y-2 pt-1">
          {orphanBlanks.map((blank) => (
            <div key={blank.id} className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-medium">{blank.label || blank.id}:</span>
              {renderSelect(blank)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
