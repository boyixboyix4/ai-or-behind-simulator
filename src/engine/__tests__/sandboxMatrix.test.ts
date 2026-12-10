import { beforeEach, describe, expect, it } from 'vitest';
import type { ExamDeck, ExamQuestion } from '../../types/exam';
import {
  addDeckBlock,
  addSingleQuestion,
  assignItemToGroup,
  autoGroupItemsBy,
  buildAssembledDeck,
  createEmptySandboxState,
  createQuestionGroup,
  deduplicateItems,
  detectDuplicateItemUids,
  getSandboxUnits,
  inferSandboxTrack,
  moveItemGlobally,
  moveTopLevelUnit,
  regroupItemsByBlocks,
  removeDeckBlock,
  removeItem,
  removeItemFromGroup,
  renameQuestionGroup,
  reorderBlocks,
  reorderItemInBlock,
  reorderItemInGroup,
  rerollSandboxCombination,
  shuffleAllFlat,
  shuffleAllItems,
  shuffleBlocksOrder,
  shuffleItemsInGroup,
  shufflePreservingGroups,
  toggleGroupCollapsed,
  trimItemsToLimit,
  ungroupQuestions,
  updateBlockSelection,
} from '../sandboxMatrix';
import { MAX_QUESTIONS_PER_DECK } from '../validator';
import {
  clearSandboxDraft,
  getSandboxDraft,
  saveSandboxDraft,
} from '../../storage/db';

function makeQuestion(id: string, prompt: string, track?: 'GEN_AI' | 'ITS_AI'): ExamQuestion {
  return {
    id,
    type: 'single_choice',
    track,
    domainId: 'D1',
    objectiveId: '1.1',
    prompt,
    options: [
      { id: 'A', text: 'Option A' },
      { id: 'B', text: 'Option B' },
    ],
    correctOptionId: 'A',
    explanation: { summary: 'Explanation summary' },
  };
}

function makeDeck(
  id: string,
  title: string,
  track: 'GEN_AI' | 'ITS_AI',
  prompts: string[],
): ExamDeck {
  const now = '2026-12-11T00:00:00.000Z';
  return {
    id,
    title,
    track,
    language: 'vi',
    durationMinutes: 20,
    passScore: 700,
    createdAt: now,
    updatedAt: now,
    questions: prompts.map((p, idx) =>
      makeQuestion(`q-${String(idx + 1).padStart(2, '0')}`, p, track),
    ),
  };
}

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? (store.get(key) ?? null) : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

function resetTestStorage(): void {
  const ls =
    typeof window !== 'undefined' &&
    window.localStorage &&
    typeof window.localStorage.clear === 'function'
      ? window.localStorage
      : null;
  if (ls) {
    ls.clear();
    return;
  }
  const mem = createMemoryStorage();
  Object.defineProperty(globalThis, 'localStorage', {
    value: mem,
    configurable: true,
    writable: true,
  });
  if (typeof window !== 'undefined') {
    Object.defineProperty(window, 'localStorage', {
      value: mem,
      configurable: true,
      writable: true,
    });
  }
}

describe('Matrix Sandbox 2-layer continuous assembly engine', () => {
  beforeEach(() => {
    resetTestStorage();
  });

  it('assembles cross-track decks, infers CUSTOM track, renumbers colliding IDs, and validates cleanly', () => {
    const deckA = makeDeck('deck-a', 'Gen AI Shard 1', 'GEN_AI', [
      'Câu Gen AI 1',
      'Câu Gen AI 2',
    ]);
    const deckB = makeDeck('deck-b', 'ITS Shard 1', 'ITS_AI', [
      'Câu ITS 1',
      'Câu ITS 2',
    ]);

    let state = createEmptySandboxState();
    state = addDeckBlock(state, deckA);
    state = addDeckBlock(state, deckB);
    state.title = 'Đề ghép chéo Gen AI + ITS';

    expect(inferSandboxTrack(state)).toBe('CUSTOM');
    const result = buildAssembledDeck(state);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.deck.track).toBe('CUSTOM');
      expect(result.deck.questions.map((q) => q.id)).toEqual([
        'q-01',
        'q-02',
        'q-03',
        'q-04',
      ]);
      expect(result.deck.questions.map((q) => q.prompt)).toEqual([
        'Câu Gen AI 1',
        'Câu Gen AI 2',
        'Câu ITS 1',
        'Câu ITS 2',
      ]);
    }
  });

  it('infers single track when all sources share GEN_AI or ITS_AI', () => {
    const deckA = makeDeck('deck-g1', 'Gen 1', 'GEN_AI', ['G1']);
    const deckB = makeDeck('deck-g2', 'Gen 2', 'GEN_AI', ['G2']);
    let state = createEmptySandboxState();
    state = addDeckBlock(state, deckA);
    state = addDeckBlock(state, deckB);
    expect(inferSandboxTrack(state)).toBe('GEN_AI');
  });

  it('preserves intra-block inner reorder when blocks are reordered in Outer layer', () => {
    const deckA = makeDeck('deck-a', 'Piece A', 'GEN_AI', ['A1', 'A2', 'A3']);
    const deckB = makeDeck('deck-b', 'Piece B', 'GEN_AI', ['B1', 'B2']);

    let state = createEmptySandboxState();
    state = addDeckBlock(state, deckA);
    state = addDeckBlock(state, deckB);

    const blockAId = state.blocks[0].blockId;
    // Swap A3 to index 0 inside Block A (remains block-aligned)
    state = reorderItemInBlock(state, blockAId, 2, 0);
    expect(state.hasCrossBlockOrder).toBe(false);
    expect(state.items.map((it) => it.question.prompt)).toEqual([
      'A3',
      'A1',
      'A2',
      'B1',
      'B2',
    ]);

    // Move Block B before Block A in Outer layer -> Block B comes first, Block A keeps its A3,A1,A2 inner order!
    state = reorderBlocks(state, 1, 0);
    expect(state.items.map((it) => it.question.prompt)).toEqual([
      'B1',
      'B2',
      'A3',
      'A1',
      'A2',
    ]);
  });

  it('prioritizes cross-block Inner customization over subsequent Outer block drags until explicit regroup', () => {
    const deckA = makeDeck('deck-a', 'Piece A', 'GEN_AI', ['A1', 'A2']);
    const deckB = makeDeck('deck-b', 'Piece B', 'GEN_AI', ['B1', 'B2']);

    let state = createEmptySandboxState();
    state = addDeckBlock(state, deckA);
    state = addDeckBlock(state, deckB);

    // Drag B2 (index 3) between A1 and A2 (index 1) -> crosses block boundary
    state = moveItemGlobally(state, 3, 1);
    expect(state.hasCrossBlockOrder).toBe(true);
    expect(state.items.map((it) => it.question.prompt)).toEqual([
      'A1',
      'B2',
      'A2',
      'B1',
    ]);

    // Now drag Block B before Block A in Outer layer: Inner priority must stay intact!
    state = reorderBlocks(state, 1, 0);
    expect(state.blocks.map((b) => b.sourceDeckId)).toEqual(['deck-b', 'deck-a']);
    expect(state.items.map((it) => it.question.prompt)).toEqual([
      'A1',
      'B2',
      'A2',
      'B1',
    ]);

    // Explicit regroup aligns items back to current Outer block order (Piece B then Piece A)
    state = regroupItemsByBlocks(state);
    expect(state.hasCrossBlockOrder).toBe(false);
    expect(state.items.map((it) => it.question.prompt)).toEqual([
      'B2',
      'B1',
      'A1',
      'A2',
    ]);
  });

  it('supports sample K selection, reroll combination, single-question pick, and item removal', () => {
    const deckA = makeDeck('deck-a', 'Piece A', 'ITS_AI', [
      'Q1',
      'Q2',
      'Q3',
      'Q4',
      'Q5',
    ]);
    const deckB = makeDeck('deck-b', 'Piece B', 'ITS_AI', ['B1', 'B2', 'B3']);
    const decksById = new Map<string, ExamDeck>([
      [deckA.id, deckA],
      [deckB.id, deckB],
    ]);

    let state = createEmptySandboxState();
    state = addDeckBlock(state, deckA);
    state = updateBlockSelection(state, state.blocks[0].blockId, 'sample', 2, deckA);
    expect(state.items).toHaveLength(2);

    state = addSingleQuestion(state, deckB, deckB.questions[1]);
    expect(state.blocks).toHaveLength(2);
    expect(state.items).toHaveLength(3);
    expect(state.items[2].question.prompt).toBe('B2');

    // Reroll combination preserves sample count of block A (2) & block B (1)
    state = rerollSandboxCombination(state, decksById, false);
    expect(state.items).toHaveLength(3);

    // Shuffle all & remove first item
    state = shuffleAllItems(state);
    const removedUid = state.items[0].uid;
    state = removeItem(state, removedUid);
    expect(state.items).toHaveLength(2);

    // Removing block cleans its items
    state = removeDeckBlock(state, state.blocks[0].blockId);
    expect(state.blocks).toHaveLength(1);
  });

  it('detects and deduplicates identical prompts and enforces 100-question max limit', () => {
    const prompts = Array.from({ length: 60 }, (_, i) => `Unique prompt ${i + 1}`);
    const bigA = makeDeck('big-a', 'Big A', 'GEN_AI', prompts);
    const dupAndMore = makeDeck('big-b', 'Big B', 'GEN_AI', [
      'Unique prompt 1!', // matches normalized "Unique prompt 1"
      ...Array.from({ length: 50 }, (_, i) => `Extra prompt ${i + 1}`),
    ]);

    let state = createEmptySandboxState();
    state = addDeckBlock(state, bigA);
    state = addDeckBlock(state, dupAndMore);

    const dups = detectDuplicateItemUids(state.items);
    expect(dups.size).toBe(1);

    state = deduplicateItems(state);
    expect(state.items).toHaveLength(110);

    // Building 110 items fails > 100 guard cleanly
    const overResult = buildAssembledDeck(state);
    expect(overResult.ok).toBe(false);

    // Trim to MAX_QUESTIONS_PER_DECK succeeds
    state = trimItemsToLimit(state, MAX_QUESTIONS_PER_DECK);
    expect(state.items).toHaveLength(MAX_QUESTIONS_PER_DECK);
    const validResult = buildAssembledDeck(state);
    expect(validResult.ok).toBe(true);
    if (validResult.ok) {
      expect(validResult.deck.questions).toHaveLength(MAX_QUESTIONS_PER_DECK);
      expect(validResult.deck.questions[99].id).toBe('q-100');
    }
  });

  it('persists and clears Sandbox draft in localStorage', () => {
    expect(getSandboxDraft()).toBeNull();
    const deck = makeDeck('d1', 'Piece', 'GEN_AI', ['P1', 'P2']);
    let state = createEmptySandboxState();
    state = addDeckBlock(state, deck);
    state.title = 'Draft title persisted';

    saveSandboxDraft(state);
    const loaded = getSandboxDraft();
    expect(loaded).not.toBeNull();
    expect(loaded?.title).toBe('Draft title persisted');
    expect(loaded?.items).toHaveLength(2);

    clearSandboxDraft();
    expect(getSandboxDraft()).toBeNull();
  });

  it('backfills empty groups array when loading a legacy draft from localStorage', () => {
    localStorage.setItem(
      'ai_or_behind_v1_sandbox_draft',
      JSON.stringify({
        blocks: [],
        items: [],
        hasCrossBlockOrder: false,
        title: 'Legacy',
        description: '',
        track: 'AUTO',
        durationMinutes: 50,
        passScore: 700,
      }),
    );
    const loaded = getSandboxDraft();
    expect(loaded).not.toBeNull();
    expect(loaded?.groups).toEqual([]);
  });

  it('shuffles Outer block order while respecting 2-layer priority', () => {
    const deckA = makeDeck('deck-a', 'Piece A', 'GEN_AI', ['A1', 'A2']);
    const deckB = makeDeck('deck-b', 'Piece B', 'GEN_AI', ['B1', 'B2']);

    let state = createEmptySandboxState();
    state = addDeckBlock(state, deckA);
    state = addDeckBlock(state, deckB);

    // Without cross-block customization, shuffling Outer blocks carries their items
    state = shuffleBlocksOrder(state);
    expect(state.blocks.map((b) => b.sourceDeckId)).toEqual(['deck-b', 'deck-a']);
    expect(state.items.map((it) => it.question.prompt)).toEqual([
      'B1',
      'B2',
      'A1',
      'A2',
    ]);

    // With cross-block customization, shuffling Outer blocks leaves Inner order intact
    state = moveItemGlobally(state, 3, 0); // moves A2 to front
    expect(state.hasCrossBlockOrder).toBe(true);
    const frozenPrompts = state.items.map((it) => it.question.prompt);
    state = shuffleBlocksOrder(state);
    expect(state.blocks.map((b) => b.sourceDeckId)).toEqual(['deck-a', 'deck-b']);
    expect(state.items.map((it) => it.question.prompt)).toEqual(frozenPrompts);
  });

  it('creates, renames, collapses, moves, reorders inside, and ungroups question groups', () => {
    const deckA = makeDeck('deck-a', 'Piece A', 'GEN_AI', ['A1', 'A2', 'A3']);
    const deckB = makeDeck('deck-b', 'Piece B', 'ITS_AI', ['B1', 'B2']);

    let state = createEmptySandboxState();
    state = addDeckBlock(state, deckA);
    state = addDeckBlock(state, deckB);

    // Group A1 and B1 together
    const a1Uid = state.items[0].uid;
    const b1Uid = state.items[3].uid;
    state = createQuestionGroup(state, [a1Uid, b1Uid], 'Cụm mở đầu');
    expect(state.groups).toHaveLength(1);
    const grpId = state.groups[0].groupId;

    // Units: [Group(A1, B1), single(A2), single(A3), single(B2)]
    let units = getSandboxUnits(state);
    expect(units).toHaveLength(4);
    expect(units[0].kind).toBe('group');
    if (units[0].kind === 'group') {
      expect(units[0].items.map((i) => i.question.prompt)).toEqual(['A1', 'B1']);
    }

    // Rename & toggle collapsed
    state = renameQuestionGroup(state, grpId, 'Nhóm VIP');
    expect(state.groups[0].name).toBe('Nhóm VIP');
    state = toggleGroupCollapsed(state, grpId);
    expect(state.groups[0].collapsed).toBe(true);

    // Reorder inside group (swap A1 & B1)
    state = reorderItemInGroup(state, grpId, 0, 1);
    expect(state.items.slice(0, 2).map((i) => i.question.prompt)).toEqual([
      'B1',
      'A1',
    ]);

    // Move entire group unit to the end (unitIdx 0 -> 3)
    state = moveTopLevelUnit(state, 0, 3);
    expect(state.items.map((i) => i.question.prompt)).toEqual([
      'A2',
      'A3',
      'B2',
      'B1',
      'A1',
    ]);

    // Assign A2 into the group & detach B1 out of the group
    const a2Uid = state.items[0].uid;
    state = assignItemToGroup(state, a2Uid, grpId);
    units = getSandboxUnits(state);
    expect(units.find((u) => u.kind === 'group')?.kind).toBe('group');
    const grpUnit = units.find((u) => u.kind === 'group');
    if (grpUnit?.kind === 'group') {
      expect(grpUnit.items.map((i) => i.question.prompt)).toEqual([
        'B1',
        'A1',
        'A2',
      ]);
    }

    state = removeItemFromGroup(state, b1Uid);
    expect(state.items.find((i) => i.uid === b1Uid)?.groupId).toBeUndefined();

    // Ungroup remaining items cleanly
    state = ungroupQuestions(state, grpId);
    expect(state.groups).toHaveLength(0);
    expect(state.items.every((i) => !i.groupId)).toBe(true);
  });

  it('auto-groups by domain/type/block and compares shufflePreservingGroups vs shuffleAllFlat', () => {
    const deckA = makeDeck('deck-a', 'Piece A', 'GEN_AI', ['A1', 'A2', 'A3']);
    deckA.questions[1] = {
      ...deckA.questions[1],
      domainId: 'D2',
      type: 'multiple_choice',
      options: [
        { id: 'A', text: '1' },
        { id: 'B', text: '2' },
        { id: 'C', text: '3' },
      ],
      requiredCount: 2,
      correctOptionIds: ['A', 'B'],
    } as ExamQuestion;
    const deckB = makeDeck('deck-b', 'Piece B', 'ITS_AI', ['B1', 'B2']);
    deckB.questions[0].domainId = 'D2';

    let state = createEmptySandboxState();
    state = addDeckBlock(state, deckA);
    state = addDeckBlock(state, deckB);

    // Auto-group by Domain -> D1 group & D2 group
    state = autoGroupItemsBy(state, 'domain');
    expect(state.groups.map((g) => g.name)).toEqual(['Domain D1', 'Domain D2']);

    // Shuffle within group
    const d1GroupId = state.groups[0].groupId;
    state = shuffleItemsInGroup(state, d1GroupId);

    // Shuffle preserving groups keeps every group contiguous (units contain 2 groups, no split)
    state = shufflePreservingGroups(state, true);
    const unitsAfterSafeShuffle = getSandboxUnits(state);
    expect(unitsAfterSafeShuffle).toHaveLength(2);
    expect(unitsAfterSafeShuffle.every((u) => u.kind === 'group')).toBe(true);

    // Auto-group by type & block works cleanly too
    state = autoGroupItemsBy(state, 'type');
    expect(state.groups.length).toBe(2);
    state = autoGroupItemsBy(state, 'block');
    expect(new Set(state.groups.map((g) => g.name))).toEqual(
      new Set(['Mảnh M1', 'Mảnh M2']),
    );

    // Shuffle all flat dissolves all groups & shuffles items
    state = shuffleAllFlat(state);
    expect(state.groups).toHaveLength(0);
    expect(state.items.every((it) => !it.groupId)).toBe(true);
    expect(state.items).toHaveLength(5);
  });
});
