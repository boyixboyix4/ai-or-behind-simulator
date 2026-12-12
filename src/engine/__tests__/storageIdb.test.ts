import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { AppBackupPayload, ExamDeck, SingleChoiceQuestion } from '../../types/exam';
import {
  __resetStorageForTests,
  exportFullBackup,
  flushStorage,
  getDecks,
  importFullBackup,
  initStorage,
  isIndexedDbActive,
  saveDeck,
} from '../..//storage/db';

function createMockIndexedDb(): {
  factory: IDBFactory;
  backingStore: Map<string, string>;
} {
  const backingStore = new Map<string, string>();
  const objectStoreNames = new Set<string>();

  const makeRequest = <T,>() => {
    const req: {
      result?: T;
      error?: DOMException | null;
      onsuccess: ((ev: Event) => void) | null;
      onerror: ((ev: Event) => void) | null;
      onupgradeneeded: ((ev: Event) => void) | null;
    } = {
      result: undefined,
      error: null,
      onsuccess: null,
      onerror: null,
      onupgradeneeded: null,
    };
    return req;
  };

  const factory = {
    open: (_name: string, _version?: number) => {
      const req = makeRequest<IDBDatabase>();
      queueMicrotask(() => {
        const db = {
          objectStoreNames: {
            contains: (name: string) => objectStoreNames.has(name),
          },
          createObjectStore: (name: string) => {
            objectStoreNames.add(name);
            return {};
          },
          close: () => {},
          transaction: (_storeName: string, _mode: IDBTransactionMode) => {
            const tx: {
              oncomplete: ((ev: Event) => void) | null;
              onerror: ((ev: Event) => void) | null;
              onabort: ((ev: Event) => void) | null;
              objectStore: () => unknown;
            } = {
              oncomplete: null,
              onerror: null,
              onabort: null,
              objectStore: () => ({
                put: (val: string, key: string) => {
                  backingStore.set(key, val);
                },
                delete: (key: string) => {
                  backingStore.delete(key);
                },
                openCursor: () => {
                  const cursorReq = makeRequest<IDBCursorWithValue | null>();
                  const entries = Array.from(backingStore.entries());
                  let idx = 0;
                  const emitNext = () => {
                    if (idx < entries.length) {
                      const [key, value] = entries[idx];
                      idx += 1;
                      cursorReq.result = {
                        key,
                        value,
                        continue: () => {
                          queueMicrotask(emitNext);
                        },
                      } as unknown as IDBCursorWithValue;
                    } else {
                      cursorReq.result = null;
                    }
                    cursorReq.onsuccess?.(new Event('success'));
                  };
                  queueMicrotask(emitNext);
                  return cursorReq;
                },
              }),
            };
            queueMicrotask(() => {
              tx.oncomplete?.(new Event('complete'));
            });
            return tx;
          },
        } as unknown as IDBDatabase;

        req.result = db;
        if (!objectStoreNames.has('kv')) {
          req.onupgradeneeded?.(new Event('upgradeneeded'));
        }
        req.onsuccess?.(new Event('success'));
      });
      return req as unknown as IDBOpenDBRequest;
    },
  } as unknown as IDBFactory;

  return { factory, backingStore };
}

function makeSampleQuestion(id: string, objectiveId: string): SingleChoiceQuestion {
  return {
    id,
    type: 'single_choice',
    domainId: `D${objectiveId.split('.')[0]}`,
    objectiveId,
    difficulty: 'easy',
    prompt: `Bilingual question ${id} for objective ${objectiveId}. Câu hỏi song ngữ mẫu ${id}.`,
    instruction: 'Chọn 1 đáp án đúng nhất.',
    partialCredit: false,
    options: [
      { id: 'A', text: 'Option A / Lựa chọn A' },
      { id: 'B', text: 'Option B / Lựa chọn B' },
      { id: 'C', text: 'Option C / Lựa chọn C' },
      { id: 'D', text: 'Option D / Lựa chọn D' },
    ],
    correctOptionId: 'A',
    explanation: {
      summary: 'Summary explanation / Giải thích tóm tắt.',
      correctReason: 'A is correct / A đúng.',
      distractorNotes: {
        B: 'B is incorrect.',
        C: 'C is incorrect.',
        D: 'D is incorrect.',
      },
      tip: 'Test tip.',
    },
  };
}

describe('IndexedDB storage layer & migration', () => {
  const originalIndexedDb = globalThis.indexedDB;
  const originalLocalStorage = globalThis.localStorage;

  beforeEach(() => {
    __resetStorageForTests();
    const store = new Map<string, string>();
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      writable: true,
      value: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, val: string) => {
          store.set(key, String(val));
        },
        removeItem: (key: string) => {
          store.delete(key);
        },
        clear: () => {
          store.clear();
        },
      },
    });
  });

  afterEach(() => {
    __resetStorageForTests();
    Object.defineProperty(globalThis, 'indexedDB', {
      configurable: true,
      writable: true,
      value: originalIndexedDb,
    });
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      writable: true,
      value: originalLocalStorage,
    });
  });

  it('migrates legacy localStorage decks once into IndexedDB', async () => {
    const legacyDeck: ExamDeck = {
      id: 'legacy-deck-01',
      title: 'Legacy Deck',
      track: 'GEN_AI',
      language: 'bilingual',
      durationMinutes: 20,
      passScore: 700,
      createdAt: '2026-12-01T00:00:00.000Z',
      updatedAt: '2026-12-01T00:00:00.000Z',
      questions: [makeSampleQuestion('q-01', '1.1')],
    };
    globalThis.localStorage.setItem(
      'ai_or_behind_v1_decks',
      JSON.stringify([legacyDeck]),
    );

    const mock = createMockIndexedDb();
    Object.defineProperty(globalThis, 'indexedDB', {
      configurable: true,
      writable: true,
      value: mock.factory,
    });

    await initStorage();
    expect(isIndexedDbActive()).toBe(true);
    expect(getDecks().map((d) => d.id)).toEqual(['legacy-deck-01']);

    await flushStorage();
    expect(mock.backingStore.has('ai_or_behind_v1_decks')).toBe(true);
    expect(mock.backingStore.get('ai_or_behind_v1_idb_migrated')).toBe('1');
  });

  it('stores 60 decks (2,400 questions) in IndexedDB without touching localStorage', async () => {
    const mock = createMockIndexedDb();
    Object.defineProperty(globalThis, 'indexedDB', {
      configurable: true,
      writable: true,
      value: mock.factory,
    });

    await initStorage();

    const decks: ExamDeck[] = [];
    for (let d = 0; d < 60; d += 1) {
      const questions = [];
      for (let q = 1; q <= 40; q += 1) {
        questions.push(makeSampleQuestion(`q-${String(q).padStart(2, '0')}`, '1.1'));
      }
      decks.push({
        id: `gen-ai-deck-${d + 1}`,
        title: `Gen AI Deck ${d + 1}`,
        track: 'GEN_AI',
        language: 'bilingual',
        durationMinutes: 45,
        passScore: 700,
        createdAt: '2026-12-11T00:00:00.000Z',
        updatedAt: '2026-12-11T00:00:00.000Z',
        questions,
      });
    }

    const payload: AppBackupPayload = {
      schemaVersion: 1,
      exportedAt: '2026-12-11T00:00:00.000Z',
      decks,
      attempts: [],
      wrongBank: [],
      questionNotes: {},
    };

    const res = importFullBackup(payload, 'merge');
    expect(res.ok).toBe(true);
    expect(res.stats?.decks).toBe(60);

    await flushStorage();
    expect(getDecks()).toHaveLength(60);
    // localStorage remains completely untouched when IDB is active
    expect(globalThis.localStorage.getItem('ai_or_behind_v1_decks')).toBeNull();
    expect(exportFullBackup().decks).toHaveLength(60);

    // Also verify single saveDeck persists to IDB
    saveDeck(decks[0]);
    await flushStorage();
    expect(mock.backingStore.get('ai_or_behind_v1_decks')).toContain('gen-ai-deck-60');
  });
});
