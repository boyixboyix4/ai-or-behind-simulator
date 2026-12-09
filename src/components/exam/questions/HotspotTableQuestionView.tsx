import { CheckCircle2, XCircle } from 'lucide-react';
import { useState } from 'react';
import type { HotspotCell, HotspotTableQuestion, QuestionAnswer } from '../../../types/exam';
import type { QuestionViewProps } from './types';

type HotspotAnswer = Extract<QuestionAnswer, { type: 'hotspot_table' }>;

export function HotspotTableQuestionView({
  question,
  answer,
  onChange,
  disabled = false,
  showFeedback = false,
  fontSize = 'normal',
  highContrast = false,
}: QuestionViewProps<HotspotTableQuestion, HotspotAnswer>) {
  const [limitWarning, setLimitWarning] = useState(false);
  const selectedIds = answer.cellIds;
  const required = question.requiredSelections;
  const textSize = fontSize === 'large' ? 'text-base' : 'text-sm';

  const isCellSelectable = (cell: HotspotCell) => {
    if (cell.selectable === true) return true;
    if (cell.selectable === false) return false;
    return cell.tone !== 'header';
  };

  const toggleCell = (cell: HotspotCell) => {
    if (disabled || !isCellSelectable(cell)) return;
    if (selectedIds.includes(cell.id)) {
      setLimitWarning(false);
      onChange({
        type: 'hotspot_table',
        cellIds: selectedIds.filter((id) => id !== cell.id),
      });
      return;
    }
    if (required === 1) {
      setLimitWarning(false);
      onChange({ type: 'hotspot_table', cellIds: [cell.id] });
      return;
    }
    if (required !== undefined && selectedIds.length >= required) {
      setLimitWarning(true);
      return;
    }
    setLimitWarning(false);
    onChange({
      type: 'hotspot_table',
      cellIds: [...selectedIds, cell.id],
    });
  };

  const hasRowLabels = question.grid.rows.some((r) => Boolean(r.rowLabel));
  const maxCells = Math.max(0, ...question.grid.rows.map((r) => r.cells.length));
  const headersIncludeRowLabelCol =
    hasRowLabels &&
    Boolean(question.grid.headers) &&
    question.grid.headers!.length >= maxCells + 1;
  const isComplete =
    required !== undefined ? selectedIds.length === required : selectedIds.length > 0;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span
          className={`inline-flex items-center rounded-md px-2.5 py-1 font-semibold border ${
            isComplete
              ? highContrast
                ? 'border-emerald-600 bg-emerald-950/60 text-emerald-300'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : highContrast
                ? 'border-amber-600 bg-amber-950/60 text-amber-300'
                : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}
        >
          {required !== undefined
            ? `Đã chọn ${selectedIds.length} / ${required} ô`
            : `Đã chọn ${selectedIds.length} ô`}
        </span>
        {limitWarning && required !== undefined && !disabled && (
          <span className="font-medium text-amber-600">
            Chỉ được chọn tối đa {required} ô. Nhấn lại ô đã chọn để bỏ chọn.
          </span>
        )}
      </div>

      <div
        className={`overflow-x-auto rounded-lg border ${
          highContrast ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white'
        }`}
      >
        {question.grid.title && (
          <div
            className={`border-b px-4 py-2.5 text-sm font-semibold ${
              highContrast
                ? 'border-slate-700 bg-slate-800 text-slate-100'
                : 'border-slate-200 bg-slate-50 text-slate-800'
            }`}
          >
            {question.grid.title}
          </div>
        )}
        <table className="w-full border-collapse text-center">
          {question.grid.headers && question.grid.headers.length > 0 && (
            <thead>
              <tr
                className={`border-b text-xs font-semibold ${
                  highContrast
                    ? 'border-slate-700 bg-slate-800 text-slate-200'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                {hasRowLabels && !headersIncludeRowLabelCol && (
                  <th className="py-2.5 px-3 text-left" />
                )}
                {question.grid.headers.map((h, i) => (
                  <th
                    key={i}
                    className={`py-2.5 px-3 ${
                      headersIncludeRowLabelCol && i === 0
                        ? 'text-left'
                        : 'border-l border-slate-200/70'
                    }`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody className={highContrast ? 'divide-y divide-slate-800' : 'divide-y divide-slate-200'}>
            {question.grid.rows.map((row, rIdx) => (
              <tr key={rIdx}>
                {hasRowLabels && (
                  <th
                    scope="row"
                    className={`py-3 px-3 text-left text-xs font-semibold border-r ${
                      highContrast
                        ? 'border-slate-700 bg-slate-800/70 text-slate-200'
                        : 'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    {row.rowLabel}
                  </th>
                )}
                {row.cells.map((cell) => {
                  const selectable = isCellSelectable(cell);
                  const isSelected = selectedIds.includes(cell.id);
                  const isCorrect = question.correctCellIds.includes(cell.id);

                  if (!selectable) {
                    return (
                      <td
                        key={cell.id}
                        className={`py-3 px-3 border-l text-xs font-semibold ${
                          highContrast
                            ? 'border-slate-700 bg-slate-800/60 text-slate-300'
                            : 'border-slate-200 bg-slate-100/70 text-slate-700'
                        }`}
                      >
                        {cell.label}
                      </td>
                    );
                  }

                  let cellClass = highContrast
                    ? 'border-slate-700 bg-slate-900 text-slate-100 hover:bg-slate-800'
                    : 'border-slate-200 bg-white text-slate-900 hover:bg-blue-50/60';

                  if (showFeedback) {
                    if (isSelected && isCorrect) {
                      cellClass = highContrast
                        ? 'bg-emerald-950/70 text-emerald-100 ring-2 ring-inset ring-emerald-500'
                        : 'bg-emerald-50 text-emerald-950 ring-2 ring-inset ring-emerald-600';
                    } else if (isSelected && !isCorrect) {
                      cellClass = highContrast
                        ? 'bg-rose-950/70 text-rose-100 ring-2 ring-inset ring-rose-500'
                        : 'bg-rose-50 text-rose-950 ring-2 ring-inset ring-rose-600';
                    } else if (!isSelected && isCorrect) {
                      cellClass = highContrast
                        ? 'bg-amber-950/50 text-amber-200 ring-2 ring-inset ring-amber-400'
                        : 'bg-amber-50 text-amber-950 ring-2 ring-inset ring-amber-500';
                    }
                  } else if (isSelected) {
                    cellClass = highContrast
                      ? 'bg-blue-950 text-white ring-2 ring-inset ring-blue-400 font-semibold'
                      : 'bg-blue-600 text-white ring-2 ring-inset ring-blue-700 font-semibold';
                  } else if (cell.tone === 'accent') {
                    cellClass = highContrast
                      ? 'bg-slate-800/70 text-slate-100 hover:bg-slate-700'
                      : 'bg-blue-50/40 text-slate-900 hover:bg-blue-100/60';
                  }

                  return (
                    <td key={cell.id} className="p-0 border-l border-slate-200/70">
                      <button
                        type="button"
                        disabled={disabled}
                        aria-pressed={isSelected}
                        onClick={() => toggleCell(cell)}
                        className={`w-full h-full min-h-[52px] px-3 py-3 flex flex-col items-center justify-center gap-1 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${cellClass} ${
                          disabled ? 'cursor-default' : 'cursor-pointer'
                        }`}
                      >
                        <span className={textSize}>{cell.label}</span>
                        {showFeedback && isSelected && isCorrect && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Đúng
                          </span>
                        )}
                        {showFeedback && isSelected && !isCorrect && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700">
                            <XCircle className="h-3.5 w-3.5" /> Sai
                          </span>
                        )}
                        {showFeedback && !isSelected && isCorrect && (
                          <span className="text-[11px] font-semibold text-amber-700">
                            Đáp án đúng
                          </span>
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
