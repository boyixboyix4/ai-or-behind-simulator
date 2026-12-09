import { CheckCircle2, XCircle } from 'lucide-react';
import type { MatrixTFQuestion, QuestionAnswer } from '../../../types/exam';
import type { QuestionViewProps } from './types';

type MatrixAnswer = Extract<QuestionAnswer, { type: 'matrix_tf' }>;

export function MatrixTFQuestionView({
  question,
  answer,
  onChange,
  disabled = false,
  showFeedback = false,
  fontSize = 'normal',
  highContrast = false,
}: QuestionViewProps<MatrixTFQuestion, MatrixAnswer>) {
  const trueLabel = question.trueLabel || 'Đúng (Yes)';
  const falseLabel = question.falseLabel || 'Sai (No)';
  const textSize = fontSize === 'large' ? 'text-base' : 'text-sm';

  const answeredRows = question.statements.filter(
    (s) => answer.values[s.id] === true || answer.values[s.id] === false,
  ).length;

  const setRow = (statementId: string, val: boolean) => {
    if (disabled) return;
    onChange({
      type: 'matrix_tf',
      values: {
        ...answer.values,
        [statementId]: val,
      },
    });
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <span
          className={`inline-flex items-center rounded-md px-2.5 py-1 font-semibold border ${
            answeredRows === question.statements.length
              ? highContrast
                ? 'border-emerald-600 bg-emerald-950/60 text-emerald-300'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : highContrast
                ? 'border-amber-600 bg-amber-950/60 text-amber-300'
                : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}
        >
          Đã đánh giá {answeredRows} / {question.statements.length} mệnh đề
        </span>
      </div>

      <div
        className={`overflow-x-auto rounded-lg border ${
          highContrast ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white'
        }`}
      >
        <table className="w-full border-collapse text-left">
          <thead>
            <tr
              className={`border-b text-xs font-semibold uppercase tracking-wider ${
                highContrast
                  ? 'border-slate-700 bg-slate-800 text-slate-300'
                  : 'border-slate-200 bg-slate-50 text-slate-600'
              }`}
            >
              <th className="py-3 px-4">Phát biểu / Mệnh đề</th>
              <th className="py-3 px-3 text-center w-28">{trueLabel}</th>
              <th className="py-3 px-3 text-center w-28">{falseLabel}</th>
              {showFeedback && <th className="py-3 px-3 text-center w-20">Kết quả</th>}
            </tr>
          </thead>
          <tbody className={highContrast ? 'divide-y divide-slate-800' : 'divide-y divide-slate-200'}>
            {question.statements.map((stmt) => {
              const current = answer.values[stmt.id] ?? null;
              const isRowCorrect = current === stmt.correct;

              let rowClass = '';
              if (showFeedback) {
                rowClass = isRowCorrect
                  ? highContrast
                    ? 'bg-emerald-950/30'
                    : 'bg-emerald-50/60'
                  : highContrast
                    ? 'bg-rose-950/30'
                    : 'bg-rose-50/60';
              }

              return (
                <tr key={stmt.id} className={rowClass}>
                  <td className={`py-3.5 px-4 leading-relaxed ${textSize}`}>
                    <div>{stmt.text}</div>
                    {showFeedback && !isRowCorrect && (
                      <div className="mt-1 text-xs font-medium text-emerald-600">
                        Đáp án đúng: {stmt.correct ? trueLabel : falseLabel}
                      </div>
                    )}
                  </td>
                  {[true, false].map((choice) => {
                    const isChecked = current === choice;
                    const isExpected = showFeedback && stmt.correct === choice;
                    return (
                      <td key={String(choice)} className="py-3 px-3 text-center">
                        <button
                          type="button"
                          role="radio"
                          aria-checked={isChecked}
                          aria-label={`${stmt.text} — ${choice ? trueLabel : falseLabel}`}
                          disabled={disabled}
                          onClick={() => setRow(stmt.id, choice)}
                          className={`mx-auto flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                            isChecked
                              ? showFeedback
                                ? stmt.correct === choice
                                  ? 'border-emerald-600 bg-emerald-600'
                                  : 'border-rose-600 bg-rose-600'
                                : 'border-blue-600 bg-blue-600'
                              : isExpected
                                ? 'border-emerald-500 border-dashed bg-emerald-50'
                                : highContrast
                                  ? 'border-slate-500 bg-slate-800 hover:border-blue-400'
                                  : 'border-slate-300 bg-white hover:border-blue-500'
                          } ${disabled ? 'cursor-default' : 'cursor-pointer'}`}
                        >
                          {isChecked && <span className="h-2.5 w-2.5 rounded-full bg-white" />}
                        </button>
                      </td>
                    );
                  })}
                  {showFeedback && (
                    <td className="py-3 px-3 text-center">
                      {isRowCorrect ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600 mx-auto" />
                      ) : (
                        <XCircle className="h-5 w-5 text-rose-600 mx-auto" />
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
