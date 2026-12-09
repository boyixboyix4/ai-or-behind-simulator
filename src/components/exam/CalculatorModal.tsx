import { Calculator, Delete, RotateCcw, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export interface CalculatorModalProps {
  open: boolean;
  highContrast?: boolean;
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

export function CalculatorModal({
  open,
  highContrast = false,
  onClose,
}: CalculatorModalProps) {
  const [expr, setExpr] = useState('');
  const [result, setResult] = useState('0');
  const [tp, setTp] = useState('');
  const [fp, setFp] = useState('');
  const [fnVal, setFnVal] = useState('');
  const [tn, setTn] = useState('');
  const exprInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      exprInputRef.current?.focus();
    }
  }, [open]);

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

  const sanitizeMatrixInput = (raw: string) => raw.replace(/[^0-9]/g, '');

  const matrixInputClass = `mt-1 w-full min-h-[38px] rounded-lg border px-2.5 py-1.5 text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500 ${
    highContrast
      ? 'dark-control border-slate-600 bg-slate-900 text-slate-100'
      : 'border-slate-300 bg-white text-slate-900'
  }`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Máy tính bỏ túi"
    >
      <div
        className={`w-full max-w-md rounded-xl border shadow-xl overflow-hidden ${
          highContrast
            ? 'border-slate-700 bg-slate-900 text-slate-100'
            : 'border-slate-200 bg-white text-slate-900'
        }`}
      >
        <div
          className={`flex items-center justify-between border-b px-4 py-3 ${
            highContrast
              ? 'border-slate-700 bg-slate-800 text-slate-100'
              : 'border-slate-200 bg-slate-50 text-slate-800'
          }`}
        >
          <div className="flex items-center gap-2 font-semibold text-sm">
            <Calculator className="h-4 w-4 text-blue-600" />
            <span>Máy tính &amp; Ma trận nhầm lẫn</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng máy tính"
            className={`rounded p-1 cursor-pointer ${
              highContrast
                ? 'text-slate-300 hover:bg-slate-700'
                : 'text-slate-500 hover:bg-slate-200'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Interactive Expression Input + Readout */}
          <div className="rounded-lg border border-slate-700 bg-slate-900 text-white p-3 space-y-1.5">
            <input
              ref={exprInputRef}
              type="text"
              inputMode="decimal"
              value={expr}
              onChange={(e) => {
                const cleaned = e.target.value.replace(/[^0-9+\-*/().\s]/g, '');
                setExpr(cleaned);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === '=') {
                  e.preventDefault();
                  evaluate();
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  if (expr) clearAll();
                  else onClose();
                }
              }}
              placeholder="Gõ phép tính (VD: 80/(80+40))"
              aria-label="Biểu thức tính toán"
              className="dark-control w-full rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-right font-mono text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="text-right text-2xl font-bold tabular-nums text-white">
              {result}
            </div>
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

          {/* Precision / Recall / F1 Helper (2x2 spacious grid) */}
          <div
            className={`border-t pt-3 ${
              highContrast ? 'border-slate-700' : 'border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <div
                className={`text-xs font-semibold ${
                  highContrast ? 'text-slate-200' : 'text-slate-700'
                }`}
              >
                Tính nhanh Precision / Recall / Specificity / F1
              </div>
              {(tp || fp || fnVal || tn) && (
                <button
                  type="button"
                  onClick={() => {
                    setTp('');
                    setFp('');
                    setFnVal('');
                    setTn('');
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:underline cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Xóa 4 ô</span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <label className="block">
                <span className={highContrast ? 'text-slate-300' : 'text-slate-600'}>
                  TP (True Positive)
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={tp}
                  onChange={(e) => setTp(sanitizeMatrixInput(e.target.value))}
                  className={matrixInputClass}
                />
              </label>
              <label className="block">
                <span className={highContrast ? 'text-slate-300' : 'text-slate-600'}>
                  FP (False Positive)
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={fp}
                  onChange={(e) => setFp(sanitizeMatrixInput(e.target.value))}
                  className={matrixInputClass}
                />
              </label>
              <label className="block">
                <span className={highContrast ? 'text-slate-300' : 'text-slate-600'}>
                  FN (False Negative)
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={fnVal}
                  onChange={(e) => setFnVal(sanitizeMatrixInput(e.target.value))}
                  className={matrixInputClass}
                />
              </label>
              <label className="block">
                <span className={highContrast ? 'text-slate-300' : 'text-slate-600'}>
                  TN (True Negative)
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={tn}
                  onChange={(e) => setTn(sanitizeMatrixInput(e.target.value))}
                  className={matrixInputClass}
                />
              </label>
            </div>
            {total > 0 && (
              <div
                className={`mt-2.5 grid grid-cols-2 gap-1.5 rounded-md border p-2.5 text-xs tabular-nums ${
                  highContrast
                    ? 'bg-slate-800 border-slate-700 text-slate-200'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <div>Precision: {(precision * 100).toFixed(2)}%</div>
                <div>Recall (Sens.): {(recall * 100).toFixed(2)}%</div>
                <div>Specificity: {(specificity * 100).toFixed(2)}%</div>
                <div>F1 Score: {(f1 * 100).toFixed(2)}%</div>
                <div
                  className={`col-span-2 font-semibold ${
                    highContrast ? 'text-white' : 'text-slate-900'
                  }`}
                >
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
