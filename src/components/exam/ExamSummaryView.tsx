import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Flag,
  Send,
  StickyNote,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { isQuestionAttempted, isQuestionComplete } from '../../engine/grader';
import type { AnswerMap, ExamMode, ExamQuestion } from '../../types/exam';
import { QUESTION_TYPE_LABELS } from './answerFormatters';

type SummaryFilter = 'all' | 'completed' | 'unanswered' | 'flagged' | 'noted';

export interface ExamSummaryViewProps {
  questions: ExamQuestion[];
  answers: AnswerMap;
  flaggedReview: string[];
  notes: Record<string, string>;
  mode: ExamMode;
  highContrast?: boolean;
  onSelectQuestion: (index: number) => void;
  onReturnToExam: () => void;
  onFinishExam: () => void;
}

export function ExamSummaryView({
  questions,
  answers,
  flaggedReview,
  notes,
  mode,
  highContrast = false,
  onSelectQuestion,
  onReturnToExam,
  onFinishExam,
}: ExamSummaryViewProps) {
  const [filter, setFilter] = useState<SummaryFilter>('all');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const items = useMemo(() => {
    return questions.map((q, index) => {
      const ans = answers[q.id];
      const complete = isQuestionComplete(q, ans);
      const attempted = isQuestionAttempted(q, ans);
      const partialUnanswered = attempted && !complete;
      const flagged = flaggedReview.includes(q.id);
      const hasNote = Boolean(notes[q.id]?.trim());
      return {
        q,
        index,
        complete,
        attempted,
        partialUnanswered,
        flagged,
        hasNote,
      };
    });
  }, [questions, answers, flaggedReview, notes]);

  const counts = useMemo(() => {
    return {
      all: items.length,
      completed: items.filter((i) => i.complete).length,
      unanswered: items.filter((i) => !i.complete).length,
      partial: items.filter((i) => i.partialUnanswered).length,
      flagged: items.filter((i) => i.flagged).length,
      noted: items.filter((i) => i.hasNote).length,
    };
  }, [items]);

  const filtered = useMemo(() => {
    switch (filter) {
      case 'completed':
        return items.filter((i) => i.complete);
      case 'unanswered':
        return items.filter((i) => !i.complete);
      case 'flagged':
        return items.filter((i) => i.flagged);
      case 'noted':
        return items.filter((i) => i.hasNote);
      default:
        return items;
    }
  }, [items, filter]);

  const tabs: { id: SummaryFilter; label: string; count: number }[] = [
    { id: 'all', label: 'Tất cả', count: counts.all },
    { id: 'completed', label: 'Đã hoàn thành', count: counts.completed },
    { id: 'unanswered', label: 'Chưa hoàn thành (Unanswered)', count: counts.unanswered },
    { id: 'flagged', label: 'Đánh dấu xem lại (Review)', count: counts.flagged },
    { id: 'noted', label: 'Có ghi chú', count: counts.noted },
  ];

  return (
    <div
      className={`flex-1 overflow-y-auto p-4 sm:p-6 ${
        highContrast ? 'bg-slate-950 text-slate-100' : 'bg-[#F4F7FC] text-slate-900'
      }`}
    >
      <div className="max-w-5xl mx-auto space-y-5">
        <div
          className={`rounded-xl border p-5 ${
            highContrast ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white shadow-xs'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold">Tổng kết bài làm (Exam Summary)</h1>
              <p className={`mt-1 text-sm ${highContrast ? 'text-slate-300' : 'text-slate-600'}`}>
                Kiểm tra lại trạng thái từng câu trước khi nộp bài. Nhấn vào một câu bất kỳ để quay lại chỉnh sửa.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onReturnToExam}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium cursor-pointer ${
                  highContrast
                    ? 'border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Quay lại làm bài</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white cursor-pointer shadow-xs"
              >
                <Send className="h-4 w-4" />
                <span>Finish Exam</span>
              </button>
            </div>
          </div>

          {counts.partial > 0 && (
            <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
              <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
              <div>
                <span className="font-semibold">Cảnh báo Certiport Unanswered:</span> Có{' '}
                <span className="font-bold">{counts.partial}</span> câu nhiều ý bạn mới làm dở
                (chưa đủ số lượng yêu cầu) nên vẫn bị tính là{' '}
                <span className="font-semibold">Unanswered</span>.
              </div>
            </div>
          )}

          {/* Filter Tabs */}
          <div className="mt-5 flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : highContrast
                        ? 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-xs tabular-nums ${
                      active ? 'bg-blue-500 text-white' : 'bg-slate-200/80 text-slate-700'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Question Table / Grid */}
        <div
          className={`rounded-xl border overflow-hidden ${
            highContrast ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white shadow-xs'
          }`}
        >
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Không có câu hỏi nào thuộc bộ lọc này.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr
                    className={`border-b text-xs font-semibold uppercase tracking-wider ${
                      highContrast
                        ? 'border-slate-700 bg-slate-800 text-slate-300'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    <th className="py-3 px-4 w-20">Câu</th>
                    <th className="py-3 px-4">Mục tiêu &amp; Dạng câu</th>
                    <th className="py-3 px-4">Trạng thái</th>
                    <th className="py-3 px-4 text-center">Đánh dấu / Ghi chú</th>
                  </tr>
                </thead>
                <tbody
                  className={
                    highContrast ? 'divide-y divide-slate-800' : 'divide-y divide-slate-200'
                  }
                >
                  {filtered.map((item) => (
                    <tr
                      key={item.q.id}
                      onClick={() => onSelectQuestion(item.index)}
                      className={`cursor-pointer transition-colors ${
                        highContrast ? 'hover:bg-slate-800' : 'hover:bg-blue-50/50'
                      }`}
                    >
                      <td className="py-3 px-4 font-bold text-blue-600 tabular-nums">
                        #{item.index + 1}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                            Obj {item.q.objectiveId}
                          </span>
                          <span className="text-xs text-slate-500">
                            {QUESTION_TYPE_LABELS[item.q.type]}
                          </span>
                        </div>
                        <p
                          className={`mt-1 text-sm line-clamp-1 ${
                            highContrast ? 'text-slate-200' : 'text-slate-800'
                          }`}
                        >
                          {item.q.prompt}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        {item.complete ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Đã hoàn thành
                          </span>
                        ) : item.partialUnanswered ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-300 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            Unanswered (Chưa đủ ý)
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-slate-100 border border-slate-300 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                            Unanswered
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex items-center gap-2">
                          {item.flagged && (
                            <span
                              title="Đánh dấu xem lại"
                              className="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800"
                            >
                              <Flag className="h-3 w-3 fill-amber-500 text-amber-600" />
                              Review
                            </span>
                          )}
                          {item.hasNote && (
                            <span
                              title="Có ghi chú"
                              className="inline-flex items-center gap-1 rounded bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800"
                            >
                              <StickyNote className="h-3 w-3" />
                              Note
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Finish Exam Confirmation Modal */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Xác nhận nộp bài"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white text-slate-900 shadow-2xl overflow-hidden">
            <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5 font-bold text-base">
              Xác nhận nộp bài (Finish Exam)
            </div>
            <div className="p-5 space-y-3 text-sm text-slate-700">
              <p>
                Bạn sắp kết thúc phiên{' '}
                <span className="font-semibold">
                  {mode === 'testing' ? 'Testing Mode' : 'Training Mode'}
                </span>{' '}
                và xem bảng điểm chi tiết.
              </p>
              <ul className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs sm:text-sm">
                <li className="flex justify-between">
                  <span>Đã hoàn thành:</span>
                  <span className="font-bold text-emerald-700 tabular-nums">
                    {counts.completed} / {counts.all}
                  </span>
                </li>
                <li className="flex justify-between">
                  <span>Chưa hoàn thành (Unanswered):</span>
                  <span className="font-bold text-amber-700 tabular-nums">
                    {counts.unanswered}
                  </span>
                </li>
                <li className="flex justify-between">
                  <span>Đang đánh dấu xem lại:</span>
                  <span className="font-bold text-slate-800 tabular-nums">{counts.flagged}</span>
                </li>
              </ul>
              {counts.unanswered > 0 && (
                <p className="text-xs text-amber-700 font-medium">
                  Lưu ý: Các câu Unanswered sẽ tính 0 điểm (hoặc điểm thành phần nếu câu đó bật partialCredit).
                </p>
              )}
            </div>
            <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50 px-5 py-3">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Quay lại kiểm tra
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  onFinishExam();
                }}
                className="rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
              >
                Nộp bài &amp; Chấm điểm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
