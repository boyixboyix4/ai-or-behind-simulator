import { useState } from 'react';
import {
  Shuffle,
  AlertCircle,
  Layers,
  Play,
  Clock,
  CheckCircle2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type {
  ExamDeck,
  ExamMode,
  ExamQuestion,
  WrongBankEntry,
} from '../../types/exam';
import { SYLLABUS_TRACKS } from '../../data/syllabus';
import {
  TRACK_META,
  collectQuestionsByTrack,
  shuffleArray,
} from './portalUtils';

export interface PracticeRoomViewProps {
  decks: ExamDeck[];
  wrongBank: WrongBankEntry[];
  onLaunchCustomDeck: (
    deck: ExamDeck,
    mode: ExamMode,
    sourceLabel?: string,
  ) => void;
  onToggleWrongMastered: (questionId: string, mastered: boolean) => void;
  onNavigateToPromptBuilder: () => void;
  onNotify: (message: string, tone?: 'success' | 'error' | 'info') => void;
}

export function PracticeRoomView({
  decks,
  wrongBank,
  onLaunchCustomDeck,
  onToggleWrongMastered,
  onNavigateToPromptBuilder,
  onNotify,
}: PracticeRoomViewProps) {
  const [mixTrack, setMixTrack] = useState<'GEN_AI' | 'ITS_AI'>('GEN_AI');
  const [mixCount, setMixCount] = useState<number>(45);
  const [mixDuration, setMixDuration] = useState<number>(50);
  const [showMasteredWrong, setShowMasteredWrong] = useState<boolean>(false);
  const [domainTrack, setDomainTrack] = useState<'GEN_AI' | 'ITS_AI'>('GEN_AI');

  const poolForTrack = collectQuestionsByTrack(decks, mixTrack);
  const activeWrong = wrongBank.filter((w) => !w.mastered);
  const displayedWrong = showMasteredWrong ? wrongBank : activeWrong;

  const groupedWrong = displayedWrong.reduce<
    Record<string, { label: string; items: WrongBankEntry[] }>
  >((acc, entry) => {
    const key = `${entry.track}::${entry.objectiveId}`;
    if (!acc[key]) {
      const meta = TRACK_META[entry.track];
      acc[key] = {
        label: `${meta.examCode} · Mục tiêu ${entry.objectiveId}`,
        items: [],
      };
    }
    acc[key].items.push(entry);
    return acc;
  }, {});

  const handleSelectMixTrack = (track: 'GEN_AI' | 'ITS_AI') => {
    setMixTrack(track);
    setMixCount(track === 'GEN_AI' ? 45 : 50);
    setMixDuration(50);
  };

  const handleLaunchNationalMix = (mode: ExamMode) => {
    if (poolForTrack.length === 0) {
      onNotify(
        'Chưa có câu hỏi nào thuộc Track này. Hãy nạp thêm đề trước!',
        'error',
      );
      return;
    }
    const targetCount = Math.min(
      Math.max(1, Math.min(100, mixCount)),
      poolForTrack.length,
    );
    const chosen = shuffleArray(poolForTrack).slice(0, targetCount);
    const now = new Date().toISOString();
    const meta = TRACK_META[mixTrack];
    const customDeck: ExamDeck = {
      id: `practice-mix-${mixTrack.toLowerCase()}-${Date.now()}`,
      title: `Thi thử trộn đề chuẩn Quốc gia · ${meta.shortLabel} (${chosen.length} câu)`,
      description: `Rút ngẫu nhiên ${chosen.length} câu từ ngân hàng đề ${meta.examCode}.`,
      track: mixTrack,
      language: 'vi',
      durationMinutes: mixDuration,
      passScore: 700,
      createdAt: now,
      updatedAt: now,
      questions: chosen,
    };
    onLaunchCustomDeck(customDeck, mode, 'Thi thử trộn đề chuẩn Quốc gia');
  };

  const handleLaunchWrongDrill = (mode: ExamMode) => {
    const targets = activeWrong.slice(0, 100);
    if (targets.length === 0) {
      onNotify('Tuyệt vời! Bạn không còn câu sai nào cần xử lý.', 'info');
      return;
    }
    const now = new Date().toISOString();
    const questions: ExamQuestion[] = targets.map((w) => w.question);
    const uniqueTracks = new Set(targets.map((w) => w.track));
    const track =
      uniqueTracks.size === 1 ? Array.from(uniqueTracks)[0] : 'CUSTOM';

    const customDeck: ExamDeck = {
      id: `drill-wrong-${Date.now()}`,
      title: `Ôn tập kho câu từng làm sai (${questions.length} câu)`,
      description: 'Tổng hợp các câu trả lời sai chưa đánh dấu đã thuộc.',
      track,
      language: 'vi',
      durationMinutes: Math.max(10, Math.ceil(questions.length * 1.2)),
      passScore: 700,
      createdAt: now,
      updatedAt: now,
      questions,
    };
    onLaunchCustomDeck(customDeck, mode, 'Kho câu từng làm sai');
  };

  const handleLaunchDomainPractice = (
    track: 'GEN_AI' | 'ITS_AI',
    domainId: string,
    domainTitle: string,
    questions: ExamQuestion[],
  ) => {
    if (questions.length === 0) {
      onNotify(
        `Chưa có câu hỏi nào cho Domain ${domainId}. Hãy tạo Prompt Gemini để bổ sung!`,
        'info',
      );
      return;
    }
    const now = new Date().toISOString();
    const customDeck: ExamDeck = {
      id: `practice-domain-${track.toLowerCase()}-${domainId}-${Date.now()}`,
      title: `Luyện Domain ${domainId}: ${domainTitle}`,
      description: `Bộ câu hỏi tập trung cho Domain ${domainId} (${questions.length} câu).`,
      track,
      language: 'vi',
      durationMinutes: Math.max(10, Math.ceil(questions.length * 1.2)),
      passScore: 700,
      createdAt: now,
      updatedAt: now,
      questions: shuffleArray(questions).slice(0, 100),
    };
    onLaunchCustomDeck(customDeck, 'training', `Luyện theo Domain ${domainId}`);
  };

  const domainTrackDef =
    SYLLABUS_TRACKS.find((t) => t.track === domainTrack) ?? SYLLABUS_TRACKS[0];
  const domainTrackPool = collectQuestionsByTrack(decks, domainTrack);

  return (
    <div className="space-y-6">
      {/* Calm Header per IIG LMS */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
        <h1 className="text-xl font-bold text-slate-900">Phòng luyện</h1>
        <p className="text-sm text-slate-600 mt-1">
          Luyện bao nhiêu tùy thích — không giới hạn lượt, tập trung vào lỗ
          hổng.
        </p>
      </section>

      {/* Section 1: Thi thử trộn đề chuẩn Quốc gia */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Shuffle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Thi thử trộn đề chuẩn Quốc gia
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Rút ngẫu nhiên câu hỏi từ tất cả bộ đề bạn đã nạp trong cùng
                Track để mô phỏng đề thi thật.
              </p>
            </div>
          </div>

          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 tabular-nums self-start sm:self-auto">
            Kho hiện có: {poolForTrack.length} câu ({TRACK_META[mixTrack].examCode})
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleSelectMixTrack('GEN_AI')}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
              mixTrack === 'GEN_AI'
                ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-600/15'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">
                Gen AI Foundations
              </span>
              <span className="text-xs font-semibold text-blue-700">
                40–45 câu / 50 phút
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Vòng cấp cơ sở &amp; Vòng loại Quốc gia (THPT).
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleSelectMixTrack('ITS_AI')}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
              mixTrack === 'ITS_AI'
                ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-600/15'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">
                ITS-307 Artificial Intelligence
              </span>
              <span className="text-xs font-semibold text-emerald-700">
                45–50 câu / 50 phút
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Vòng chung kết Quốc gia – Phần 1 (ITS-307).
            </p>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end pt-1">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Số câu muốn rút (1–100)
            </label>
            <input
              type="number"
              min={1}
              max={100}
              value={mixCount}
              onChange={(e) => {
                const n = Number(e.target.value);
                if (Number.isNaN(n)) return;
                setMixCount(Math.max(1, Math.min(100, n)));
              }}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Thời gian Testing (phút)
            </label>
            <input
              type="number"
              min={5}
              max={180}
              value={mixDuration}
              onChange={(e) => {
                const n = Number(e.target.value);
                if (Number.isNaN(n)) return;
                setMixDuration(Math.max(5, Math.min(180, n)));
              }}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleLaunchNationalMix('testing')}
              className="flex-1 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Clock className="w-4 h-4" />
              <span>Thi thử (Testing)</span>
            </button>
            <button
              type="button"
              onClick={() => handleLaunchNationalMix('training')}
              className="flex-1 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Play className="w-4 h-4 text-blue-600" />
              <span>Luyện (Training)</span>
            </button>
          </div>
        </div>
      </section>

      {/* Section 2: Kho câu từng làm sai (Wrong-Answer Drill) */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Kho câu từng làm sai ({activeWrong.length} câu cần xử lý)
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Tự động ghi nhận mọi câu sai hoặc bỏ sót từ các lượt thi. Đánh
                dấu Đã thuộc khi bạn đã nắm chắc.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 mr-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showMasteredWrong}
                onChange={(e) => setShowMasteredWrong(e.target.checked)}
                className="w-3.5 h-3.5 accent-blue-600 rounded"
              />
              <span>Hiện cả câu đã thuộc</span>
            </label>

            <button
              type="button"
              disabled={activeWrong.length === 0}
              onClick={() => handleLaunchWrongDrill('training')}
              className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Luyện lại tất cả câu sai (Training)</span>
            </button>
            <button
              type="button"
              disabled={activeWrong.length === 0}
              onClick={() => handleLaunchWrongDrill('testing')}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 disabled:opacity-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>Thi lại câu sai</span>
            </button>
          </div>
        </div>

        {displayedWrong.length === 0 ? (
          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-sm text-slate-500">
            {wrongBank.length === 0
              ? 'Chưa có câu sai nào được ghi nhận. Khi bạn làm bài và gặp câu sai, hệ thống sẽ gom vào đây.'
              : 'Bạn đã đánh dấu thuộc tất cả câu sai!'}
          </div>
        ) : (
          <div className="space-y-3">
            {Object.entries(groupedWrong).map(([groupKey, group]) => (
              <div
                key={groupKey}
                className="border border-slate-200 rounded-xl overflow-hidden"
              >
                <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    {group.label}
                  </span>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {group.items.length} câu
                  </span>
                </div>
                <div className="divide-y divide-slate-100">
                  {group.items.map((entry) => (
                    <div
                      key={entry.questionId}
                      className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono font-semibold text-slate-500">
                            {entry.questionId}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-semibold tabular-nums">
                            Sai {entry.wrongCount} lần
                          </span>
                          <span className="text-slate-400">
                            Từ: {entry.deckTitle}
                          </span>
                        </div>
                        <p className="text-sm text-slate-800 line-clamp-2">
                          {entry.question.prompt}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onToggleWrongMastered(
                            entry.questionId,
                            !entry.mastered,
                          )
                        }
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border shrink-0 inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                          entry.mastered
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          {entry.mastered ? 'Đã thuộc' : 'Đánh dấu đã thuộc'}
                        </span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Luyện theo từng Domain */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Luyện tập trung theo từng Domain
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Chọn 1 Domain cụ thể để ôn sâu trong Training Mode với giải thích
                chi tiết từng câu.
              </p>
            </div>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 self-start sm:self-auto">
            {(['GEN_AI', 'ITS_AI'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setDomainTrack(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  domainTrack === t
                    ? 'bg-white text-blue-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t === 'GEN_AI' ? 'Gen AI (4 Domains)' : 'ITS-307 (6 Domains)'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {domainTrackDef.domains.map((domain) => {
            const domainQuestions = domainTrackPool.filter(
              (q) => q.domainId === domain.id,
            );
            return (
              <div
                key={domain.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/40 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                      Domain {domain.number}
                    </span>
                    <span className="text-xs font-semibold text-slate-600 tabular-nums">
                      {domainQuestions.length} câu sẵn có
                    </span>
                  </div>
                  <div className="text-sm font-bold text-slate-900 mt-1">
                    {domain.titleVi}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {domain.titleEn}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-200/70">
                  {domainQuestions.length > 0 ? (
                    <button
                      type="button"
                      onClick={() =>
                        handleLaunchDomainPractice(
                          domainTrack,
                          domain.id,
                          domain.titleVi,
                          domainQuestions,
                        )
                      }
                      className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Luyện Domain này ({domainQuestions.length})</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onNavigateToPromptBuilder}
                      className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                      <span>Tạo Prompt Gemini bổ sung</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
