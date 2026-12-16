import { useDeferredValue, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  CircleDashed,
  Info,
  Search,
  X,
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

type ObjectiveStatusFilter =
  | 'all'
  | 'covered'
  | 'uncovered'
  | 'needs_improvement';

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
  const [expandedDomains, setExpandedDomains] = useState<
    Record<string, boolean>
  >({
    'GEN_AI::D1': true,
    'ITS_AI::D1': true,
  });
  const [expandedObjectives, setExpandedObjectives] = useState<
    Record<string, boolean>
  >({});
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] =
    useState<ObjectiveStatusFilter>('all');
  const deferredSearch = useDeferredValue(searchQuery.trim().toLowerCase());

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
  const uncoveredInTrack = trackObjectives.length - coveredInTrack;
  const needsImprovementCount = trackObjectives.filter((o) => {
    const stat = coverage.byKey[objectiveStatKey(trackDef.track, o.id)];
    if (!stat) return false;
    return (
      (stat.accuracyPercent !== null && stat.accuracyPercent < 70) ||
      stat.activeWrongCount > 0
    );
  }).length;
  const trackTotalQuestions = trackObjectives.reduce((sum, o) => {
    const stat = coverage.byKey[objectiveStatKey(trackDef.track, o.id)];
    return sum + (stat?.questionCount ?? 0);
  }, 0);
  const trackCoveragePercent =
    trackObjectives.length > 0
      ? Math.round((coveredInTrack / trackObjectives.length) * 100)
      : 0;

  const matchesFilter = (
    obj: (typeof trackObjectives)[number],
    stat: (typeof coverage.byKey)[string] | undefined,
  ): boolean => {
    const qCount = stat?.questionCount ?? 0;
    const accuracy = stat?.accuracyPercent ?? null;
    const wrongCount = stat?.activeWrongCount ?? 0;

    if (statusFilter === 'covered' && qCount === 0) return false;
    if (statusFilter === 'uncovered' && qCount > 0) return false;
    if (
      statusFilter === 'needs_improvement' &&
      !((accuracy !== null && accuracy < 70) || wrongCount > 0)
    ) {
      return false;
    }

    if (!deferredSearch) return true;
    const haystack = [
      obj.code,
      obj.titleVi,
      obj.titleEn,
      ...obj.keyPoints,
      obj.trapNotes ?? '',
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(deferredSearch);
  };

  const filteredDomains = trackDef.domains
    .map((domain) => {
      const visibleObjectives = domain.objectives.filter((obj) => {
        const stat = coverage.byKey[objectiveStatKey(trackDef.track, obj.id)];
        return matchesFilter(obj, stat);
      });
      return { domain, visibleObjectives };
    })
    .filter((entry) => entry.visibleObjectives.length > 0);

  const hasActiveFilter =
    deferredSearch.length > 0 || statusFilter !== 'all';

  const statusTabs: {
    id: ObjectiveStatusFilter;
    label: string;
    count: number;
  }[] = [
    { id: 'all', label: 'Tất cả', count: trackObjectives.length },
    { id: 'covered', label: 'Đã có câu', count: coveredInTrack },
    { id: 'uncovered', label: 'Chưa có câu', count: uncoveredInTrack },
    {
      id: 'needs_improvement',
      label: 'Cần cải thiện',
      count: needsImprovementCount,
    },
  ];

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Page Header + Overall Progress Strip */}
      <header className="flex flex-col gap-gutter-md">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="font-headline text-headline-lg text-light-on-surface">
                Khung 45 Mục tiêu Chuẩn Quốc gia (Certiport)
              </h1>
              <span className="qf-badge qf-badge-neutral px-2.5 py-1">
                {trackDef.examCode} • {trackObjectives.length} mục tiêu
              </span>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant max-w-3xl">
              Theo dõi độ phủ câu hỏi trong kho cục bộ và tỷ lệ chính xác theo
              từng Domain / Objective để bù đúng lỗ hổng bằng Gemini Web.
            </p>
          </div>

          {/* Track Switcher Segmented Control */}
          <div
            role="tablist"
            aria-label="Chọn Track chứng chỉ"
            className="inline-flex items-center gap-gutter-xs p-1 rounded-qf bg-light-surface-container self-start shrink-0"
          >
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
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedTrack(t.track)}
                  className={`px-3 py-1.5 rounded-qf-sm font-label text-label-md tabular-nums transition-colors duration-state-change ease-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    active
                      ? 'bg-light-surface-container-lowest text-light-on-surface shadow-qf-xs'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {t.track === 'GEN_AI' ? 'Gen AI Foundations' : 'ITS-307 AI'} (
                  {totalObj})
                </button>
              );
            })}
          </div>
        </div>

        {/* Overall Track Progress Bar Card */}
        <section
          aria-label="Tiến độ phủ mục tiêu"
          className="qf-card p-gutter-md flex flex-col gap-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-gutter-md flex-1 min-w-[260px]">
              <span className="font-label text-label-lg text-light-on-surface shrink-0 tabular-nums">
                Tiến độ: {coveredInTrack} / {trackObjectives.length} mục tiêu đã
                có câu ({trackCoveragePercent}%)
              </span>
              <div
                role="progressbar"
                aria-label="Tiến độ phủ mục tiêu của Track"
                aria-valuenow={trackCoveragePercent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="flex-1 min-w-[140px] h-2.5 rounded-full bg-light-surface-container overflow-hidden"
              >
                <div
                  className="h-full bg-success rounded-full transition-all duration-surface-enter"
                  style={{ width: `${trackCoveragePercent}%` }}
                />
              </div>
            </div>
            <span className="font-label text-label-lg text-light-on-surface shrink-0 tabular-nums">
              Tổng số câu trong kho: {trackTotalQuestions} câu
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-light-outline-variant/60 font-body text-body-sm text-light-on-surface-variant">
            <span className="font-label text-label-md text-light-on-surface">
              {trackDef.name}
            </span>
            <span className="tabular-nums">
              Mã kỳ thi:{' '}
              <strong className="font-semibold text-light-on-surface">
                {trackDef.examCode}
              </strong>{' '}
              · {trackDef.questionRange} · {trackDef.durationMinutes} phút · Điểm
              đạt:{' '}
              <strong className="font-semibold text-light-on-surface">
                {trackDef.passScore}/1000
              </strong>
            </span>
          </div>
        </section>
      </header>

      {/* Search & Status Filter Bar */}
      <section
        aria-label="Tìm kiếm và lọc mục tiêu"
        className="flex flex-wrap items-center justify-between gap-gutter-md"
      >
        <div className="flex flex-wrap items-center gap-gutter-sm flex-1 min-w-0">
          <label className="relative flex items-center w-full sm:w-72">
            <span className="sr-only">Tìm kiếm mục tiêu</span>
            <Search
              className="w-4 h-4 text-light-on-surface-variant absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm mục tiêu, kỹ thuật..."
              className="qf-input w-full pl-9 pr-8 py-2"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-2 p-1 rounded-qf-sm text-light-outline hover:text-light-on-surface hover:bg-light-surface-container-low cursor-pointer transition-colors duration-state-change"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </label>

          <div
            role="tablist"
            aria-label="Bộ lọc trạng thái mục tiêu"
            className="inline-flex flex-wrap items-center gap-gutter-xs p-1 rounded-qf bg-light-surface-container"
          >
            {statusTabs.map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-qf-sm font-label text-label-md tabular-nums transition-colors duration-state-change ease-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    active
                      ? 'bg-light-surface-container-lowest text-light-on-surface shadow-qf-xs'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>
        </div>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('all');
            }}
            className="btn-outline btn-sm shrink-0"
          >
            <X className="w-3.5 h-3.5 text-light-on-surface-variant" aria-hidden="true" />
            <span>Xóa bộ lọc</span>
          </button>
        )}
      </section>

      {/* Domains & Objectives Accordion List */}
      <section
        aria-label="Danh sách mục tiêu theo Domain"
        className="flex flex-col gap-gutter-md"
      >
        {filteredDomains.length === 0 ? (
          <div
            role="status"
            className="qf-card p-gutter-xl text-center flex flex-col items-center gap-gutter-sm"
          >
            <p className="font-title text-title-md text-light-on-surface">
              Không tìm thấy mục tiêu phù hợp với bộ lọc hiện tại.
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Thử đổi từ khóa tìm kiếm hoặc chọn lại trạng thái hiển thị khác.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
              }}
              className="btn-outline btn-sm mt-1"
            >
              Hiển thị tất cả mục tiêu
            </button>
          </div>
        ) : (
          filteredDomains.map(({ domain, visibleObjectives }) => {
            const domainKey = `${trackDef.track}::${domain.id}`;
            const isOpen = expandedDomains[domainKey] ?? true;

            const domainQuestionCount = domain.objectives.reduce((sum, obj) => {
              const stat =
                coverage.byKey[objectiveStatKey(trackDef.track, obj.id)];
              return sum + (stat?.questionCount ?? 0);
            }, 0);

            const domainCoveredCount = domain.objectives.filter((obj) => {
              const stat =
                coverage.byKey[objectiveStatKey(trackDef.track, obj.id)];
              return stat && stat.questionCount > 0;
            }).length;

            const domainCoveragePercent =
              domain.objectives.length > 0
                ? Math.round(
                    (domainCoveredCount / domain.objectives.length) * 100,
                  )
                : 0;

            const domainObjectiveIds = domain.objectives.map((o) => o.id);

            return (
              <div key={domain.id} className="qf-card overflow-hidden">
                {/* Domain Header */}
                <div className="w-full p-gutter-md bg-light-surface-container-low border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleDomain(domainKey)}
                    className="flex items-start gap-gutter-sm text-left cursor-pointer min-w-0 flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-qf-sm"
                  >
                    {isOpen ? (
                      <ChevronDown
                        className="w-5 h-5 text-light-on-surface-variant mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <ChevronRight
                        className="w-5 h-5 text-light-on-surface-variant mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                        DOMAIN {domain.number} • {domain.objectives.length} MỤC
                        TIÊU
                      </span>
                      <h2 className="font-title text-title-lg text-light-on-surface leading-snug">
                        {domain.titleVi}
                      </h2>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {domain.titleEn}
                      </span>
                    </div>
                  </button>

                  <div className="flex flex-wrap items-center gap-gutter-md pl-7 sm:pl-0 shrink-0">
                    <div className="flex flex-col gap-1">
                      <span className="font-label text-label-md text-light-on-surface tabular-nums">
                        {domainCoveredCount} / {domain.objectives.length} mục
                        tiêu hoàn thành ({domainCoveragePercent}%)
                      </span>
                      <div
                        role="progressbar"
                        aria-label={`Độ phủ Domain ${domain.number}`}
                        aria-valuenow={domainCoveragePercent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="w-40 h-2 rounded-full bg-light-surface-container overflow-hidden"
                      >
                        <div
                          className="h-full bg-success rounded-full transition-all duration-surface-enter"
                          style={{ width: `${domainCoveragePercent}%` }}
                        />
                      </div>
                    </div>

                    <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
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
                      className="btn-outline-primary btn-sm"
                    >
                      <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Tạo đề cả Domain</span>
                    </button>
                  </div>
                </div>

                {/* Objectives List */}
                {isOpen && (
                  <div className="divide-y divide-light-outline-variant/75">
                    {visibleObjectives.map((obj) => {
                      const key = objectiveStatKey(trackDef.track, obj.id);
                      const stat = coverage.byKey[key];
                      const detailOpen = !!expandedObjectives[key];
                      const qCount = stat?.questionCount ?? 0;
                      const accuracy = stat?.accuracyPercent ?? null;
                      const wrongCount = stat?.activeWrongCount ?? 0;

                      return (
                        <div
                          key={obj.id}
                          className="p-gutter-md hover:bg-light-surface-container-low/40 transition-colors duration-state-change"
                        >
                          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-gutter-md">
                            <div className="flex items-center gap-gutter-md min-w-0 flex-1">
                              <span className="w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-low flex items-center justify-center font-mono text-mono-md text-light-on-surface-variant shrink-0 tabular-nums">
                                {obj.code}
                              </span>
                              <div className="flex flex-col min-w-0">
                                <span className="font-title text-title-md text-light-on-surface leading-snug">
                                  {obj.titleVi}
                                </span>
                                <span className="font-body text-body-sm text-light-on-surface-variant leading-snug mt-0.5">
                                  {obj.titleEn}
                                </span>
                              </div>
                            </div>

                            {/* Coverage + Accuracy + Thin-Bordered Outline Actions */}
                            <div className="flex flex-wrap items-center gap-gutter-sm shrink-0 pl-12 lg:pl-0">
                              {qCount > 0 ? (
                                <span className="qf-badge qf-badge-success border border-success/25 px-2.5 py-1">
                                  <CheckCircle2
                                    className="w-3.5 h-3.5 text-success shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span>{qCount} câu</span>
                                </span>
                              ) : (
                                <span className="qf-badge qf-badge-neutral border border-dashed border-light-outline-variant px-2.5 py-1">
                                  <CircleDashed
                                    className="w-3.5 h-3.5 shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span>Chưa có câu</span>
                                </span>
                              )}

                              {accuracy !== null && (
                                <span
                                  className={`qf-badge px-2.5 py-1 border ${
                                    accuracy >= 70
                                      ? 'qf-badge-success border-success/25'
                                      : 'qf-badge-warning border-warning/30'
                                  }`}
                                >
                                  Chính xác: {accuracy}%
                                </span>
                              )}

                              {wrongCount > 0 && (
                                <span className="qf-badge qf-badge-error border border-light-error/25 px-2.5 py-1">
                                  {wrongCount} câu sai
                                </span>
                              )}

                              <button
                                type="button"
                                aria-expanded={detailOpen}
                                onClick={() => toggleObjective(key)}
                                className={`btn-outline btn-sm ${
                                  detailOpen
                                    ? 'bg-light-surface-container-low border-light-outline'
                                    : ''
                                }`}
                              >
                                <Info
                                  className="w-3.5 h-3.5 text-light-on-surface-variant shrink-0"
                                  aria-hidden="true"
                                />
                                <span>
                                  {detailOpen ? 'Ẩn chi tiết' : 'Chi tiết'}
                                </span>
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
                                title="Tạo Prompt Gemini cho mục tiêu này"
                                className="btn-outline-primary btn-sm"
                              >
                                <Sparkles
                                  className="w-3.5 h-3.5 shrink-0"
                                  aria-hidden="true"
                                />
                                <span>Tạo Prompt</span>
                              </button>
                            </div>
                          </div>

                          {/* Expandable KeyPoints & TrapNotes */}
                          {detailOpen && (
                            <div className="mt-3 sm:ml-12 p-gutter-md rounded-qf-md bg-light-surface-container-low border border-light-outline-variant space-y-2.5">
                              <div>
                                <div className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant mb-1.5">
                                  Trọng tâm kiến thức cần nắm
                                </div>
                                <ul className="list-disc pl-4 font-body text-body-sm text-light-on-surface space-y-1">
                                  {obj.keyPoints.map((kp, i) => (
                                    <li key={i}>{kp}</li>
                                  ))}
                                </ul>
                              </div>

                              {obj.trapNotes && (
                                <div className="p-3 rounded-qf bg-warning-container/75 border border-warning/35 flex items-start gap-2 font-body text-body-sm text-on-warning-container">
                                  <AlertTriangle
                                    className="w-4 h-4 text-warning shrink-0 mt-0.5"
                                    aria-hidden="true"
                                  />
                                  <div>
                                    <strong className="font-semibold">
                                      Bẫy hay gặp trong đề Certiport:
                                    </strong>{' '}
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
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
