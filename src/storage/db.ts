import type {
  ActiveExamSession,
  AppBackupPayload,
  ExamAttemptResult,
  ExamDeck,
  VocabContextRef,
  VocabEntry,
  WrongBankEntry,
} from '../types/exam';
import type { SandboxDraftState } from '../engine/sandboxMatrix';
import { stripJsonFences } from '../engine/normalizer';
import {
  applyBulkMeanings,
  cleanVocabTerm,
  extractVocabFromExamNotes,
  mergeVocabIntoBank,
  normalizeVocabKey,
} from '../engine/vocab';

const STORAGE_KEYS = {
  decks: 'ai_or_behind_v1_decks',
  attempts: 'ai_or_behind_v1_attempts',
  activeSession: 'ai_or_behind_v1_active_session',
  wrongBank: 'ai_or_behind_v1_wrong_bank',
  questionNotes: 'ai_or_behind_v1_question_notes',
  vocabBank: 'ai_or_behind_v1_vocab_bank',
  sandboxDraft: 'ai_or_behind_v1_sandbox_draft',
  seeded: 'ai_or_behind_v1_seeded',
} as const;

export const BACKUP_SCHEMA_VERSION = 1;

const IDB_NAME = 'ai_or_behind_idb_v1';
const IDB_VERSION = 1;
const IDB_STORE = 'kv';
const IDB_MIGRATED_KEY = 'ai_or_behind_v1_idb_migrated';

const ALL_KNOWN_STORAGE_KEYS: readonly string[] = Object.values(STORAGE_KEYS);

const memoryCache = new Map<string, string>();
let idbInstance: IDBDatabase | null = null;
let idbEnabled = false;
let initPromise: Promise<void> | null = null;
let pendingWriteChain: Promise<void> = Promise.resolve();

function getLegacyLocalStorage(): Storage | null {
  try {
    if (
      typeof window !== 'undefined' &&
      window.localStorage &&
      typeof window.localStorage.getItem === 'function'
    ) {
      return window.localStorage;
    }
    if (
      typeof globalThis !== 'undefined' &&
      globalThis.localStorage &&
      typeof globalThis.localStorage.getItem === 'function'
    ) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function getIndexedDBFactory(): IDBFactory | null {
  try {
    if (typeof window !== 'undefined' && window.indexedDB) {
      return window.indexedDB;
    }
    if (typeof globalThis !== 'undefined' && globalThis.indexedDB) {
      return globalThis.indexedDB;
    }
  } catch {
    return null;
  }
  return null;
}

function openIdbDatabase(factory: IDBFactory): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = factory.open(IDB_NAME, IDB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Không thể mở IndexedDB.'));
  });
}

function readAllIdbEntries(db: IDBDatabase): Promise<Array<[string, string]>> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readonly');
    const store = tx.objectStore(IDB_STORE);
    const entries: Array<[string, string]> = [];
    const cursorReq = store.openCursor();
    cursorReq.onsuccess = () => {
      const cursor = cursorReq.result;
      if (cursor) {
        if (typeof cursor.key === 'string' && typeof cursor.value === 'string') {
          entries.push([cursor.key, cursor.value]);
        }
        cursor.continue();
      } else {
        resolve(entries);
      }
    };
    cursorReq.onerror = () =>
      reject(cursorReq.error ?? new Error('Không thể đọc dữ liệu IndexedDB.'));
  });
}

function enqueueIdbMutation(
  op: (store: IDBObjectStore) => void,
): Promise<void> {
  const db = idbInstance;
  if (!db) return Promise.resolve();

  const next = pendingWriteChain.then(
    () =>
      new Promise<void>((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, 'readwrite');
          const store = tx.objectStore(IDB_STORE);
          op(store);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
          tx.onabort = () => resolve();
        } catch {
          resolve();
        }
      }),
  );
  pendingWriteChain = next;
  return next;
}

/**
 * Hydrate in-memory cache from IndexedDB and migrate legacy localStorage data once.
 * Must be awaited once before mounting React in browsers; safely no-ops to localStorage
 * when IndexedDB is unavailable (e.g., Node/jsdom tests).
 */
export async function initStorage(): Promise<void> {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const factory = getIndexedDBFactory();
    if (!factory) {
      idbEnabled = false;
      return;
    }

    try {
      const db = await openIdbDatabase(factory);
      const entries = await readAllIdbEntries(db);

      memoryCache.clear();
      for (const [k, v] of entries) {
        memoryCache.set(k, v);
      }

      idbInstance = db;
      idbEnabled = true;

      // One-time migration from legacy localStorage into IndexedDB
      if (!memoryCache.has(IDB_MIGRATED_KEY)) {
        const legacy = getLegacyLocalStorage();
        const toMigrate: Array<[string, string]> = [];
        if (legacy) {
          for (const key of ALL_KNOWN_STORAGE_KEYS) {
            if (!memoryCache.has(key)) {
              const raw = legacy.getItem(key);
              if (raw !== null) {
                memoryCache.set(key, raw);
                toMigrate.push([key, raw]);
              }
            }
          }
        }
        memoryCache.set(IDB_MIGRATED_KEY, '1');
        toMigrate.push([IDB_MIGRATED_KEY, '1']);

        await enqueueIdbMutation((store) => {
          for (const [k, v] of toMigrate) {
            store.put(v, k);
          }
        });
      }
    } catch {
      idbInstance = null;
      idbEnabled = false;
    }
  })();

  return initPromise;
}

export async function flushStorage(): Promise<void> {
  if (initPromise) {
    await initPromise;
  }
  await pendingWriteChain;
}

export function isIndexedDbActive(): boolean {
  return idbEnabled;
}

/** Reset internal storage state (used exclusively in unit tests). */
export function __resetStorageForTests(): void {
  memoryCache.clear();
  if (idbInstance) {
    try {
      idbInstance.close();
    } catch {
      // ignore
    }
  }
  idbInstance = null;
  idbEnabled = false;
  initPromise = null;
  pendingWriteChain = Promise.resolve();
}

function readRawItem(key: string): string | null {
  if (idbEnabled) {
    return memoryCache.get(key) ?? null;
  }
  const storage = getLegacyLocalStorage();
  return storage ? storage.getItem(key) : null;
}

function writeRawItem(key: string, raw: string): void {
  if (idbEnabled) {
    memoryCache.set(key, raw);
    void enqueueIdbMutation((store) => {
      store.put(raw, key);
    });
    return;
  }
  const storage = getLegacyLocalStorage();
  if (storage) {
    storage.setItem(key, raw);
  }
}

function removeRawItem(key: string): void {
  if (idbEnabled) {
    memoryCache.delete(key);
    void enqueueIdbMutation((store) => {
      store.delete(key);
    });
    return;
  }
  const storage = getLegacyLocalStorage();
  if (storage) {
    storage.removeItem(key);
  }
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = readRawItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  writeRawItem(key, JSON.stringify(value));
}

function removeKey(key: string): void {
  removeRawItem(key);
}

// ============================================================================
// Decks
// ============================================================================

export function getDecks(): ExamDeck[] {
  const data = readJson<unknown>(STORAGE_KEYS.decks, []);
  return Array.isArray(data) ? (data as ExamDeck[]) : [];
}

export function getDeckById(deckId: string): ExamDeck | undefined {
  return getDecks().find((d) => d.id === deckId);
}

export function saveDeck(deck: ExamDeck): ExamDeck[] {
  const decks = getDecks();
  const now = new Date().toISOString();
  const nextDeck: ExamDeck = {
    ...deck,
    createdAt: deck.createdAt || now,
    updatedAt: now,
  };
  const idx = decks.findIndex((d) => d.id === nextDeck.id);
  const next =
    idx >= 0
      ? decks.map((d, i) => (i === idx ? nextDeck : d))
      : [nextDeck, ...decks];
  writeJson(STORAGE_KEYS.decks, next);
  return next;
}

export function deleteDeck(deckId: string): ExamDeck[] {
  const next = getDecks().filter((d) => d.id !== deckId);
  writeJson(STORAGE_KEYS.decks, next);
  return next;
}

export function seedStarterDecksIfNeeded(
  starterDecks: ExamDeck[] = [],
): ExamDeck[] {
  const existing = getDecks();
  const alreadySeeded = readRawItem(STORAGE_KEYS.seeded) === '1';

  if (alreadySeeded || existing.length > 0) {
    if (!alreadySeeded && existing.length > 0) {
      writeRawItem(STORAGE_KEYS.seeded, '1');
    }
    return existing;
  }

  if (starterDecks.length === 0) {
    return existing;
  }

  const normalized = starterDecks.map((d) => ({
    ...d,
    isBuiltIn: d.isBuiltIn ?? true,
  }));
  writeJson(STORAGE_KEYS.decks, normalized);
  writeRawItem(STORAGE_KEYS.seeded, '1');
  return normalized;
}

// ============================================================================
// Attempts
// ============================================================================

export function getAttempts(): ExamAttemptResult[] {
  const data = readJson<unknown>(STORAGE_KEYS.attempts, []);
  if (!Array.isArray(data)) return [];
  return (data as ExamAttemptResult[]).sort((a, b) =>
    b.finishedAt.localeCompare(a.finishedAt),
  );
}

export function saveAttempt(attempt: ExamAttemptResult): ExamAttemptResult[] {
  const attempts = getAttempts();
  const idx = attempts.findIndex((a) => a.id === attempt.id);
  const next =
    idx >= 0
      ? attempts.map((a, i) => (i === idx ? attempt : a))
      : [attempt, ...attempts];
  writeJson(STORAGE_KEYS.attempts, next);
  return next;
}

export function deleteAttempt(attemptId: string): ExamAttemptResult[] {
  const next = getAttempts().filter((a) => a.id !== attemptId);
  writeJson(STORAGE_KEYS.attempts, next);
  return next;
}

export function clearAttempts(): void {
  writeJson(STORAGE_KEYS.attempts, []);
}

// ============================================================================
// Active Session
// ============================================================================

export function getActiveSession(): ActiveExamSession | null {
  const data = readJson<ActiveExamSession | null>(
    STORAGE_KEYS.activeSession,
    null,
  );
  if (!data || typeof data !== 'object' || !data.sessionId || !data.deck) {
    return null;
  }
  return data;
}

export function saveActiveSession(session: ActiveExamSession): void {
  writeJson(STORAGE_KEYS.activeSession, {
    ...session,
    lastSavedAt: new Date().toISOString(),
  });
}

export function clearActiveSession(): void {
  removeKey(STORAGE_KEYS.activeSession);
}

// ============================================================================
// Wrong Bank
// ============================================================================

export function getWrongBank(): WrongBankEntry[] {
  const data = readJson<unknown>(STORAGE_KEYS.wrongBank, []);
  return Array.isArray(data) ? (data as WrongBankEntry[]) : [];
}

export function saveWrongBank(entries: WrongBankEntry[]): void {
  writeJson(STORAGE_KEYS.wrongBank, entries);
}

export function updateWrongBankFromAttempt(
  deck: ExamDeck,
  attempt: ExamAttemptResult,
): WrongBankEntry[] {
  const current = [...getWrongBank()];
  const isSyntheticDeck =
    deck.id.startsWith('practice-') ||
    deck.id.startsWith('drill-') ||
    deck.id.startsWith('retry-');

  for (const question of deck.questions) {
    const qr = attempt.questionResults[question.id];
    if (!qr) continue;

    const matchIndex = current.findIndex(
      (entry) =>
        entry.questionId === question.id &&
        (entry.deckId === deck.id || entry.question.prompt === question.prompt),
    );

    if (!qr.isCorrect) {
      if (matchIndex >= 0) {
        const existing = current[matchIndex];
        current[matchIndex] = {
          ...existing,
          deckId: isSyntheticDeck ? existing.deckId : deck.id,
          deckTitle: isSyntheticDeck ? existing.deckTitle : deck.title,
          track: question.track ?? (isSyntheticDeck ? existing.track : deck.track),
          objectiveId: question.objectiveId,
          domainId: question.domainId,
          question,
          wrongCount: existing.wrongCount + 1,
          lastMissedAt: attempt.finishedAt,
          mastered: false,
        };
      } else {
        current.unshift({
          questionId: question.id,
          deckId: deck.id,
          deckTitle: deck.title,
          track: question.track ?? deck.track,
          objectiveId: question.objectiveId,
          domainId: question.domainId,
          question,
          wrongCount: 1,
          lastMissedAt: attempt.finishedAt,
          mastered: false,
        });
      }
    } else if (matchIndex >= 0) {
      // Learner answered a previously missed question correctly
      current[matchIndex] = {
        ...current[matchIndex],
        mastered: true,
      };
    }
  }

  saveWrongBank(current);
  return current;
}

export function markWrongMastered(
  questionId: string,
  mastered = true,
  deckId?: string,
): WrongBankEntry[] {
  const next = getWrongBank().map((entry) => {
    const matches =
      entry.questionId === questionId && (!deckId || entry.deckId === deckId);
    return matches ? { ...entry, mastered } : entry;
  });
  saveWrongBank(next);
  return next;
}

export function removeWrongEntry(
  questionId: string,
  deckId?: string,
): WrongBankEntry[] {
  const next = getWrongBank().filter(
    (entry) =>
      !(entry.questionId === questionId && (!deckId || entry.deckId === deckId)),
  );
  saveWrongBank(next);
  return next;
}

// ============================================================================
// Question Notes
// ============================================================================

export function getQuestionNotes(): Record<string, string> {
  const data = readJson<unknown>(STORAGE_KEYS.questionNotes, {});
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return {};
  }
  return data as Record<string, string>;
}

export function getQuestionNote(questionId: string): string {
  return getQuestionNotes()[questionId] ?? '';
}

export function saveQuestionNote(
  questionId: string,
  note: string,
): Record<string, string> {
  const notes = { ...getQuestionNotes() };
  if (note.trim().length === 0) {
    delete notes[questionId];
  } else {
    notes[questionId] = note;
  }
  writeJson(STORAGE_KEYS.questionNotes, notes);
  return notes;
}

// ============================================================================
// Matrix Sandbox Draft
// ============================================================================

export function getSandboxDraft(): SandboxDraftState | null {
  const data = readJson<unknown>(STORAGE_KEYS.sandboxDraft, null);
  if (!data || typeof data !== 'object') return null;
  const candidate = data as Partial<SandboxDraftState>;
  if (!Array.isArray(candidate.blocks) || !Array.isArray(candidate.items)) {
    return null;
  }
  return {
    ...candidate,
    groups: Array.isArray(candidate.groups) ? candidate.groups : [],
  } as SandboxDraftState;
}

export function saveSandboxDraft(draft: SandboxDraftState): void {
  writeJson(STORAGE_KEYS.sandboxDraft, draft);
}

export function clearSandboxDraft(): void {
  removeKey(STORAGE_KEYS.sandboxDraft);
}

// ============================================================================
// Vocabulary Bank
// ============================================================================

export function getVocabBank(): VocabEntry[] {
  const data = readJson<unknown>(STORAGE_KEYS.vocabBank, []);
  if (!Array.isArray(data)) return [];
  return (data as VocabEntry[]).sort((a, b) =>
    (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''),
  );
}

export function saveVocabBank(entries: VocabEntry[]): VocabEntry[] {
  writeJson(STORAGE_KEYS.vocabBank, entries);
  return entries;
}

export function syncVocabFromExam(
  deck: ExamDeck,
  sessionNotes: Record<string, string>,
  attemptId?: string,
): { nextBank: VocabEntry[]; touchedIds: string[]; newlyAddedCount: number } {
  const extracted = extractVocabFromExamNotes(deck, sessionNotes, attemptId);
  if (extracted.length === 0) {
    return { nextBank: getVocabBank(), touchedIds: [], newlyAddedCount: 0 };
  }
  const merged = mergeVocabIntoBank(getVocabBank(), extracted);
  saveVocabBank(merged.nextBank);
  return merged;
}

export function upsertVocabEntry(
  term: string,
  meaning = '',
  context?: VocabContextRef,
  note?: string,
): VocabEntry[] {
  const id = normalizeVocabKey(term);
  if (!id) return getVocabBank();
  const merged = mergeVocabIntoBank(getVocabBank(), [
    { id, term: cleanVocabTerm(term), meaning: meaning.trim(), context },
  ]);
  const next = merged.nextBank.map((entry) =>
    entry.id === id && note !== undefined ? { ...entry, note: note.trim() || undefined } : entry,
  );
  return saveVocabBank(next);
}

export function updateVocabEntry(
  id: string,
  patch: Partial<Pick<VocabEntry, 'term' | 'meaning' | 'note' | 'mastered'>>,
): VocabEntry[] {
  const now = new Date().toISOString();
  const next = getVocabBank().map((entry) => {
    if (entry.id !== id) return entry;
    return {
      ...entry,
      term: patch.term !== undefined ? cleanVocabTerm(patch.term) || entry.term : entry.term,
      meaning: patch.meaning !== undefined ? patch.meaning : entry.meaning,
      note: patch.note !== undefined ? patch.note.trim() || undefined : entry.note,
      mastered: patch.mastered !== undefined ? patch.mastered : entry.mastered,
      updatedAt: now,
    };
  });
  return saveVocabBank(next);
}

export function toggleVocabMastered(id: string, mastered: boolean): VocabEntry[] {
  return updateVocabEntry(id, { mastered });
}

export function deleteVocabEntry(id: string): VocabEntry[] {
  const next = getVocabBank().filter((entry) => entry.id !== id);
  return saveVocabBank(next);
}

export function bulkImportVocabMeanings(
  pastedText: string,
  createIfMissing = true,
): { nextBank: VocabEntry[]; updatedCount: number; createdCount: number } {
  const res = applyBulkMeanings(getVocabBank(), pastedText, createIfMissing);
  if (res.updatedCount > 0 || res.createdCount > 0) {
    saveVocabBank(res.nextBank);
  }
  return res;
}

// ============================================================================
// Backup Export / Import
// ============================================================================

export function exportFullBackup(): AppBackupPayload {
  return {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    decks: getDecks(),
    attempts: getAttempts(),
    wrongBank: getWrongBank(),
    questionNotes: getQuestionNotes(),
    vocabBank: getVocabBank(),
  };
}

export interface BackupImportResult {
  ok: boolean;
  error?: string;
  stats?: {
    decks: number;
    attempts: number;
    wrongBank: number;
    notes: number;
    vocab: number;
  };
}

export function importFullBackup(
  raw: string | unknown,
  mode: 'merge' | 'replace' = 'merge',
): BackupImportResult {
  let parsed: unknown = raw;
  if (typeof raw === 'string') {
    const cleaned = stripJsonFences(raw);
    if (!cleaned) {
      return { ok: false, error: 'Nội dung backup JSON trống.' };
    }
    try {
      parsed = JSON.parse(cleaned);
    } catch (err) {
      return {
        ok: false,
        error: `Lỗi cú pháp JSON backup: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'File backup không đúng định dạng đối tượng JSON.' };
  }

  const payload = parsed as Partial<AppBackupPayload>;
  if (
    !Array.isArray(payload.decks) ||
    !Array.isArray(payload.attempts) ||
    !Array.isArray(payload.wrongBank) ||
    !payload.questionNotes ||
    typeof payload.questionNotes !== 'object' ||
    Array.isArray(payload.questionNotes)
  ) {
    return {
      ok: false,
      error:
        'Thiếu một hoặc nhiều trường bắt buộc trong backup (decks, attempts, wrongBank, questionNotes).',
    };
  }

  let nextDecks: ExamDeck[];
  let nextAttempts: ExamAttemptResult[];
  let nextWrongBank: WrongBankEntry[];
  let nextNotes: Record<string, string>;
  let nextVocabBank: VocabEntry[];

  const incomingVocab = Array.isArray(payload.vocabBank) ? payload.vocabBank : [];

  if (mode === 'replace') {
    nextDecks = payload.decks;
    nextAttempts = payload.attempts;
    nextWrongBank = payload.wrongBank;
    nextNotes = payload.questionNotes;
    nextVocabBank = incomingVocab;
  } else {
    const deckMap = new Map<string, ExamDeck>(
      getDecks().map((d) => [d.id, d]),
    );
    for (const d of payload.decks) {
      if (d && d.id) deckMap.set(d.id, d);
    }
    nextDecks = Array.from(deckMap.values());

    const attemptMap = new Map<string, ExamAttemptResult>(
      getAttempts().map((a) => [a.id, a]),
    );
    for (const a of payload.attempts) {
      if (a && a.id) attemptMap.set(a.id, a);
    }
    nextAttempts = Array.from(attemptMap.values()).sort((a, b) =>
      b.finishedAt.localeCompare(a.finishedAt),
    );

    const wrongMap = new Map<string, WrongBankEntry>(
      getWrongBank().map((w) => [`${w.deckId}::${w.questionId}`, w]),
    );
    for (const w of payload.wrongBank) {
      if (w && w.questionId) {
        wrongMap.set(`${w.deckId}::${w.questionId}`, w);
      }
    }
    nextWrongBank = Array.from(wrongMap.values());

    nextNotes = {
      ...getQuestionNotes(),
      ...payload.questionNotes,
    };

    const vocabMap = new Map<string, VocabEntry>(
      getVocabBank().map((v) => [v.id, v]),
    );
    for (const v of incomingVocab) {
      if (v && v.id) vocabMap.set(v.id, v);
    }
    nextVocabBank = Array.from(vocabMap.values()).sort((a, b) =>
      (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''),
    );
  }

  writeJson(STORAGE_KEYS.decks, nextDecks);
  writeJson(STORAGE_KEYS.attempts, nextAttempts);
  writeJson(STORAGE_KEYS.wrongBank, nextWrongBank);
  writeJson(STORAGE_KEYS.questionNotes, nextNotes);
  writeJson(STORAGE_KEYS.vocabBank, nextVocabBank);
  if (nextDecks.length > 0) {
    writeRawItem(STORAGE_KEYS.seeded, '1');
  }

  return {
    ok: true,
    stats: {
      decks: nextDecks.length,
      attempts: nextAttempts.length,
      wrongBank: nextWrongBank.length,
      notes: Object.keys(nextNotes).length,
      vocab: nextVocabBank.length,
    },
  };
}
