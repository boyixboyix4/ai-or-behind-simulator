import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  Dices,
  Eye,
  EyeOff,
  FolderPlus,
  GripVertical,
  Layers,
  Pencil,
  Shuffle,
  Trash2,
  Ungroup,
  Unlink,
  X,
} from 'lucide-react';
import {
  DIFFICULTY_META,
  SANDBOX_BLOCK_COLORS,
  SHORT_TYPE_LABELS,
  type SandboxDraftState,
  type SandboxItem,
  assignItemToGroup,
  autoGroupItemsBy,
  createQuestionGroup,
  getSandboxUnits,
  moveTopLevelUnit,
  regroupItemsByBlocks,
  removeItem,
  removeItemFromGroup,
  renameQuestionGroup,
  reorderItemInGroup,
  shuffleAllFlat,
  shuffleItemsInGroup,
  shufflePreservingGroups,
  toggleGroupCollapsed,
  ungroupQuestions,
} from '../../engine/sandboxMatrix';

export interface InnerMatrixModalProps {
  draft: SandboxDraftState;
  duplicateUids: ReadonlySet<string>;
  onUpdateDraft: (updater: (prev: SandboxDraftState) => SandboxDraftState) => void;
  onClose: () => void;
  onNotify: (message: string, tone?: 'success' | 'error' | 'info') => void;
}

export function InnerMatrixModal({
  draft,
  duplicateUids,
  onUpdateDraft,
  onClose,
  onNotify,
}: InnerMatrixModalProps) {
  const [selectedUids, setSelectedUids] = useState<string[]>([]);
  const [newGroupName, setNewGroupName] = useState('');
  const [expandedPromptUids, setExpandedPromptUids] = useState<Record<string, boolean>>({});
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [editingGroupDraft, setEditingGroupDraft] = useState('');

  // HTML5 Drag & Drop state (separated cleanly for Top-Level Units vs Intra-Group items)
  const [dragUnitIdx, setDragUnitIdx] = useState<number | null>(null);
  const [dragSingleUidForGroup, setDragSingleUidForGroup] = useState<string | null>(null);
  const [dragInGroupRef, setDragInGroupRef] = useState<{
    groupId: string;
    localIdx: number;
  } | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (editingGroupId) {
          setEditingGroupId(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingGroupId, onClose]);

  // Prune stale selections if items were deleted or re-rolled
  const activeUidSet = useMemo(
    () => new Set(draft.items.map((it) => it.uid)),
    [draft.items],
  );
  const validSelectedUids = useMemo(
    () => selectedUids.filter((uid) => activeUidSet.has(uid)),
    [selectedUids, activeUidSet],
  );
  const selectedSet = useMemo(() => new Set(validSelectedUids), [validSelectedUids]);

  // Short piece labels M1, M2... (omit verbose deck titles in Inner modal)
  const blockBadgeMap = useMemo(() => {
    const map = new Map<string, string>();
    draft.blocks.forEach((b, idx) => map.set(b.blockId, `M${idx + 1}`));
    return map;
  }, [draft.blocks]);

  const units = useMemo(() => getSandboxUnits(draft), [draft]);

  const toggleSelectUid = (uid: string) => {
    setSelectedUids((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid],
    );
  };

  const togglePromptPreview = (uid: string) => {
    setExpandedPromptUids((prev) => ({
      ...prev,
      [uid]: !prev[uid],
    }));
  };

  const handleCreateGroup = () => {
    if (validSelectedUids.length === 0) return;
    const count = validSelectedUids.length;
    onUpdateDraft((prev) => createQuestionGroup(prev, validSelectedUids, newGroupName));
    setSelectedUids([]);
    setNewGroupName('');
    onNotify(`Đã ghép ${count} câu thành 1 nhóm.`, 'success');
  };

  const renderCharacteristicTile = (
    item: SandboxItem,
    globalNumber: number,
    context:
      | { kind: 'single'; unitIdx: number; totalUnits: number }
      | { kind: 'grouped'; groupId: string; localIdx: number; groupSize: number },
  ) => {
    const pieceColor =
      SANDBOX_BLOCK_COLORS[item.colorIndex % SANDBOX_BLOCK_COLORS.length];
    const pieceCode = blockBadgeMap.get(item.blockId) ?? 'M?';
    const diffKey = item.question.difficulty ?? 'medium';
    const diffMeta = DIFFICULTY_META[diffKey];
    const isSelected = selectedSet.has(item.uid);
    const isPromptOpen = Boolean(expandedPromptUids[item.uid]);
    const isDup = duplicateUids.has(item.uid);
    const shortType = SHORT_TYPE_LABELS[item.question.type] ?? item.question.type;

    return (
      <div
        key={item.uid}
        draggable
        onDragStart={(e) => {
          e.stopPropagation();
          if (context.kind === 'single') {
            setDragUnitIdx(context.unitIdx);
            setDragSingleUidForGroup(item.uid);
            setDragInGroupRef(null);
          } else {
            setDragInGroupRef({
              groupId: context.groupId,
              localIdx: context.localIdx,
            });
            setDragUnitIdx(null);
            setDragSingleUidForGroup(item.uid);
          }
          e.dataTransfer.effectAllowed = 'move';
        }}
        onDragOver={(e) => {
          if (context.kind === 'single' && dragUnitIdx !== null) {
            e.preventDefault();
            e.stopPropagation();
          } else if (
            context.kind === 'grouped' &&
            dragInGroupRef &&
            dragInGroupRef.groupId === context.groupId
          ) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
        onDrop={(e) => {
          if (context.kind === 'single' && dragUnitIdx !== null) {
            e.preventDefault();
            e.stopPropagation();
            const from = dragUnitIdx;
            setDragUnitIdx(null);
            setDragSingleUidForGroup(null);
            if (from !== context.unitIdx) {
              onUpdateDraft((prev) => moveTopLevelUnit(prev, from, context.unitIdx));
            }
          } else if (
            context.kind === 'grouped' &&
            dragInGroupRef &&
            dragInGroupRef.groupId === context.groupId
          ) {
            e.preventDefault();
            e.stopPropagation();
            const from = dragInGroupRef.localIdx;
            setDragInGroupRef(null);
            setDragSingleUidForGroup(null);
            if (from !== context.localIdx) {
              onUpdateDraft((prev) =>
                reorderItemInGroup(prev, context.groupId, from, context.localIdx),
              );
            }
          }
        }}
        onDragEnd={() => {
          setDragUnitIdx(null);
          setDragSingleUidForGroup(null);
          setDragInGroupRef(null);
        }}
        onDoubleClick={(e) => {
          // Ignore double-clicks originating from buttons, checkboxes, or selects
          const target = e.target as HTMLElement;
          if (target.closest('button, input, select')) return;
          togglePromptPreview(item.uid);
        }}
        title="Double-click để bật/tắt nội dung câu hỏi"
        className={`rounded-xl border transition-colors select-none ${
          isSelected
            ? 'border-blue-400 bg-blue-50/40'
            : 'border-slate-200 bg-white hover:border-slate-300'
        }`}
      >
        {/* Ultra-compact Characteristic Row */}
        <div className="px-3 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={() => toggleSelectUid(item.uid)}
              aria-label={`Chọn câu #${globalNumber}`}
              className="w-4 h-4 accent-blue-600 rounded cursor-pointer shrink-0"
            />
            <span
              className="text-slate-400 cursor-grab active:cursor-grabbing shrink-0"
              title="Kéo-thả sắp xếp vị trí"
            >
              <GripVertical className="w-4 h-4" />
            </span>
            <span className="px-2 py-0.5 rounded-md bg-slate-900 text-white font-mono text-xs font-bold tabular-nums shrink-0">
              #{globalNumber}
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-bold border inline-flex items-center gap-1 shrink-0 ${pieceColor.badgeBg} ${pieceColor.badgeText} ${pieceColor.badgeBorder}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${pieceColor.dot}`} />
              <span>{pieceCode}</span>
            </span>
            <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-800 font-mono text-[11px] font-bold shrink-0">
              {item.question.domainId}·{item.question.objectiveId}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-semibold shrink-0">
              {shortType}
            </span>
            <span
              className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold shrink-0 ${diffMeta.badgeClass}`}
            >
              {diffMeta.label}
            </span>
            {isDup && (
              <span className="px-1.5 py-0.5 rounded bg-amber-100 border border-amber-300 text-amber-800 text-[10px] font-bold inline-flex items-center gap-1 shrink-0">
                <AlertTriangle className="w-3 h-3" />
                <span>Trùng</span>
              </span>
            )}
          </div>

          {/* Right compact controls */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => togglePromptPreview(item.uid)}
              title={
                isPromptOpen
                  ? 'Ẩn nội dung câu hỏi'
                  : 'Xem nội dung câu hỏi (hoặc Double-click thẻ)'
              }
              className={`p-1.5 rounded-lg border text-xs cursor-pointer ${
                isPromptOpen
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {isPromptOpen ? (
                <EyeOff className="w-3.5 h-3.5" />
              ) : (
                <Eye className="w-3.5 h-3.5" />
              )}
            </button>

            {context.kind === 'single' && draft.groups.length > 0 && (
              <select
                value=""
                onChange={(e) => {
                  const targetGrpId = e.target.value;
                  if (targetGrpId) {
                    onUpdateDraft((prev) =>
                      assignItemToGroup(prev, item.uid, targetGrpId),
                    );
                  }
                }}
                aria-label={`Đưa câu #${globalNumber} vào nhóm`}
                className="min-h-[28px] px-1.5 py-0.5 rounded-lg border border-slate-300 bg-white text-[11px] font-semibold text-slate-800 cursor-pointer"
              >
                <option value="">+ Nhóm</option>
                {draft.groups.map((g) => (
                  <option key={g.groupId} value={g.groupId}>
                    {g.name}
                  </option>
                ))}
              </select>
            )}

            {context.kind === 'grouped' && (
              <button
                type="button"
                onClick={() =>
                  onUpdateDraft((prev) => removeItemFromGroup(prev, item.uid))
                }
                title="Tách câu này ra khỏi nhóm"
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-800 cursor-pointer"
              >
                <Unlink className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              disabled={
                context.kind === 'single'
                  ? context.unitIdx === 0
                  : context.localIdx === 0
              }
              onClick={() => {
                if (context.kind === 'single') {
                  onUpdateDraft((prev) =>
                    moveTopLevelUnit(prev, context.unitIdx, context.unitIdx - 1),
                  );
                } else {
                  onUpdateDraft((prev) =>
                    reorderItemInGroup(
                      prev,
                      context.groupId,
                      context.localIdx,
                      context.localIdx - 1,
                    ),
                  );
                }
              }}
              title="Đưa lên"
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              disabled={
                context.kind === 'single'
                  ? context.unitIdx === context.totalUnits - 1
                  : context.localIdx === context.groupSize - 1
              }
              onClick={() => {
                if (context.kind === 'single') {
                  onUpdateDraft((prev) =>
                    moveTopLevelUnit(prev, context.unitIdx, context.unitIdx + 1),
                  );
                } else {
                  onUpdateDraft((prev) =>
                    reorderItemInGroup(
                      prev,
                      context.groupId,
                      context.localIdx,
                      context.localIdx + 1,
                    ),
                  );
                }
              }}
              title="Đưa xuống"
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 cursor-pointer"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onUpdateDraft((prev) => removeItem(prev, item.uid))}
              title="Xóa câu này"
              className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Double-click Revealed Prompt Preview */}
        {isPromptOpen && (
          <div className="px-3 pb-2.5 pt-1 border-t border-slate-100 bg-slate-50/80 rounded-b-xl select-text">
            <p className="text-xs text-slate-900 leading-relaxed font-medium">
              {item.question.prompt}
            </p>
            {item.question.instruction && (
              <p className="text-[11px] text-slate-500 italic mt-0.5">
                {item.question.instruction}
              </p>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs p-3 sm:p-5 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inner-matrix-modal-title"
    >
      <div className="w-full max-w-6xl h-[90vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Modal Header */}
        <header className="px-5 py-4 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="inner-matrix-modal-title"
                className="text-base font-bold text-slate-900"
              >
                Lớp trong · Sắp xếp &amp; Ghép nhóm chi tiết
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                <strong>{draft.items.length}</strong> câu ·{' '}
                <strong>{draft.groups.length}</strong> nhóm ·{' '}
                <strong>{draft.blocks.length}</strong> mảnh nguồn (Double-click vào
                thẻ bất kỳ để xem nội dung câu)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Xong &amp; Đóng</span>
          </button>
        </header>

        {/* Sticky Toolbar: Grouping + Inner Randomizers */}
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50/90 space-y-2.5 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Selection -> Group controls OR 1-click Auto-group */}
            {validSelectedUids.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2 bg-blue-50 border border-blue-200 rounded-xl px-3 py-1.5">
                <span className="text-xs font-bold text-blue-900 tabular-nums">
                  Đã chọn {validSelectedUids.length} câu:
                </span>
                <input
                  type="text"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder={`Tên nhóm (vd: Nhóm ${draft.groups.length + 1})`}
                  aria-label="Tên nhóm mới"
                  className="min-h-[32px] px-2.5 py-1 rounded-lg border border-blue-300 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={handleCreateGroup}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                  <span>Ghép thành nhóm</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedUids([])}
                  className="px-2 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-medium cursor-pointer"
                >
                  Bỏ chọn
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mr-1">
                  Gom nhóm nhanh:
                </span>
                <button
                  type="button"
                  disabled={draft.items.length === 0}
                  onClick={() => {
                    onUpdateDraft((prev) => autoGroupItemsBy(prev, 'domain'));
                    onNotify('Đã gom các câu theo từng Domain.', 'info');
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 disabled:opacity-40 text-slate-800 text-xs font-semibold cursor-pointer"
                >
                  Theo Domain
                </button>
                <button
                  type="button"
                  disabled={draft.items.length === 0}
                  onClick={() => {
                    onUpdateDraft((prev) => autoGroupItemsBy(prev, 'type'));
                    onNotify('Đã gom các câu theo từng Dạng câu hỏi.', 'info');
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 disabled:opacity-40 text-slate-800 text-xs font-semibold cursor-pointer"
                >
                  Theo Dạng câu
                </button>
                <button
                  type="button"
                  disabled={draft.items.length === 0}
                  onClick={() => {
                    onUpdateDraft((prev) => autoGroupItemsBy(prev, 'block'));
                    onNotify('Đã gom các câu theo từng Mảnh nguồn (M1, M2...).', 'info');
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 disabled:opacity-40 text-slate-800 text-xs font-semibold cursor-pointer"
                >
                  Theo Mảnh (M1..)
                </button>
              </div>
            )}

            {/* Inner Randomizers */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={draft.items.length <= 1}
                onClick={() => {
                  onUpdateDraft((prev) => shufflePreservingGroups(prev, true));
                  onNotify(
                    'Đã xáo trộn thứ tự các Nhóm & câu bên trong nhưng vẫn giữ nguyên từng Nhóm!',
                    'success',
                  );
                }}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Dices className="w-3.5 h-3.5" />
                <span>Xáo trộn giữ Nhóm</span>
              </button>
              <button
                type="button"
                disabled={draft.items.length <= 1}
                onClick={() => {
                  onUpdateDraft((prev) => shuffleAllFlat(prev));
                  onNotify(
                    'Đã rã nhóm và xáo trộn tung toàn bộ câu hỏi!',
                    'info',
                  );
                }}
                className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 disabled:opacity-40 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5 text-indigo-600" />
                <span>Xáo trộn tung toàn bộ</span>
              </button>
              {draft.hasCrossBlockOrder && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdateDraft((prev) => regroupItemsByBlocks(prev));
                    onNotify(
                      'Đã gom câu hỏi trở lại theo đúng thứ tự Khối ngoài.',
                      'info',
                    );
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Gom lại theo Khối ngoài
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Scrollable Board Body */}
        <div className="flex-1 overflow-y-auto p-5 bg-slate-100/60 space-y-2.5">
          {units.length === 0 ? (
            <div className="p-12 text-center rounded-2xl border-2 border-dashed border-slate-300 bg-white text-sm text-slate-500">
              Chưa có câu hỏi nào trên bàn Sandbox để sắp xếp.
            </div>
          ) : (
            units.map((unit, unitIdx) => {
              if (unit.kind === 'single') {
                return renderCharacteristicTile(unit.item, unit.startIndex + 1, {
                  kind: 'single',
                  unitIdx,
                  totalUnits: units.length,
                });
              }

              const grp = unit.group;
              const grpColor =
                SANDBOX_BLOCK_COLORS[
                  grp.colorIndex % SANDBOX_BLOCK_COLORS.length
                ];
              const startNum = unit.startIndex + 1;
              const endNum = unit.startIndex + unit.items.length;

              return (
                <div
                  key={grp.groupId}
                  draggable
                  onDragStart={(e) => {
                    setDragUnitIdx(unitIdx);
                    setDragSingleUidForGroup(null);
                    setDragInGroupRef(null);
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                  onDragOver={(e) => {
                    if (dragUnitIdx !== null || dragSingleUidForGroup !== null) {
                      e.preventDefault();
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (
                      dragSingleUidForGroup &&
                      dragInGroupRef?.groupId !== grp.groupId
                    ) {
                      // Drop a standalone/other-group item into this group
                      const dropUid = dragSingleUidForGroup;
                      setDragSingleUidForGroup(null);
                      setDragUnitIdx(null);
                      setDragInGroupRef(null);
                      onUpdateDraft((prev) =>
                        assignItemToGroup(prev, dropUid, grp.groupId),
                      );
                      return;
                    }
                    if (dragUnitIdx !== null && dragUnitIdx !== unitIdx) {
                      const from = dragUnitIdx;
                      setDragUnitIdx(null);
                      setDragSingleUidForGroup(null);
                      onUpdateDraft((prev) => moveTopLevelUnit(prev, from, unitIdx));
                    }
                  }}
                  onDragEnd={() => {
                    setDragUnitIdx(null);
                    setDragSingleUidForGroup(null);
                    setDragInGroupRef(null);
                  }}
                  className={`rounded-2xl border-2 ${grpColor.badgeBorder} bg-white shadow-2xs overflow-hidden ${
                    dragUnitIdx === unitIdx ? 'opacity-60 ring-2 ring-blue-400' : ''
                  }`}
                >
                  {/* Group Header */}
                  <div
                    className={`px-3.5 py-2.5 ${grpColor.badgeBg} border-b ${grpColor.badgeBorder} flex flex-wrap items-center justify-between gap-2`}
                  >
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span
                        className="text-slate-500 cursor-grab active:cursor-grabbing shrink-0"
                        title="Kéo cả cụm Nhóm này tới vị trí khác"
                      >
                        <GripVertical className="w-4 h-4" />
                      </span>
                      <span className={`w-2.5 h-2.5 rounded-full ${grpColor.dot}`} />

                      {editingGroupId === grp.groupId ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            value={editingGroupDraft}
                            onChange={(e) => setEditingGroupDraft(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                onUpdateDraft((prev) =>
                                  renameQuestionGroup(
                                    prev,
                                    grp.groupId,
                                    editingGroupDraft,
                                  ),
                                );
                                setEditingGroupId(null);
                              }
                            }}
                            autoFocus
                            className="min-h-[28px] px-2 py-0.5 rounded-md border border-slate-300 bg-white text-xs font-bold text-slate-900"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateDraft((prev) =>
                                renameQuestionGroup(
                                  prev,
                                  grp.groupId,
                                  editingGroupDraft,
                                ),
                              );
                              setEditingGroupId(null);
                            }}
                            className="p-1 rounded bg-blue-600 text-white cursor-pointer"
                          >
                            <Check className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingGroupId(null)}
                            className="p-1 rounded bg-white border border-slate-300 text-slate-600 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingGroupId(grp.groupId);
                            setEditingGroupDraft(grp.name);
                          }}
                          className={`text-xs font-bold ${grpColor.badgeText} inline-flex items-center gap-1 hover:underline cursor-pointer`}
                          title="Bấm để đổi tên nhóm"
                        >
                          <span>{grp.name}</span>
                          <Pencil className="w-3 h-3 opacity-60" />
                        </button>
                      )}

                      <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-bold text-slate-800 tabular-nums">
                        {unit.items.length} câu (#{startNum}
                        {endNum > startNum ? `–#${endNum}` : ''})
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateDraft((prev) =>
                            shuffleItemsInGroup(prev, grp.groupId),
                          )
                        }
                        title="Xáo trộn câu bên trong nhóm này"
                        className="px-2 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Shuffle className="w-3 h-3 text-indigo-600" />
                        <span>Xáo nhóm</span>
                      </button>

                      <button
                        type="button"
                        disabled={unitIdx === 0}
                        onClick={() =>
                          onUpdateDraft((prev) =>
                            moveTopLevelUnit(prev, unitIdx, unitIdx - 1),
                          )
                        }
                        title="Đưa cả nhóm lên"
                        className="p-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 disabled:opacity-40 text-slate-700 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={unitIdx === units.length - 1}
                        onClick={() =>
                          onUpdateDraft((prev) =>
                            moveTopLevelUnit(prev, unitIdx, unitIdx + 1),
                          )
                        }
                        title="Đưa cả nhóm xuống"
                        className="p-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 disabled:opacity-40 text-slate-700 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onUpdateDraft((prev) =>
                            toggleGroupCollapsed(prev, grp.groupId),
                          )
                        }
                        title={grp.collapsed ? 'Mở rộng nhóm' : 'Thu gọn nhóm'}
                        className="p-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 cursor-pointer"
                      >
                        {grp.collapsed ? (
                          <ChevronRight className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onUpdateDraft((prev) =>
                            ungroupQuestions(prev, grp.groupId),
                          );
                          onNotify(`Đã rã "${grp.name}" thành các câu lẻ.`, 'info');
                        }}
                        title="Rã nhóm thành các câu lẻ"
                        className="px-2 py-1 rounded-lg bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-300 text-rose-700 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Ungroup className="w-3 h-3" />
                        <span>Rã nhóm</span>
                      </button>
                    </div>
                  </div>

                  {/* Group Member Tiles */}
                  {!grp.collapsed && (
                    <div className="p-2.5 space-y-1.5 bg-slate-50/50">
                      {unit.items.map((memberItem, localIdx) =>
                        renderCharacteristicTile(
                          memberItem,
                          unit.startIndex + localIdx + 1,
                          {
                            kind: 'grouped',
                            groupId: grp.groupId,
                            localIdx,
                            groupSize: unit.items.length,
                          },
                        ),
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
