import { useEffect, useState } from 'react';
import {
  X,
  Play,
  Clock,
  ShieldAlert,
  BookOpenCheck,
  Shuffle,
  CheckCircle2,
} from 'lucide-react';
import type { ExamDeck, ExamMode } from '../../types/exam';
import { TRACK_META } from './portalUtils';

export interface StartExamOptions {
  deck: ExamDeck;
  mode: ExamMode;
  questionCount: number;
  durationMinutes: number;
  shuffleQuestions: boolean;
}

export interface PreExamModalProps {
  isOpen: boolean;
  deck: ExamDeck | null;
  defaultMode: ExamMode;
  sourceLabel?: string;
  onClose: () => void;
  onStartExam: (options: StartExamOptions) => void;
}

export function PreExamModal({
  isOpen,
  deck,
  defaultMode,
  sourceLabel,
  onClose,
  onStartExam,
}: PreExamModalProps) {
  const [mode, setMode] = useState<ExamMode>(defaultMode);
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [durationMinutes, setDurationMinutes] = useState<number>(50);
  const [shuffleQuestions, setShuffleQuestions] = useState<boolean>(false);

  useEffect(() => {
    if (!deck) return;
    setMode(defaultMode);
    setQuestionCount(deck.questions.length);
    setDurationMinutes(deck.durationMinutes || 50);
    setShuffleQuestions(false);
  }, [deck, defaultMode]);

  if (!isOpen || !deck) return null;

  const maxQuestions = deck.questions.length;
  const meta = TRACK_META[deck.track];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pre-exam-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4 bg-slate-50/70">
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${meta.badgeClass}`}
              >
                {meta.examCode}
              </span>
              {sourceLabel && (
                <span className="text-xs font-medium text-slate-500">
                  {sourceLabel}
                </span>
              )}
            </div>
            <h2
              id="pre-exam-title"
              className="text-lg font-bold text-slate-900 mt-1.5"
            >
              {deck.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Mode selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
              Chọn chế độ GMetrix / Certiport
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMode('training')}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  mode === 'training'
                    ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-600/15'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <BookOpenCheck className="w-4 h-4 text-blue-600" />
                    Training Mode
                  </span>
                  {mode === 'training' && (
                    <CheckCircle2 className="w-4 h-4 text-blue-600" />
                  )}
                </div>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  Không giới hạn giờ đếm ngược. Có nút{' '}
                  <strong>Kiểm tra đáp án</strong> ngay từng câu kèm giải thích
                  chi tiết &amp; bẫy phân tâm.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode('testing')}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  mode === 'testing'
                    ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-600/15'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-emerald-600" />
                    Testing Mode
                  </span>
                  {mode === 'testing' && (
                    <CheckCircle2 className="w-4 h-4 text-blue-600" />
                  )}
                </div>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  Thi thật có đồng hồ đếm ngược, tự động nộp bài khi hết giờ
                  00:00. Chỉ xem điểm &amp; lời giải sau khi Finish Exam.
                </p>
              </button>
            </div>
          </div>

          {/* Numeric settings */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
              <label
                htmlFor="pre-exam-qcount"
                className="block text-xs font-semibold text-slate-700"
              >
                Số lượng câu hỏi (tối đa {maxQuestions} câu)
              </label>
              <input
                id="pre-exam-qcount"
                type="number"
                min={1}
                max={maxQuestions}
                value={questionCount}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (Number.isNaN(val)) return;
                  setQuestionCount(Math.max(1, Math.min(maxQuestions, val)));
                }}
                className="mt-2 w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
              <label
                htmlFor="pre-exam-duration"
                className="block text-xs font-semibold text-slate-700"
              >
                Thời lượng đồng hồ (phút){' '}
                {mode === 'training' && (
                  <span className="font-normal text-slate-500">
                    · Chế độ Training đếm tiến
                  </span>
                )}
              </label>
              <input
                id="pre-exam-duration"
                type="number"
                min={1}
                max={180}
                value={durationMinutes}
                disabled={mode === 'training'}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (Number.isNaN(val)) return;
                  setDurationMinutes(Math.max(1, Math.min(180, val)));
                }}
                className="mt-2 w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 tabular-nums disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Shuffle toggle */}
          <label className="flex items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
            <div className="flex items-center gap-3">
              <Shuffle className="w-4 h-4 text-slate-500 shrink-0" />
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  Xáo trộn thứ tự câu hỏi (Shuffle)
                </div>
                <div className="text-xs text-slate-500">
                  Khuyên bật khi làm lại đề hoặc rút ngẫu nhiên một phần câu hỏi.
                </div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={shuffleQuestions}
              onChange={(e) => setShuffleQuestions(e.target.checked)}
              className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
            />
          </label>

          {/* Certiport Rules Notice */}
          <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-950 space-y-1 leading-relaxed">
              <div className="font-bold">
                Lưu ý quy tắc chấm điểm Certiport Compass
              </div>
              <ul className="list-disc pl-4 space-y-0.5">
                <li>
                  Thang điểm quy đổi <strong>0 – 1000</strong>, điểm đạt chuẩn là{' '}
                  <strong>{deck.passScore} / 1000</strong>.
                </li>
                <li>
                  <strong>Bẫy Unanswered:</strong> Câu nhiều phần (Multiple
                  Choice chọn N ý, Bảng Đúng/Sai, Ghép cặp, Hotspot, Dropdown)
                  nếu điền thiếu dù chỉ 1 phần sẽ bị tính là{' '}
                  <em>Chưa hoàn thành</em>.
                </li>
                <li>
                  Mặc định chấm nhị phân toàn phần (All-or-Nothing) như bài thi
                  chính thức.
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/70 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 transition-colors cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={() =>
              onStartExam({
                deck,
                mode,
                questionCount,
                durationMinutes,
                shuffleQuestions,
              })
            }
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer inline-flex items-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Start Exam</span>
          </button>
        </div>
      </div>
    </div>
  );
}
