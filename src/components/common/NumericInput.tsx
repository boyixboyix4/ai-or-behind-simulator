import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

export interface NumericInputProps {
  id?: string;
  value: number;
  min: number;
  max?: number;
  disabled?: boolean;
  placeholder?: string;
  ariaLabel?: string;
  onChange: (val: number) => void;
  className?: string;
}

function clampNumeric(n: number, min: number, max?: number): number {
  const lower = Math.max(min, n);
  return max !== undefined ? Math.min(max, lower) : lower;
}

/**
 * Controlled numeric input backed by a string draft buffer so users can freely
 * Backspace/clear all digits or type multi-digit numbers without premature `min` trapping.
 * Clamps cleanly on blur or Enter.
 */
export function NumericInput({
  id,
  value,
  min,
  max,
  disabled = false,
  placeholder,
  ariaLabel,
  onChange,
  className = '',
}: NumericInputProps) {
  const [draft, setDraft] = useState<string>(() => String(value));
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const isFocusedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!isFocusedRef.current) {
      setDraft(String(value));
    }
  }, [value]);

  const commitDraft = (rawText: string) => {
    if (rawText === '') {
      setDraft(String(min));
      if (value !== min) onChange(min);
      return;
    }
    const parsed = Number.parseInt(rawText, 10);
    const clamped = Number.isNaN(parsed) ? min : clampNumeric(parsed, min, max);
    setDraft(String(clamped));
    if (clamped !== value) {
      onChange(clamped);
    }
  };

  const handleChange = (rawInput: string) => {
    const digitsOnly = rawInput.replace(/[^0-9]/g, '');
    setDraft(digitsOnly);
    if (digitsOnly === '') return;

    const parsed = Number.parseInt(digitsOnly, 10);
    if (
      !Number.isNaN(parsed) &&
      parsed >= min &&
      (max === undefined || parsed <= max)
    ) {
      onChange(parsed);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const base = draft === '' ? min - 1 : Number.parseInt(draft, 10);
      const next = clampNumeric((Number.isNaN(base) ? min : base) + 1, min, max);
      setDraft(String(next));
      onChange(next);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const base = draft === '' ? min + 1 : Number.parseInt(draft, 10);
      const next = clampNumeric((Number.isNaN(base) ? min : base) - 1, min, max);
      setDraft(String(next));
      onChange(next);
    } else if (e.key === 'Enter') {
      commitDraft(draft);
    }
  };

  const parsedDraft = draft === '' ? null : Number.parseInt(draft, 10);
  const isTemporarilyInvalid =
    isFocused &&
    (parsedDraft === null ||
      Number.isNaN(parsedDraft) ||
      parsedDraft < min ||
      (max !== undefined && parsedDraft > max));

  return (
    <input
      id={id}
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      autoComplete="off"
      disabled={disabled}
      placeholder={placeholder}
      aria-label={ariaLabel}
      value={draft}
      onFocus={() => {
        isFocusedRef.current = true;
        setIsFocused(true);
      }}
      onChange={(e) => handleChange(e.target.value)}
      onBlur={() => {
        isFocusedRef.current = false;
        setIsFocused(false);
        commitDraft(draft);
      }}
      onKeyDown={handleKeyDown}
      className={`w-full min-h-[40px] px-3 py-2 rounded-xl border text-sm font-semibold tabular-nums transition-colors focus:outline-none focus:ring-2 ${
        disabled
          ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
          : isTemporarilyInvalid
            ? 'border-amber-400 bg-white text-slate-900 focus:ring-amber-400'
            : 'border-slate-300 bg-white text-slate-900 focus:ring-blue-500'
      } ${className}`}
    />
  );
}
