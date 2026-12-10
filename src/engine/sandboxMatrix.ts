import type { ExamDeck, ExamQuestion, ExamTrack, QuestionType } from '../types/exam';
import { MAX_QUESTIONS_PER_DECK, validateExamDeck } from './validator';

export const SHORT_TYPE_LABELS: Record<QuestionType, string> = {
  single_choice: 'Single',
  multiple_choice: 'Multi',
  matrix_tf: 'T/F',
  sequencing: 'Seq',
  matching: 'Match',
  hotspot_table: 'Hotspot',
  dropdown_fill: 'Dropdown',
};

export const DIFFICULTY_META: Record<
  'easy' | 'medium' | 'hard',
  { label: string; badgeClass: string }
> = {
  easy: {
    label: 'Dễ',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  medium: {
    label: 'Vừa',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  hard: {
    label: 'Khó',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
  },
};

export interface SandboxBlockColor {
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  leftAccent: string;
  dot: string;
}

export const SANDBOX_BLOCK_COLORS: SandboxBlockColor[] = [
  {
    badgeBg: 'bg-blue-50',
    badgeText: 'text-blue-800',
    badgeBorder: 'border-blue-200',
    leftAccent: 'border-l-blue-600',
    dot: 'bg-blue-600',
  },
  {
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-800',
    badgeBorder: 'border-emerald-200',
    leftAccent: 'border-l-emerald-600',
    dot: 'bg-emerald-600',
  },
  {
    badgeBg: 'bg-indigo-50',
    badgeText: 'text-indigo-800',
    badgeBorder: 'border-indigo-200',
    leftAccent: 'border-l-indigo-600',
    dot: 'bg-indigo-600',
  },
  {
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-800',
    badgeBorder: 'border-amber-200',
    leftAccent: 'border-l-amber-600',
    dot: 'bg-amber-600',
  },
  {
    badgeBg: 'bg-rose-50',
    badgeText: 'text-rose-800',
    badgeBorder: 'border-rose-200',
    leftAccent: 'border-l-rose-600',
    dot: 'bg-rose-600',
  },
  {
    badgeBg: 'bg-cyan-50',
    badgeText: 'text-cyan-800',
    badgeBorder: 'border-cyan-200',
    leftAccent: 'border-l-cyan-600',
    dot: 'bg-cyan-600',
  },
  {
    badgeBg: 'bg-violet-50',
    badgeText: 'text-violet-800',
    badgeBorder: 'border-violet-200',
    leftAccent: 'border-l-violet-600',
    dot: 'bg-violet-600',
  },
  {
    badgeBg: 'bg-teal-50',
    badgeText: 'text-teal-800',
    badgeBorder: 'border-teal-200',
    leftAccent: 'border-l-teal-600',
    dot: 'bg-teal-600',
  },
];

export interface SandboxBlock {
  blockId: string;
  sourceDeckId: string;
  sourceTitle: string;
  sourceTrack: ExamTrack;
  colorIndex: number;
  mode: 'all' | 'sample';
  sampleCount: number;
  expanded: boolean;
}

export interface SandboxGroup {
  groupId: string;
  name: string;
  colorIndex: number;
  collapsed: boolean;
}

export interface SandboxItem {
  uid: string;
  blockId: string;
  sourceDeckId: string;
  sourceTitle: string;
  colorIndex: number;
  groupId?: string;
  question: ExamQuestion;
}

export type SandboxUnit =
  | {
      kind: 'group';
      group: SandboxGroup;
      items: SandboxItem[];
      startIndex: number;
    }
  | {
      kind: 'single';
      item: SandboxItem;
      startIndex: number;
    };

export interface SandboxDraftState {
  blocks: SandboxBlock[];
  groups: SandboxGroup[];
  items: SandboxItem[];
  hasCrossBlockOrder: boolean;
  title: string;
  description: string;
  track: ExamTrack | 'AUTO';
  durationMinutes: number;
  passScore: number;
}

let uidCounter = 0;

function nextId(prefix: string): string {
  uidCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${uidCounter.toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

function cloneQuestion(question: ExamQuestion): ExamQuestion {
  return JSON.parse(JSON.stringify(question)) as ExamQuestion;
}

function shuffleList<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function clampIndex(idx: number, length: number): number {
  if (length <= 0) return 0;
  return Math.max(0, Math.min(length - 1, idx));
}

function moveArrayElement<T>(list: readonly T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    fromIndex >= list.length ||
    toIndex < 0 ||
    toIndex >= list.length ||
    fromIndex === toIndex
  ) {
    return [...list];
  }
  const copy = [...list];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

function makeSandboxItem(block: SandboxBlock, question: ExamQuestion): SandboxItem {
  return {
    uid: nextId('sb-q'),
    blockId: block.blockId,
    sourceDeckId: block.sourceDeckId,
    sourceTitle: block.sourceTitle,
    colorIndex: block.colorIndex,
    question: cloneQuestion(question),
  };
}

/**
 * Checks whether items are currently grouped strictly in the same block sequence
 * as `blocks` (ignoring empty blocks).
 */
export function areItemsAlignedWithBlocks(
  blocks: readonly SandboxBlock[],
  items: readonly SandboxItem[],
): boolean {
  if (items.length <= 1 || blocks.length <= 1) return true;
  const blockOrderIndex = new Map<string, number>();
  blocks.forEach((b, idx) => blockOrderIndex.set(b.blockId, idx));

  let maxSeenIdx = -1;
  for (const item of items) {
    const bIdx = blockOrderIndex.get(item.blockId);
    if (bIdx === undefined) return false;
    if (bIdx < maxSeenIdx) {
      return false;
    }
    if (bIdx > maxSeenIdx) {
      maxSeenIdx = bIdx;
    }
  }
  return true;
}

function pruneGroups(
  groups: readonly SandboxGroup[],
  items: readonly SandboxItem[],
): SandboxGroup[] {
  const activeGroupIds = new Set<string>();
  for (const it of items) {
    if (it.groupId) activeGroupIds.add(it.groupId);
  }
  return groups.filter((g) => activeGroupIds.has(g.groupId));
}

export function createEmptySandboxState(): SandboxDraftState {
  return {
    blocks: [],
    groups: [],
    items: [],
    hasCrossBlockOrder: false,
    title: 'Bộ đề ghép từ Ma trận Sandbox',
    description: 'Tổ hợp đề được lắp ghép tự do từ các mảnh nhỏ.',
    track: 'AUTO',
    durationMinutes: 50,
    passScore: 700,
  };
}

export function addDeckBlock(
  state: SandboxDraftState,
  deck: ExamDeck,
): SandboxDraftState {
  const blockId = nextId('sb-blk');
  const nextColorIndex = state.blocks.length % SANDBOX_BLOCK_COLORS.length;
  const block: SandboxBlock = {
    blockId,
    sourceDeckId: deck.id,
    sourceTitle: deck.title,
    sourceTrack: deck.track,
    colorIndex: nextColorIndex,
    mode: 'all',
    sampleCount: Math.max(1, deck.questions.length),
    expanded: false,
  };
  const appendedItems = deck.questions.map((q) => makeSandboxItem(block, q));
  const nextBlocks = [...state.blocks, block];
  const nextItems = [...state.items, ...appendedItems];

  return {
    ...state,
    blocks: nextBlocks,
    items: nextItems,
    hasCrossBlockOrder: state.hasCrossBlockOrder
      ? !areItemsAlignedWithBlocks(nextBlocks, nextItems)
      : false,
  };
}

export function removeDeckBlock(
  state: SandboxDraftState,
  blockId: string,
): SandboxDraftState {
  const nextBlocks = state.blocks.filter((b) => b.blockId !== blockId);
  const nextItems = state.items.filter((it) => it.blockId !== blockId);
  return {
    ...state,
    blocks: nextBlocks,
    groups: pruneGroups(state.groups ?? [], nextItems),
    items: nextItems,
    hasCrossBlockOrder: state.hasCrossBlockOrder
      ? !areItemsAlignedWithBlocks(nextBlocks, nextItems)
      : false,
  };
}

export function toggleBlockExpanded(
  state: SandboxDraftState,
  blockId: string,
): SandboxDraftState {
  return {
    ...state,
    blocks: state.blocks.map((b) =>
      b.blockId === blockId ? { ...b, expanded: !b.expanded } : b,
    ),
  };
}

export function setAllBlocksExpanded(
  state: SandboxDraftState,
  expanded: boolean,
): SandboxDraftState {
  return {
    ...state,
    blocks: state.blocks.map((b) => ({ ...b, expanded })),
  };
}

/**
 * Reorders blocks in Outer layer.
 * Continuous 2-layer priority:
 * - If items have not been cross-block reordered yet (`!state.hasCrossBlockOrder`),
 *   moving a block automatically carries its inner items in their exact internal order.
 * - If user explicitly mixed/dragged questions across block boundaries in Inner layer
 *   (`state.hasCrossBlockOrder`), inner question priority order is preserved intact.
 */
export function reorderBlocks(
  state: SandboxDraftState,
  fromIndex: number,
  toIndex: number,
): SandboxDraftState {
  if (
    fromIndex < 0 ||
    fromIndex >= state.blocks.length ||
    toIndex < 0 ||
    toIndex >= state.blocks.length ||
    fromIndex === toIndex
  ) {
    return state;
  }

  const nextBlocks = moveArrayElement(state.blocks, fromIndex, toIndex);
  if (state.hasCrossBlockOrder) {
    return {
      ...state,
      blocks: nextBlocks,
    };
  }

  const byBlock = new Map<string, SandboxItem[]>();
  for (const b of nextBlocks) byBlock.set(b.blockId, []);
  for (const it of state.items) {
    const bucket = byBlock.get(it.blockId);
    if (bucket) bucket.push(it);
  }
  const nextItems: SandboxItem[] = [];
  for (const b of nextBlocks) {
    const bucket = byBlock.get(b.blockId);
    if (bucket) nextItems.push(...bucket);
  }

  return {
    ...state,
    blocks: nextBlocks,
    items: nextItems,
    hasCrossBlockOrder: false,
  };
}

export function regroupItemsByBlocks(
  state: SandboxDraftState,
): SandboxDraftState {
  const byBlock = new Map<string, SandboxItem[]>();
  for (const b of state.blocks) byBlock.set(b.blockId, []);
  const orphans: SandboxItem[] = [];

  for (const it of state.items) {
    const bucket = byBlock.get(it.blockId);
    if (bucket) {
      bucket.push(it);
    } else {
      orphans.push(it);
    }
  }

  const nextItems: SandboxItem[] = [];
  for (const b of state.blocks) {
    const bucket = byBlock.get(b.blockId);
    if (bucket) nextItems.push(...bucket);
  }
  nextItems.push(...orphans);

  return {
    ...state,
    items: nextItems,
    hasCrossBlockOrder: false,
  };
}

export function updateBlockSelection(
  state: SandboxDraftState,
  blockId: string,
  mode: 'all' | 'sample',
  sampleCount: number,
  sourceDeck: ExamDeck,
): SandboxDraftState {
  const block = state.blocks.find((b) => b.blockId === blockId);
  if (!block) return state;

  const totalAvailable = sourceDeck.questions.length;
  const clampedCount =
    totalAvailable === 0
      ? 0
      : Math.max(1, Math.min(totalAvailable, Math.floor(sampleCount) || 1));

  const chosenQuestions =
    mode === 'all'
      ? sourceDeck.questions
      : shuffleList(sourceDeck.questions).slice(0, clampedCount);

  const replacementItems = chosenQuestions.map((q) => makeSandboxItem(block, q));

  const nextBlocks = state.blocks.map((b) =>
    b.blockId === blockId
      ? {
          ...b,
          mode,
          sampleCount: mode === 'all' ? Math.max(1, totalAvailable) : clampedCount,
        }
      : b,
  );

  // Replace this block's items cleanly: insert at the first index of this block (or end if 0 existed)
  const firstOldIndex = state.items.findIndex((it) => it.blockId === blockId);
  const remainingWithoutBlock = state.items.filter((it) => it.blockId !== blockId);

  let nextItems: SandboxItem[];
  if (!state.hasCrossBlockOrder) {
    // Rebuild cleanly in block sequence while preserving other blocks' internal item orders
    const byBlock = new Map<string, SandboxItem[]>();
    for (const b of nextBlocks) byBlock.set(b.blockId, []);
    for (const it of remainingWithoutBlock) {
      byBlock.get(it.blockId)?.push(it);
    }
    byBlock.set(blockId, replacementItems);

    nextItems = [];
    for (const b of nextBlocks) {
      const bucket = byBlock.get(b.blockId);
      if (bucket) nextItems.push(...bucket);
    }
  } else if (firstOldIndex >= 0) {
    const insertAt = Math.min(firstOldIndex, remainingWithoutBlock.length);
    nextItems = [
      ...remainingWithoutBlock.slice(0, insertAt),
      ...replacementItems,
      ...remainingWithoutBlock.slice(insertAt),
    ];
  } else {
    nextItems = [...remainingWithoutBlock, ...replacementItems];
  }

  return {
    ...state,
    blocks: nextBlocks,
    items: nextItems,
    hasCrossBlockOrder: state.hasCrossBlockOrder
      ? !areItemsAlignedWithBlocks(nextBlocks, nextItems)
      : false,
  };
}

export function shuffleBlockQuestions(
  state: SandboxDraftState,
  blockId: string,
): SandboxDraftState {
  const blockSlots: number[] = [];
  const blockItems: SandboxItem[] = [];

  state.items.forEach((it, idx) => {
    if (it.blockId === blockId) {
      blockSlots.push(idx);
      blockItems.push(it);
    }
  });

  if (blockItems.length <= 1) return state;

  const shuffled = shuffleList(blockItems);
  const nextItems = [...state.items];
  blockSlots.forEach((slotIdx, i) => {
    nextItems[slotIdx] = shuffled[i];
  });

  return {
    ...state,
    items: nextItems,
  };
}

export function moveItemGlobally(
  state: SandboxDraftState,
  fromIndex: number,
  toIndex: number,
): SandboxDraftState {
  if (
    fromIndex < 0 ||
    fromIndex >= state.items.length ||
    toIndex < 0 ||
    toIndex >= state.items.length ||
    fromIndex === toIndex
  ) {
    return state;
  }
  const nextItems = moveArrayElement(state.items, fromIndex, toIndex);
  const stillAligned = areItemsAlignedWithBlocks(state.blocks, nextItems);
  return {
    ...state,
    items: nextItems,
    hasCrossBlockOrder: !stillAligned,
  };
}

export function reorderItemInBlock(
  state: SandboxDraftState,
  blockId: string,
  fromLocalIndex: number,
  toLocalIndex: number,
): SandboxDraftState {
  const indices: number[] = [];
  const subset: SandboxItem[] = [];
  state.items.forEach((it, idx) => {
    if (it.blockId === blockId) {
      indices.push(idx);
      subset.push(it);
    }
  });

  if (
    fromLocalIndex < 0 ||
    fromLocalIndex >= subset.length ||
    toLocalIndex < 0 ||
    toLocalIndex >= subset.length ||
    fromLocalIndex === toLocalIndex
  ) {
    return state;
  }

  const reorderedSubset = moveArrayElement(subset, fromLocalIndex, toLocalIndex);
  const nextItems = [...state.items];
  indices.forEach((globalIdx, i) => {
    nextItems[globalIdx] = reorderedSubset[i];
  });

  return {
    ...state,
    items: nextItems,
    hasCrossBlockOrder: state.hasCrossBlockOrder
      ? !areItemsAlignedWithBlocks(state.blocks, nextItems)
      : false,
  };
}

export function removeItem(
  state: SandboxDraftState,
  uid: string,
): SandboxDraftState {
  const nextItems = state.items.filter((it) => it.uid !== uid);
  return {
    ...state,
    groups: pruneGroups(state.groups ?? [], nextItems),
    items: nextItems,
    hasCrossBlockOrder: state.hasCrossBlockOrder
      ? !areItemsAlignedWithBlocks(state.blocks, nextItems)
      : false,
  };
}

export function addSingleQuestion(
  state: SandboxDraftState,
  deck: ExamDeck,
  question: ExamQuestion,
): SandboxDraftState {
  const existingBlock = state.blocks.find((b) => b.sourceDeckId === deck.id);
  if (existingBlock) {
    const newItem = makeSandboxItem(existingBlock, question);
    if (!state.hasCrossBlockOrder) {
      // Insert right after the last item belonging to existingBlock so block continuity holds
      let lastIdx = -1;
      state.items.forEach((it, idx) => {
        if (it.blockId === existingBlock.blockId) lastIdx = idx;
      });
      if (lastIdx >= 0) {
        const nextItems = [
          ...state.items.slice(0, lastIdx + 1),
          newItem,
          ...state.items.slice(lastIdx + 1),
        ];
        return {
          ...state,
          items: nextItems,
        };
      }
    }
    return {
      ...state,
      items: [...state.items, newItem],
    };
  }

  const blockId = nextId('sb-blk');
  const nextColorIndex = state.blocks.length % SANDBOX_BLOCK_COLORS.length;
  const newBlock: SandboxBlock = {
    blockId,
    sourceDeckId: deck.id,
    sourceTitle: deck.title,
    sourceTrack: deck.track,
    colorIndex: nextColorIndex,
    mode: 'sample',
    sampleCount: 1,
    expanded: true,
  };
  const newItem = makeSandboxItem(newBlock, question);
  return {
    ...state,
    blocks: [...state.blocks, newBlock],
    items: [...state.items, newItem],
    hasCrossBlockOrder: state.hasCrossBlockOrder
      ? !areItemsAlignedWithBlocks([...state.blocks, newBlock], [...state.items, newItem])
      : false,
  };
}

export function shuffleAllItems(state: SandboxDraftState): SandboxDraftState {
  if (state.items.length <= 1) return state;
  const shuffled = shuffleList(state.items);
  return {
    ...state,
    items: shuffled,
    hasCrossBlockOrder: !areItemsAlignedWithBlocks(state.blocks, shuffled),
  };
}

export function rerollSandboxCombination(
  state: SandboxDraftState,
  decksById: ReadonlyMap<string, ExamDeck>,
  shuffleGlobally = false,
): SandboxDraftState {
  let nextItems: SandboxItem[] = [];

  for (const block of state.blocks) {
    const sourceDeck = decksById.get(block.sourceDeckId);
    if (!sourceDeck || sourceDeck.questions.length === 0) {
      const existingForBlock = state.items.filter((it) => it.blockId === block.blockId);
      nextItems.push(...shuffleList(existingForBlock));
      continue;
    }

    const pool = shuffleList(sourceDeck.questions);
    const chosen =
      block.mode === 'sample'
        ? pool.slice(0, clampIndex(block.sampleCount - 1, pool.length) + 1)
        : pool;

    nextItems.push(...chosen.map((q) => makeSandboxItem(block, q)));
  }

  if (shuffleGlobally) {
    nextItems = shuffleList(nextItems);
  }

  return {
    ...state,
    groups: [],
    items: nextItems,
    hasCrossBlockOrder: !areItemsAlignedWithBlocks(state.blocks, nextItems),
  };
}

export function trimItemsToLimit(
  state: SandboxDraftState,
  limit = MAX_QUESTIONS_PER_DECK,
): SandboxDraftState {
  if (state.items.length <= limit) return state;
  const sliced = state.items.slice(0, Math.max(1, limit));
  return {
    ...state,
    groups: pruneGroups(state.groups ?? [], sliced),
    items: sliced,
    hasCrossBlockOrder: state.hasCrossBlockOrder
      ? !areItemsAlignedWithBlocks(state.blocks, sliced)
      : false,
  };
}

function normalizePromptSignature(prompt: string): string {
  return prompt
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .trim();
}

/**
 * Returns the UIDs of duplicate questions (second and subsequent occurrences
 * matching an earlier normalized prompt).
 */
export function detectDuplicateItemUids(
  items: readonly SandboxItem[],
): Set<string> {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const item of items) {
    const sig = normalizePromptSignature(item.question.prompt || '');
    if (!sig) continue;
    if (seen.has(sig)) {
      duplicates.add(item.uid);
    } else {
      seen.add(sig);
    }
  }
  return duplicates;
}

export function deduplicateItems(state: SandboxDraftState): SandboxDraftState {
  const dupUids = detectDuplicateItemUids(state.items);
  if (dupUids.size === 0) return state;
  const nextItems = state.items.filter((it) => !dupUids.has(it.uid));
  return {
    ...state,
    groups: pruneGroups(state.groups ?? [], nextItems),
    items: nextItems,
    hasCrossBlockOrder: state.hasCrossBlockOrder
      ? !areItemsAlignedWithBlocks(state.blocks, nextItems)
      : false,
  };
}

// ============================================================================
// Question Grouping & Dual-Layer (Outer + Inner) Randomization
// ============================================================================

function rebuildItemsByBlockOrder(
  blocks: readonly SandboxBlock[],
  items: readonly SandboxItem[],
): SandboxItem[] {
  const byBlock = new Map<string, SandboxItem[]>();
  for (const b of blocks) byBlock.set(b.blockId, []);
  const orphans: SandboxItem[] = [];
  for (const it of items) {
    const bucket = byBlock.get(it.blockId);
    if (bucket) bucket.push(it);
    else orphans.push(it);
  }
  const result: SandboxItem[] = [];
  for (const b of blocks) {
    const bucket = byBlock.get(b.blockId);
    if (bucket) result.push(...bucket);
  }
  result.push(...orphans);
  return result;
}

/**
 * Splits `state.items` into top-level render/drag units: contiguous `group` slices
 * and standalone `single` items, preserving exact global item indices.
 */
export function getSandboxUnits(state: SandboxDraftState): SandboxUnit[] {
  const groupMap = new Map<string, SandboxGroup>();
  for (const g of state.groups ?? []) {
    groupMap.set(g.groupId, g);
  }

  const units: SandboxUnit[] = [];
  let idx = 0;

  while (idx < state.items.length) {
    const current = state.items[idx];
    const gDef = current.groupId ? groupMap.get(current.groupId) : undefined;
    if (!gDef) {
      units.push({
        kind: 'single',
        item: current,
        startIndex: idx,
      });
      idx += 1;
      continue;
    }

    const groupItems: SandboxItem[] = [current];
    let endIdx = idx + 1;
    while (
      endIdx < state.items.length &&
      state.items[endIdx].groupId === gDef.groupId
    ) {
      groupItems.push(state.items[endIdx]);
      endIdx += 1;
    }

    units.push({
      kind: 'group',
      group: gDef,
      items: groupItems,
      startIndex: idx,
    });
    idx = endIdx;
  }

  return units;
}

function flattenUnits(units: readonly SandboxUnit[]): SandboxItem[] {
  const result: SandboxItem[] = [];
  for (const u of units) {
    if (u.kind === 'group') {
      result.push(...u.items);
    } else {
      result.push(u.item);
    }
  }
  return result;
}

/**
 * Randomly shuffles Outer block sequence.
 * Honors continuous 2-layer priority: if `!state.hasCrossBlockOrder`, items follow
 * the new block order; if `state.hasCrossBlockOrder`, custom Inner order stays intact.
 */
export function shuffleBlocksOrder(state: SandboxDraftState): SandboxDraftState {
  if (state.blocks.length <= 1) return state;
  let nextBlocks = shuffleList(state.blocks);
  if (
    state.blocks.length >= 2 &&
    nextBlocks.every((b, idx) => b.blockId === state.blocks[idx].blockId)
  ) {
    nextBlocks = [state.blocks[state.blocks.length - 1], ...state.blocks.slice(0, -1)];
  }

  if (state.hasCrossBlockOrder) {
    return {
      ...state,
      blocks: nextBlocks,
    };
  }

  const nextItems = rebuildItemsByBlockOrder(nextBlocks, state.items);
  return {
    ...state,
    blocks: nextBlocks,
    items: nextItems,
    hasCrossBlockOrder: false,
  };
}

/**
 * Groups selected UIDs into one contiguous SandboxGroup positioned at the earliest
 * selected item's slot. Any prior groups that become empty are pruned.
 */
export function createQuestionGroup(
  state: SandboxDraftState,
  uids: readonly string[],
  customName?: string,
): SandboxDraftState {
  const selectedSet = new Set(uids);
  if (selectedSet.size === 0) return state;

  const existingGroups = state.groups ?? [];
  const nextGroupNumber = existingGroups.length + 1;
  const trimmedName = customName?.trim();
  const newGroup: SandboxGroup = {
    groupId: nextId('sb-grp'),
    name: trimmedName || `Nhóm ${nextGroupNumber}`,
    colorIndex: existingGroups.length % SANDBOX_BLOCK_COLORS.length,
    collapsed: false,
  };

  let firstSelectedIdx = -1;
  const groupedItems: SandboxItem[] = [];
  state.items.forEach((it, idx) => {
    if (selectedSet.has(it.uid)) {
      if (firstSelectedIdx === -1) firstSelectedIdx = idx;
      groupedItems.push({ ...it, groupId: newGroup.groupId });
    }
  });

  if (firstSelectedIdx === -1 || groupedItems.length === 0) return state;

  const nextItems: SandboxItem[] = [];
  let inserted = false;
  state.items.forEach((it, idx) => {
    if (idx === firstSelectedIdx && !inserted) {
      nextItems.push(...groupedItems);
      inserted = true;
    }
    if (!selectedSet.has(it.uid)) {
      nextItems.push(it);
    }
  });
  if (!inserted) {
    nextItems.push(...groupedItems);
  }

  const nextGroups = pruneGroups([...existingGroups, newGroup], nextItems);
  return {
    ...state,
    groups: nextGroups,
    items: nextItems,
    hasCrossBlockOrder: !areItemsAlignedWithBlocks(state.blocks, nextItems),
  };
}

/**
 * 1-click auto-grouping by Domain, Question Type, or Source Piece (M1, M2...).
 */
export function autoGroupItemsBy(
  state: SandboxDraftState,
  by: 'domain' | 'type' | 'block',
): SandboxDraftState {
  if (state.items.length === 0) return state;

  const blockIndexMap = new Map<string, number>();
  state.blocks.forEach((b, i) => blockIndexMap.set(b.blockId, i + 1));

  const bucketOrder: string[] = [];
  const buckets = new Map<string, { name: string; items: SandboxItem[] }>();

  for (const item of state.items) {
    let key: string;
    let label: string;
    if (by === 'domain') {
      key = item.question.domainId || 'general';
      label = `Domain ${key}`;
    } else if (by === 'type') {
      key = item.question.type;
      label = `Dạng ${SHORT_TYPE_LABELS[item.question.type] ?? key}`;
    } else {
      key = item.blockId;
      const mNum = blockIndexMap.get(item.blockId) ?? 1;
      label = `Mảnh M${mNum}`;
    }

    if (!buckets.has(key)) {
      bucketOrder.push(key);
      buckets.set(key, { name: label, items: [] });
    }
    buckets.get(key)!.items.push(item);
  }

  const nextGroups: SandboxGroup[] = [];
  const nextItems: SandboxItem[] = [];

  bucketOrder.forEach((key, idx) => {
    const bucket = buckets.get(key)!;
    const grpId = nextId('sb-grp');
    nextGroups.push({
      groupId: grpId,
      name: bucket.name,
      colorIndex: idx % SANDBOX_BLOCK_COLORS.length,
      collapsed: false,
    });
    for (const it of bucket.items) {
      nextItems.push({ ...it, groupId: grpId });
    }
  });

  return {
    ...state,
    groups: nextGroups,
    items: nextItems,
    hasCrossBlockOrder: !areItemsAlignedWithBlocks(state.blocks, nextItems),
  };
}

export function renameQuestionGroup(
  state: SandboxDraftState,
  groupId: string,
  name: string,
): SandboxDraftState {
  const cleaned = name.trim();
  if (!cleaned) return state;
  return {
    ...state,
    groups: (state.groups ?? []).map((g) =>
      g.groupId === groupId ? { ...g, name: cleaned } : g,
    ),
  };
}

export function toggleGroupCollapsed(
  state: SandboxDraftState,
  groupId: string,
): SandboxDraftState {
  return {
    ...state,
    groups: (state.groups ?? []).map((g) =>
      g.groupId === groupId ? { ...g, collapsed: !g.collapsed } : g,
    ),
  };
}

export function ungroupQuestions(
  state: SandboxDraftState,
  groupId: string,
): SandboxDraftState {
  return {
    ...state,
    groups: (state.groups ?? []).filter((g) => g.groupId !== groupId),
    items: state.items.map((it) =>
      it.groupId === groupId ? { ...it, groupId: undefined } : it,
    ),
  };
}

export function removeItemFromGroup(
  state: SandboxDraftState,
  uid: string,
): SandboxDraftState {
  const target = state.items.find((it) => it.uid === uid);
  if (!target || !target.groupId) return state;
  const oldGroupId = target.groupId;

  const remaining = state.items.filter((it) => it.uid !== uid);
  let lastOldIdx = -1;
  remaining.forEach((it, idx) => {
    if (it.groupId === oldGroupId) lastOldIdx = idx;
  });

  const detached: SandboxItem = { ...target, groupId: undefined };
  let nextItems: SandboxItem[];
  if (lastOldIdx >= 0) {
    nextItems = [
      ...remaining.slice(0, lastOldIdx + 1),
      detached,
      ...remaining.slice(lastOldIdx + 1),
    ];
  } else {
    const origIdx = state.items.findIndex((it) => it.uid === uid);
    const safeIdx = Math.max(0, Math.min(remaining.length, origIdx));
    nextItems = [
      ...remaining.slice(0, safeIdx),
      detached,
      ...remaining.slice(safeIdx),
    ];
  }

  return {
    ...state,
    groups: pruneGroups(state.groups ?? [], nextItems),
    items: nextItems,
    hasCrossBlockOrder: !areItemsAlignedWithBlocks(state.blocks, nextItems),
  };
}

export function assignItemToGroup(
  state: SandboxDraftState,
  uid: string,
  targetGroupId: string,
): SandboxDraftState {
  const groupExists = (state.groups ?? []).some(
    (g) => g.groupId === targetGroupId,
  );
  const targetItem = state.items.find((it) => it.uid === uid);
  if (!groupExists || !targetItem || targetItem.groupId === targetGroupId) {
    return state;
  }

  const remaining = state.items.filter((it) => it.uid !== uid);
  let lastGroupIdx = -1;
  remaining.forEach((it, idx) => {
    if (it.groupId === targetGroupId) lastGroupIdx = idx;
  });

  const updatedItem: SandboxItem = { ...targetItem, groupId: targetGroupId };
  const nextItems =
    lastGroupIdx >= 0
      ? [
          ...remaining.slice(0, lastGroupIdx + 1),
          updatedItem,
          ...remaining.slice(lastGroupIdx + 1),
        ]
      : [...remaining, updatedItem];

  return {
    ...state,
    groups: pruneGroups(state.groups ?? [], nextItems),
    items: nextItems,
    hasCrossBlockOrder: !areItemsAlignedWithBlocks(state.blocks, nextItems),
  };
}

export function moveTopLevelUnit(
  state: SandboxDraftState,
  fromUnitIdx: number,
  toUnitIdx: number,
): SandboxDraftState {
  const units = getSandboxUnits(state);
  if (
    fromUnitIdx < 0 ||
    fromUnitIdx >= units.length ||
    toUnitIdx < 0 ||
    toUnitIdx >= units.length ||
    fromUnitIdx === toUnitIdx
  ) {
    return state;
  }
  const reorderedUnits = moveArrayElement(units, fromUnitIdx, toUnitIdx);
  const nextItems = flattenUnits(reorderedUnits);
  return {
    ...state,
    items: nextItems,
    hasCrossBlockOrder: !areItemsAlignedWithBlocks(state.blocks, nextItems),
  };
}

export function reorderItemInGroup(
  state: SandboxDraftState,
  groupId: string,
  fromLocalIdx: number,
  toLocalIdx: number,
): SandboxDraftState {
  const indices: number[] = [];
  const subset: SandboxItem[] = [];
  state.items.forEach((it, idx) => {
    if (it.groupId === groupId) {
      indices.push(idx);
      subset.push(it);
    }
  });

  if (
    fromLocalIdx < 0 ||
    fromLocalIdx >= subset.length ||
    toLocalIdx < 0 ||
    toLocalIdx >= subset.length ||
    fromLocalIdx === toLocalIdx
  ) {
    return state;
  }

  const reordered = moveArrayElement(subset, fromLocalIdx, toLocalIdx);
  const nextItems = [...state.items];
  indices.forEach((globalIdx, i) => {
    nextItems[globalIdx] = reordered[i];
  });

  return {
    ...state,
    items: nextItems,
    hasCrossBlockOrder: !areItemsAlignedWithBlocks(state.blocks, nextItems),
  };
}

export function shuffleItemsInGroup(
  state: SandboxDraftState,
  groupId: string,
): SandboxDraftState {
  const indices: number[] = [];
  const subset: SandboxItem[] = [];
  state.items.forEach((it, idx) => {
    if (it.groupId === groupId) {
      indices.push(idx);
      subset.push(it);
    }
  });

  if (subset.length <= 1) return state;

  let shuffled = shuffleList(subset);
  if (shuffled.every((it, i) => it.uid === subset[i].uid)) {
    shuffled = [subset[subset.length - 1], ...subset.slice(0, -1)];
  }

  const nextItems = [...state.items];
  indices.forEach((globalIdx, i) => {
    nextItems[globalIdx] = shuffled[i];
  });

  return {
    ...state,
    items: nextItems,
    hasCrossBlockOrder: !areItemsAlignedWithBlocks(state.blocks, nextItems),
  };
}

/**
 * Inner shuffle Mode 1: shuffles top-level Units (Groups + standalone items)
 * AND optionally shuffles items inside each Group without ever dissolving groups.
 */
export function shufflePreservingGroups(
  state: SandboxDraftState,
  shuffleInsideGroups = true,
): SandboxDraftState {
  const units = getSandboxUnits(state);
  if (units.length === 0) return state;

  let transformedUnits: SandboxUnit[] = units.map((u) => {
    if (u.kind === 'group' && shuffleInsideGroups && u.items.length > 1) {
      let inner = shuffleList(u.items);
      if (inner.every((it, i) => it.uid === u.items[i].uid)) {
        inner = [u.items[u.items.length - 1], ...u.items.slice(0, -1)];
      }
      return { ...u, items: inner };
    }
    return u;
  });

  if (transformedUnits.length > 1) {
    const shuffledUnits = shuffleList(transformedUnits);
    transformedUnits = shuffledUnits;
  }

  const nextItems = flattenUnits(transformedUnits);
  return {
    ...state,
    items: nextItems,
    hasCrossBlockOrder: !areItemsAlignedWithBlocks(state.blocks, nextItems),
  };
}

/**
 * Inner shuffle Mode 2: dissolves all groups and shuffles every question freely.
 */
export function shuffleAllFlat(state: SandboxDraftState): SandboxDraftState {
  if (state.items.length === 0) return state;
  const ungrouped = state.items.map((it) =>
    it.groupId ? { ...it, groupId: undefined } : it,
  );
  let shuffled = ungrouped.length > 1 ? shuffleList(ungrouped) : ungrouped;
  if (
    ungrouped.length > 1 &&
    shuffled.every((it, idx) => it.uid === ungrouped[idx].uid)
  ) {
    shuffled = [ungrouped[ungrouped.length - 1], ...ungrouped.slice(0, -1)];
  }
  return {
    ...state,
    groups: [],
    items: shuffled,
    hasCrossBlockOrder: !areItemsAlignedWithBlocks(state.blocks, shuffled),
  };
}

export function inferSandboxTrack(state: SandboxDraftState): ExamTrack {
  if (state.track !== 'AUTO') return state.track;

  const uniqueTracks = new Set<ExamTrack>();
  for (const item of state.items) {
    if (item.question.track) {
      uniqueTracks.add(item.question.track);
    } else {
      const parentBlock = state.blocks.find((b) => b.blockId === item.blockId);
      if (parentBlock) uniqueTracks.add(parentBlock.sourceTrack);
    }
  }
  if (uniqueTracks.size === 0) {
    for (const b of state.blocks) {
      uniqueTracks.add(b.sourceTrack);
    }
  }

  if (uniqueTracks.size === 1) {
    return Array.from(uniqueTracks)[0];
  }
  return 'CUSTOM';
}

export function buildAssembledDeck(
  state: SandboxDraftState,
): { ok: true; deck: ExamDeck } | { ok: false; error: string } {
  if (state.items.length === 0) {
    return {
      ok: false,
      error: 'Bàn Sandbox chưa có câu hỏi nào. Hãy chọn ít nhất 1 mảnh đề hoặc câu hỏi.',
    };
  }
  if (state.items.length > MAX_QUESTIONS_PER_DECK) {
    return {
      ok: false,
      error: `Tổng số câu hiện tại là ${state.items.length}, vượt quá giới hạn tối đa ${MAX_QUESTIONS_PER_DECK} câu cho mỗi bộ đề.`,
    };
  }

  const trimmedTitle = state.title.trim();
  if (!trimmedTitle) {
    return {
      ok: false,
      error: 'Vui lòng nhập tiêu đề cho bộ đề lắp ghép trước khi lưu hoặc làm bài.',
    };
  }

  const resolvedTrack = inferSandboxTrack(state);
  const padWidth = state.items.length >= 100 ? 3 : 2;
  const renumberedQuestions: ExamQuestion[] = state.items.map((item, idx) => {
    const cloned = cloneQuestion(item.question);
    const parentBlock = state.blocks.find((b) => b.blockId === item.blockId);
    const questionTrack = cloned.track ?? parentBlock?.sourceTrack;
    return {
      ...cloned,
      id: `q-${String(idx + 1).padStart(padWidth, '0')}`,
      track: questionTrack,
    };
  });

  const now = new Date().toISOString();
  const safeDuration = Math.max(1, Math.round(state.durationMinutes) || 50);
  const safePassScore = Math.max(0, Math.min(1000, Math.round(state.passScore)));

  const candidateDeck: ExamDeck = {
    id: `sandbox-${Date.now().toString(36)}`,
    title: trimmedTitle,
    description:
      state.description.trim() ||
      `Bộ đề ghép từ Ma trận Sandbox (${renumberedQuestions.length} câu hỏi).`,
    track: resolvedTrack,
    language: 'vi',
    durationMinutes: safeDuration,
    passScore: Number.isFinite(safePassScore) ? safePassScore : 700,
    createdAt: now,
    updatedAt: now,
    questions: renumberedQuestions,
  };

  const validation = validateExamDeck(candidateDeck);
  if (!validation.valid || !validation.deck) {
    const firstMsg = validation.errors[0]?.message ?? 'Dữ liệu bộ đề chưa hợp lệ.';
    return {
      ok: false,
      error: firstMsg,
    };
  }

  return {
    ok: true,
    deck: validation.deck,
  };
}
