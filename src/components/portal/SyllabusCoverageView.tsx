import { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  CircleDashed,
  Info,
} from 'lucide-react';
import type {
  ExamAttemptResult,
  ExamDeck,
  WrongBankEntry,
} from '../../types/exam';
import { SYLLABUS_TRACKS } from '../../data/syllabus';
import {
  computeSyllabusCoverage,
  objectiveStatKey,
} from './portalUtils';

export interface SyllabusCoverageViewProps {
  decks: ExamDeck[];
  attempts: ExamAttemptResult[];
  wrongBank: WrongBankEntry[];
  onGeneratePromptForObjective: (
    track: 'GEN_AI' | 'ITS_AI',
    domainId: string,
    objectiveId: string,
  ) => void;
  onGeneratePromptForDomain: (
    track: 'GEN_AI' | 'ITS_AI',
    domainId: string,
    objectiveIds: string[],
  ) => void;
}

export function SyllabusCoverageView({
  decks,
  attempts,
  wrongBank,
  onGeneratePromptForObjective,
  onGeneratePromptForDomain,
}: SyllabusCoverageViewProps) {
  const [selectedTrack, setSelectedTrack] = useState<'GEN_AI' | 'ITS_AI'>(
    'GEN_AI',
  );
  const [expandedDomains, setExpandedDomains] = useState<Record<string, boolean>>({
    'GEN_AI::D1': true,
    'ITS_AI::D1': true,
  });
  const [expandedObjectives, setExpandedObjectives] = useState<
    Record<string, boolean>
  >({});

  const coverage = computeSyllabusCoverage(decks, attempts, wrongBank);
  const trackDef =
    SYLLABUS_TRACKS.find((t) => t.track === selectedTrack) ??
    SYLLABUS_TRACKS[0];

  const toggleDomain = (domainKey: string) => {
    setExpandedDomains((prev) => ({
      ...prev,
      [domainKey]: !(prev[domainKey] ?? true),
    }));
  };

  const toggleObjective = (objKey: string) => {
    setExpandedObjectives((prev) => ({
      ...prev,
      [objKey]: !prev[objKey],
    }));
  };

  const trackObjectives = trackDef.domains.flatMap((d) => d.objectives);
  const coveredInTrack = trackObjectives.filter((o) => {
    const stat = coverage.byKey[objectiveStatKey(trackDef.track, o.id)];
    return stat && stat.questionCount > 0;
  }).length;

  return (
    <div className="space-y-6">
      {/* Header + Track Switcher */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Khung 45 Mục tiêu Chuẩn Quốc gia (Certiport)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Theo dõi độ phủ câu hỏi trong kho cục bộ và tỷ lệ chính xác theo
            từng Domain / Objective để bù đúng lỗ hổng bằng Gemini Web.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 self-start lg:self-auto">
          {SYLLABUS_TRACKS.map((t) => {
            const active = t.track === selectedTrack;
            const totalObj = t.domains.reduce(
              (sum, d) => sum + d.objectives.length,
              0,
            );
            return (
              <button
                key={t.track}
                type="button"
                onClick={() => setSelectedTrack(t.track)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-blue-700 shadow-2xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.track === 'GEN_AI' ? 'Gen AI Foundations' : 'ITS-307 AI'} (
                {totalObj})
              </button>
            );
          })}
        </div>
      </section>

      {/* Track Summary Strip */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="text-sm font-bold text-slate-900">{trackDef.name}</div>
          <div className="text-xs text-slate-600">
            Mã kỳ thi: <strong>{trackDef.examCode}</strong> ·{' '}
            {trackDef.questionRange} · {trackDef.durationMinutes} phút · Điểm
            đạt: <strong>{trackDef.passScore}/1000</strong>
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right tabular-nums">
            <div className="text-xs text-slate-500">Độ phủ mục tiêu</div>
            <div className="text-base font-bold text-slate-900">
              {coveredInTrack} / {trackObjectives.length} mục tiêu
            </div>
          </div>
          <div className="w-28 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full"
              style={{
                width: `${
                  trackObjectives.length > 0
                    ? Math.round((coveredInTrack / trackObjectives.length) * 100)
                    : 0
                }%`,
              }}
            />
          </div>
        </div>
      </section>

      {/* Domains & Objectives Tree */}
      <div className="space-y-4">
        {trackDef.domains.map((domain) => {
          const domainKey = `${trackDef.track}::${domain.id}`;
          const isOpen = expandedDomains[domainKey] ?? true;

          const domainQuestionCount = domain.objectives.reduce((sum, obj) => {
            const stat = coverage.byKey[objectiveStatKey(trackDef.track, obj.id)];
            return sum + (stat?.questionCount ?? 0);
          }, 0);

          const domainObjectiveIds = domain.objectives.map((o) => o.id);

          return (
            <section
              key={domain.id}
              className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden"
            >
              {/* Domain Header */}
              <div className="px-5 py-4 bg-slate-50/80 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <button
                  type="button"
                  onClick={() => toggleDomain(domainKey)}
                  className="flex items-start gap-2.5 text-left cursor-pointer"
                >
                  {isOpen ? (
                    <ChevronDown className="w-5 h-5 text-slate-500 mt-0.5 shrink-0" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-slate-500 mt-0.5 shrink-0" />
                  )}
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-blue-700">
                      Domain {domain.number} · {domain.objectives.length} mục tiêu
                    </div>
                    <h2 className="text-base font-bold text-slate-900">
                      {domain.titleVi}
                    </h2>
                    <div className="text-xs text-slate-500">{domain.titleEn}</div>
                  </div>
                </button>

                <div className="flex items-center gap-2.5 pl-7 sm:pl-0 shrink-0">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white border border-slate-200 text-slate-700 tabular-nums">
                    {domainQuestionCount} câu trong kho
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onGeneratePromptForDomain(
                        trackDef.track,
                        domain.id,
                        domainObjectiveIds,
                      )
                    }
                    className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Tạo đề cả Domain</span>
                  </button>
                </div>
              </div>

              {/* Objectives List */}
              {isOpen && (
                <div className="divide-y divide-slate-100">
                  {domain.objectives.map((obj) => {
                    const key = objectiveStatKey(trackDef.track, obj.id);
                    const stat = coverage.byKey[key];
                    const detailOpen = !!expandedObjectives[key];
                    const qCount = stat?.questionCount ?? 0;
                    const accuracy = stat?.accuracyPercent ?? null;
                    const wrongCount = stat?.activeWrongCount ?? 0;

                    return (
                      <div key={obj.id} className="p-4 sm:px-6">
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md text-xs font-bold bg-slate-100 text-slate-800 border border-slate-200 tabular-nums shrink-0 mt-0.5">
                              {obj.code}
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-slate-900">
                                {obj.titleVi}
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5">
                                {obj.titleEn}
                              </div>
                            </div>
                          </div>

                          {/* Coverage + Accuracy + Actions */}
                          <div className="flex flex-wrap items-center gap-2 shrink-0 pl-10 lg:pl-0">
                            {qCount > 0 ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 tabular-nums">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{qCount} câu</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                                <CircleDashed className="w-3.5 h-3.5" />
                                <span>Chưa có câu</span>
                              </span>
                            )}

                            {accuracy !== null && (
                              <span
                                className={`px-2.5 py-1 rounded-full text-xs font-semibold border tabular-nums ${
                                  accuracy >= 70
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-amber-50 text-amber-800 border-amber-200'
                                }`}
                              >
                                Chính xác: {accuracy}%
                              </span>
                            )}

                            {wrongCount > 0 && (
                              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 tabular-nums">
                                {wrongCount} câu sai
                              </span>
                            )}

                            <button
                              type="button"
                              onClick={() => toggleObjective(key)}
                              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-600 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Info className="w-3.5 h-3.5" />
                              <span>{detailOpen ? 'Ẩn chi tiết' : 'Chi tiết'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                onGeneratePromptForObjective(
                                  trackDef.track,
                                  domain.id,
                                  obj.id,
                                )
                              }
                              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Tạo Prompt Gemini cho mục tiêu này</span>
                            </button>
                          </div>
                        </div>

                        {/* Expandable KeyPoints & TrapNotes */}
                        {detailOpen && (
                          <div className="mt-3 ml-10 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                            <div>
                              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                                Trọng tâm kiến thức cần nắm
                              </div>
                              <ul className="list-disc pl-4 text-xs text-slate-700 space-y-1">
                                {obj.keyPoints.map((kp, i) => (
                                  <li key={i}>{kp}</li>
                                ))}
                              </ul>
                            </div>

                            {obj.trapNotes && (
                              <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2 text-xs text-amber-900">
                                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                                <div>
                                  <strong>Bẫy hay gặp trong đề Certiport:</strong>{' '}
                                  {obj.trapNotes}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
