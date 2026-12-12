import {
  PlayCircle,
  Trophy,
  BookOpen,
  AlertCircle,
  Target,
  Clock,
  ArrowRight,
  RotateCcw,
  Trash2,
  Sparkles,
  CheckCircle2,
  XCircle,
  Eye,
  FileText,
} from 'lucide-react';
import type {
  ActiveExamSession,
  ExamAttemptResult,
  ExamDeck,
  ExamMode,
  WrongBankEntry,
} from '../../types/exam';
import {
  TRACK_META,
  computeSyllabusCoverage,
  formatDateTimeVi,
  formatSecondsClock,
  type PortalNavTab,
} from './portalUtils';

export interface OverviewViewProps {
  decks: ExamDeck[];
  attempts: ExamAttemptResult[];
  wrongBank: WrongBankEntry[];
  activeSession: ActiveExamSession | null;
  onResumeSession: () => void;
  onDiscardSession: () => void;
  onOpenPreExam: (deck: ExamDeck, mode: ExamMode) => void;
  onOpenAttemptReport: (attempt: ExamAttemptResult) => void;
  onOpenAttemptOriginalReview: (attempt: ExamAttemptResult) => void;
  onNavigateTab: (tab: PortalNavTab) => void;
  onQuickStartTrackMix: (
    track: 'GEN_AI' | 'ITS_AI',
    mode: ExamMode,
  ) => void;
}

export function OverviewView({
  decks,
  attempts,
  wrongBank,
  activeSession,
  onResumeSession,
  onDiscardSession,
  onOpenPreExam,
  onOpenAttemptReport,
  onOpenAttemptOriginalReview,
  onNavigateTab,
  onQuickStartTrackMix,
}: OverviewViewProps) {
  const bestScore = attempts.reduce(
    (max, item) => (item.scaledScore > max ? item.scaledScore : max),
    0,
  );
  const activeWrongCount = wrongBank.filter((w) => !w.mastered).length;
  const coverage = computeSyllabusCoverage(decks, attempts, wrongBank);

  const genAiDeck = decks.find((d) => d.track === 'GEN_AI');
  const itsAiDeck = decks.find((d) => d.track === 'ITS_AI');
  const recentAttempts = attempts.slice(0, 8);

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Mô phỏng chuẩn Certiport &amp; GMetrix</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Chào mừng bạn đến với Phòng luyện AI or Behind
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Luyện tập 7 dạng câu hỏi tương tác chuẩn Certiport (thang điểm 1000,
            mốc đạt 700), nạp đề không giới hạn từ Gemini Canvas và ôn sâu các
            mục tiêu còn yếu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateTab('decks')}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer inline-flex items-center gap-2"
          >
            <span>Nạp đề / Tạo Prompt</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('syllabus')}
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-sm font-semibold transition-colors cursor-pointer"
          >
            Xem 45 Mục tiêu
          </button>
        </div>
      </section>

      {/* Resume Active Session Banner */}
      {activeSession && (
        <section className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-amber-800">
                Phiên làm bài đang dang dở
              </div>
              <div className="text-base font-bold text-slate-900 mt-0.5">
                {activeSession.deck.title}
              </div>
              <div className="text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-3 tabular-nums">
                <span>
                  Chế độ:{' '}
                  <strong className="text-slate-900">
                    {activeSession.mode === 'testing'
                      ? 'Testing Mode'
                      : 'Training Mode'}
                  </strong>
                </span>
                <span>
                  Câu hiện tại:{' '}
                  <strong className="text-slate-900">
                    {activeSession.currentIndex + 1}/
                    {activeSession.deck.questions.length}
                  </strong>
                </span>
                <span>
                  {activeSession.mode === 'testing'
                    ? `Còn lại: ${formatSecondsClock(activeSession.remainingSeconds)}`
                    : `Đã làm: ${formatSecondsClock(activeSession.elapsedSeconds)}`}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onResumeSession}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Tiếp tục làm bài</span>
            </button>
            <button
              type="button"
              onClick={onDiscardSession}
              className="px-3 py-2 rounded-xl bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-200 hover:border-rose-200 text-sm font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5"
              title="Hủy phiên đang làm dở"
            >
              <Trash2 className="w-4 h-4" />
              <span>Hủy phiên</span>
            </button>
          </div>
        </section>
      )}

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Tổng đề đã nạp
            </span>
            <span className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900 tabular-nums">
            {decks.length}
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {decks.reduce((sum, d) => sum + d.questions.length, 0)} câu hỏi trong
            kho cục bộ
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Điểm cao nhất /1000
            </span>
            <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Trophy className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900 tabular-nums">
            {attempts.length > 0 ? bestScore : '—'}
            <span className="text-sm font-medium text-slate-400"> / 1000</span>
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {attempts.length > 0
              ? `Qua ${attempts.length} lượt thi (mốc đạt 700)`
              : 'Chưa có lượt thi hoàn thành'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Câu sai cần xử lý
            </span>
            <span className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertCircle className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900 tabular-nums">
            {activeWrongCount}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {activeWrongCount > 0 ? (
              <button
                type="button"
                onClick={() => onNavigateTab('practice')}
                className="text-blue-600 hover:underline font-medium cursor-pointer"
              >
                Vào Phòng luyện xử lý ngay →
              </button>
            ) : (
              'Kho câu sai đang sạch'
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Độ phủ Mục tiêu
            </span>
            <span className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Target className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900 tabular-nums">
            {coverage.coveredObjectives}
            <span className="text-sm font-medium text-slate-400">
              {' '}
              / {coverage.totalObjectives}
            </span>
          </div>
          <div className="mt-2 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all"
              style={{ width: `${coverage.coveragePercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* 2 Quick-launch Track Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Track 1: GEN_AI */}
        <div className="bg-white border border-slate-200 border-l-4 border-l-blue-600 rounded-2xl p-6 shadow-2xs flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${TRACK_META.GEN_AI.badgeClass}`}
              >
                {TRACK_META.GEN_AI.examCode}
              </span>
              <span className="text-xs text-slate-500 tabular-nums">
                4 Domains · 20 Objectives · 40–45 câu
              </span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 mt-3">
              Certiport Generative AI Foundations
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Áp dụng cho Vòng cấp cơ sở &amp; Vòng loại Quốc gia (THPT toàn
              quốc): nhận diện GenAI, Prompt Engineering, công cụ đa phương
              thức, kiểm chứng đầu ra và đạo đức AI.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
            {genAiDeck && (
              <>
                <button
                  type="button"
                  onClick={() => onOpenPreExam(genAiDeck, 'training')}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <PlayCircle className="w-4 h-4" />
                  <span>Training ({genAiDeck.questions.length} câu mẫu)</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPreExam(genAiDeck, 'testing')}
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Testing Mode
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => onQuickStartTrackMix('GEN_AI', 'testing')}
              className="px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              Trộn đề chuẩn Quốc gia
            </button>
          </div>
        </div>

        {/* Track 2: ITS_AI */}
        <div className="bg-white border border-slate-200 border-l-4 border-l-emerald-600 rounded-2xl p-6 shadow-2xs flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${TRACK_META.ITS_AI.badgeClass}`}
              >
                {TRACK_META.ITS_AI.examCode}
              </span>
              <span className="text-xs text-slate-500 tabular-nums">
                6 Domains · 27 Sub-objectives · 45–50 câu
              </span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 mt-3">
              IT Specialist 307: Artificial Intelligence
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Áp dụng cho VCK Quốc gia – Phần 1 (Top 40 nhóm THPT): định hình bài
              toán AI, Data Pipeline, Feature Engineering, Confusion Matrix,
              CI/CD và giám sát Drift.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
            {itsAiDeck && (
              <>
                <button
                  type="button"
                  onClick={() => onOpenPreExam(itsAiDeck, 'training')}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <PlayCircle className="w-4 h-4" />
                  <span>Training ({itsAiDeck.questions.length} câu mẫu)</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPreExam(itsAiDeck, 'testing')}
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Testing Mode
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => onQuickStartTrackMix('ITS_AI', 'testing')}
              className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              Trộn đề chuẩn Quốc gia
            </button>
          </div>
        </div>
      </section>

      {/* Recent Exam Attempts Table */}
      <section className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Lịch sử làm bài gần đây
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Nhấn vào bất kỳ lượt thi nào để mở lại Score Report chi tiết &amp;
              làm lại câu sai.
            </p>
          </div>
          <span className="text-xs text-slate-500 tabular-nums">
            {attempts.length} lượt đã lưu
          </span>
        </div>

        {recentAttempts.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Bạn chưa hoàn thành bài thi nào. Hãy chọn một bộ đề ở trên hoặc vào
            mục <strong>Bài tập &amp; thi</strong> để bắt đầu.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-5">Bộ đề</th>
                  <th className="py-3 px-4">Track</th>
                  <th className="py-3 px-4">Chế độ</th>
                  <th className="py-3 px-4">Điểm (/1000)</th>
                  <th className="py-3 px-4">Đúng / Tổng</th>
                  <th className="py-3 px-4">Thời gian</th>
                  <th className="py-3 px-4">Hoàn thành</th>
                  <th className="py-3 px-5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {recentAttempts.map((attempt) => {
                  const meta = TRACK_META[attempt.track];
                  return (
                    <tr
                      key={attempt.id}
                      onClick={() => onOpenAttemptReport(attempt)}
                      className="hover:bg-blue-50/40 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-5 font-semibold text-slate-900">
                        <div className="flex items-center gap-2">
                          {attempt.passed ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                          )}
                          <span className="truncate max-w-[240px]">
                            {attempt.deckTitle}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${meta.badgeClass}`}
                        >
                          {meta.examCode}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        {attempt.mode === 'testing' ? 'Testing' : 'Training'}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums">
                        <span
                          className={`font-bold ${
                            attempt.passed
                              ? 'text-emerald-700'
                              : 'text-rose-600'
                          }`}
                        >
                          {attempt.scaledScore}
                        </span>
                        <span className="text-xs text-slate-400"> / 1000</span>
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-slate-700">
                        {attempt.correctCount}/{attempt.totalQuestions} (
                        {attempt.accuracyPercent}%)
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-slate-600">
                        {formatSecondsClock(attempt.elapsedSeconds)}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {formatDateTimeVi(attempt.finishedAt)}
                      </td>
                      <td
                        className="py-3.5 px-5 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenAttemptReport(attempt)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5 text-blue-600" />
                            <span>Báo cáo</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenAttemptOriginalReview(attempt)}
                            className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1.5 text-xs font-semibold text-indigo-800 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Bài làm gốc</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
