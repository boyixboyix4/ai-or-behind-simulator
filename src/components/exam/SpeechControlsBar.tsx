import { ListChecks, Repeat, Square, Volume2 } from 'lucide-react';
import { SPEECH_RATES, type SpeechRate } from '../../engine/speech';

export interface SpeechControlsBarProps {
  supported: boolean;
  isSpeaking: boolean;
  rate: SpeechRate;
  readOptions: boolean;
  autoRead: boolean;
  voiceName?: string;
  highContrast?: boolean;
  onToggleSpeak: () => void;
  onChangeRate: (rate: SpeechRate) => void;
  onToggleReadOptions: () => void;
  onToggleAutoRead: () => void;
}

function formatRateLabel(rate: SpeechRate): string {
  return rate === 1 ? '1.0x' : `${rate}x`;
}

export function SpeechControlsBar({
  supported,
  isSpeaking,
  rate,
  readOptions,
  autoRead,
  voiceName,
  highContrast = false,
  onToggleSpeak,
  onChangeRate,
  onToggleReadOptions,
  onToggleAutoRead,
}: SpeechControlsBarProps) {
  if (!supported) return null;

  const idlePillClass = highContrast
    ? 'border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700'
    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';

  return (
    <div
      role="toolbar"
      aria-label="Điều khiển đọc câu hỏi tiếng Anh"
      className={`inline-flex flex-wrap items-center gap-1.5 rounded-lg border px-2 py-1 text-xs ${
        highContrast
          ? 'border-slate-700 bg-slate-900/90 text-slate-100'
          : 'border-slate-200 bg-slate-50/90 text-slate-700'
      }`}
    >
      {/* 1. Read / Stop Button */}
      <button
        type="button"
        onClick={onToggleSpeak}
        aria-pressed={isSpeaking}
        title={
          isSpeaking
            ? 'Dừng đọc ngay'
            : voiceName
              ? `Đọc câu hỏi bằng giọng ${voiceName}`
              : 'Đọc câu hỏi tiếng Anh (en-US)'
        }
        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-semibold transition-colors cursor-pointer ${
          isSpeaking
            ? 'border-blue-700 bg-blue-600 text-white hover:bg-blue-700 shadow-xs'
            : idlePillClass
        }`}
      >
        {isSpeaking ? (
          <>
            <Square className="h-3 w-3 fill-current shrink-0" />
            <span>Dừng</span>
            <span
              className="h-1.5 w-1.5 rounded-full bg-white animate-pulse"
              aria-hidden="true"
            />
          </>
        ) : (
          <>
            <Volume2 className="h-3.5 w-3.5 text-blue-600 shrink-0" />
            <span>Đọc</span>
          </>
        )}
      </button>

      {/* 2. Reading Speed Selector */}
      <select
        aria-label="Tốc độ đọc"
        title="Chọn tốc độ đọc (tự động lưu)"
        value={String(rate)}
        onChange={(e) => onChangeRate(Number(e.target.value) as SpeechRate)}
        className={`rounded-md border px-2 py-1 text-xs font-semibold tabular-nums cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          highContrast
            ? 'dark-control border-slate-600 bg-slate-900 text-slate-100'
            : 'border-slate-200 bg-white text-slate-800'
        }`}
      >
        {SPEECH_RATES.map((r) => (
          <option key={r} value={String(r)}>
            {formatRateLabel(r)}
          </option>
        ))}
      </select>

      {/* 3. Read Options Toggle */}
      <button
        type="button"
        onClick={onToggleReadOptions}
        aria-pressed={readOptions}
        title="Bật để đọc thêm các phương án trả lời sau đề bài"
        className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 font-medium transition-colors cursor-pointer ${
          readOptions
            ? highContrast
              ? 'border-indigo-500 bg-indigo-950/70 text-indigo-200'
              : 'border-indigo-300 bg-indigo-50 text-indigo-800'
            : idlePillClass
        }`}
      >
        <ListChecks className="h-3.5 w-3.5 shrink-0" />
        <span>Đọc đáp án</span>
      </button>

      {/* 4. Auto-Read Toggle */}
      <button
        type="button"
        onClick={onToggleAutoRead}
        aria-pressed={autoRead}
        title="Tự động đọc khi chuyển sang câu hỏi mới"
        className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 font-medium transition-colors cursor-pointer ${
          autoRead
            ? highContrast
              ? 'border-emerald-500 bg-emerald-950/70 text-emerald-200'
              : 'border-emerald-300 bg-emerald-50 text-emerald-800'
            : idlePillClass
        }`}
      >
        <Repeat className="h-3.5 w-3.5 shrink-0" />
        <span>Tự động đọc</span>
      </button>
    </div>
  );
}
