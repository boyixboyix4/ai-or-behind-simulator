import { Calculator, Delete, X } from 'lucide-react';
import { useState } from 'react';

export interface CalculatorModalProps {
  open: boolean;
  onClose: () => void;
}

function safeEvaluate(expr: string): string {
  const cleaned = expr.replace(/[^0-9+\-*/().\s]/g, '').trim();
  if (!cleaned) return '0';
  try {
    // Evaluate purely arithmetic expression containing only digits and +-*/().
    const fn = new Function(`"use strict"; return (${cleaned});`);
    const result = fn();
    if (typeof result !== 'number' || !Number.isFinite(result)) {
      return 'Lỗi';
    }
    return String(Number(result.toFixed(6)));
  } catch {
    return 'Lỗi';
  }
}

export function CalculatorModal({ open, onClose }: CalculatorModalProps) {
  const [expr, setExpr] = useState('');
  const [result, setResult] = useState('0');
  const [tp, setTp] = useState('');
  const [fp, setFp] = useState('');
  const [fnVal, setFnVal] = useState('');
  const [tn, setTn] = useState('');

  if (!open) return null;

  const append = (token: string) => {
    setExpr((prev) => prev + token);
  };

  const evaluate = () => {
    setResult(safeEvaluate(expr));
  };

  const clearAll = () => {
    setExpr('');
    setResult('0');
  };

  const backspace = () => {
    setExpr((prev) => prev.slice(0, -1));
  };

  // Optional Confusion Matrix quick helper
  const nTp = Number(tp) || 0;
  const nFp = Number(fp) || 0;
  const nFn = Number(fnVal) || 0;
  const nTn = Number(tn) || 0;
  const total = nTp + nFp + nFn + nTn;
  const precision = nTp + nFp > 0 ? nTp / (nTp + nFp) : 0;
  const recall = nTp + nFn > 0 ? nTp / (nTp + nFn) : 0;
  const specificity = nTn + nFp > 0 ? nTn / (nTn + nFp) : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
  const accuracy = total > 0 ? (nTp + nTn) / total : 0;

  const keys = [
    '7',
    '8',
    '9',
    '/',
    '4',
    '5',
    '6',
    '*',
    '1',
    '2',
    '3',
    '-',
    '0',
    '.',
    '(',
    '+',
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Máy tính bỏ túi"
    >
      <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
          <div className="flex items-center gap-2 font-semibold text-slate-800 text-sm">
            <Calculator className="h-4 w-4 text-blue-600" />
            <span>Máy tính &amp; Ma trận nhầm lẫn</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng máy tính"
            className="rounded p-1 text-slate-500 hover:bg-slate-200 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Display */}
          <div className="rounded-lg border border-slate-200 bg-slate-900 text-white p-3 text-right">
            <div className="text-xs text-slate-400 min-h-4 break-all font-mono">
              {expr || ' '}
            </div>
            <div className="text-2xl font-bold tabular-nums mt-1">{result}</div>
          </div>

          {/* Keypad */}
          <div className="grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={clearAll}
              className="rounded-md bg-rose-50 text-rose-700 hover:bg-rose-100 py-2 text-sm font-semibold cursor-pointer"
            >
              C
            </button>
            <button
              type="button"
              onClick={() => append(')')}
              className="rounded-md bg-slate-100 text-slate-800 hover:bg-slate-200 py-2 text-sm font-semibold cursor-pointer"
            >
              )
            </button>
            <button
              type="button"
              onClick={backspace}
              aria-label="Xóa ký tự cuối"
              className="rounded-md bg-slate-100 text-slate-800 hover:bg-slate-200 py-2 flex items-center justify-center cursor-pointer"
            >
              <Delete className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={evaluate}
              className="rounded-md bg-blue-600 text-white hover:bg-blue-700 py-2 text-sm font-bold cursor-pointer"
            >
              =
            </button>

            {keys.map((k) => {
              const isOp = ['/', '*', '-', '+'].includes(k);
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => append(k)}
                  className={`rounded-md py-2 text-sm font-semibold cursor-pointer ${
                    isOp
                      ? 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                      : 'bg-slate-100 text-slate-900 hover:bg-slate-200'
                  }`}
                >
                  {k}
                </button>
              );
            })}
          </div>

          {/* Precision / Recall / F1 Helper */}
          <div className="border-t border-slate-200 pt-3">
            <div className="text-xs font-semibold text-slate-700 mb-2">
              Tính nhanh Precision / Recall / Specificity / F1
            </div>
            <div className="grid grid-cols-4 gap-2 text-xs">
              <label className="block">
                <span className="text-slate-500">TP</span>
                <input
                  type="number"
                  min={0}
                  value={tp}
                  onChange={(e) => setTp(e.target.value)}
                  className="mt-0.5 w-full rounded border border-slate-300 px-2 py-1 text-slate-900 tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-slate-500">FP</span>
                <input
                  type="number"
                  min={0}
                  value={fp}
                  onChange={(e) => setFp(e.target.value)}
                  className="mt-0.5 w-full rounded border border-slate-300 px-2 py-1 text-slate-900 tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-slate-500">FN</span>
                <input
                  type="number"
                  min={0}
                  value={fnVal}
                  onChange={(e) => setFnVal(e.target.value)}
                  className="mt-0.5 w-full rounded border border-slate-300 px-2 py-1 text-slate-900 tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-slate-500">TN</span>
                <input
                  type="number"
                  min={0}
                  value={tn}
                  onChange={(e) => setTn(e.target.value)}
                  className="mt-0.5 w-full rounded border border-slate-300 px-2 py-1 text-slate-900 tabular-nums"
                />
              </label>
            </div>
            {total > 0 && (
              <div className="mt-2.5 grid grid-cols-2 gap-1.5 rounded-md bg-slate-50 border border-slate-200 p-2 text-xs tabular-nums text-slate-700">
                <div>Precision: {(precision * 100).toFixed(2)}%</div>
                <div>Recall (Sens.): {(recall * 100).toFixed(2)}%</div>
                <div>Specificity: {(specificity * 100).toFixed(2)}%</div>
                <div>F1 Score: {(f1 * 100).toFixed(2)}%</div>
                <div className="col-span-2 font-semibold text-slate-900">
                  Accuracy: {(accuracy * 100).toFixed(2)}%
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
