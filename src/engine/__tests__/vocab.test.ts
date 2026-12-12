import { beforeEach, describe, expect, it } from 'vitest';
import {
  appendTermToNote,
  applyBulkMeanings,
  buildVocabExportText,
  buildVocabGeminiPrompt,
  extractVocabFromExamNotes,
  mergeVocabIntoBank,
  parseVocabNoteText,
  removeTermFromNote,
} from '../vocab';
import {
  __resetStorageForTests,
  exportFullBackup,
  getVocabBank,
  importFullBackup,
  syncVocabFromExam,
  toggleVocabMastered,
} from '../../storage/db';
import type { ExamDeck, SingleChoiceQuestion } from '../../types/exam';

function resetStorage() {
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
}

function makeDeck(): ExamDeck {
  const q1: SingleChoiceQuestion = {
    id: 'q-01',
    type: 'single_choice',
    domainId: 'D1',
    objectiveId: '1.6',
    difficulty: 'easy',
    prompt: 'What is hallucination in Generative AI models?',
    instruction: 'Choose 1 answer.',
    partialCredit: false,
    options: [
      { id: 'A', text: 'Fabricated output' },
      { id: 'B', text: 'Fast inference' },
      { id: 'C', text: 'Tokenization' },
      { id: 'D', text: 'Fine-tuning' },
    ],
    correctOptionId: 'A',
    explanation: { summary: 'Hallucination means fabricating false info.' },
  };
  const q2: SingleChoiceQuestion = {
    id: 'q-02',
    type: 'single_choice',
    domainId: 'D4',
    objectiveId: '4.4',
    difficulty: 'medium',
    prompt: 'How can teams mitigate prompt injection risks?',
    instruction: 'Choose 1 answer.',
    partialCredit: false,
    options: [
      { id: 'A', text: 'Human oversight and input sanitization' },
      { id: 'B', text: 'Disable privacy' },
      { id: 'C', text: 'Use shorter prompts' },
      { id: 'D', text: 'Remove system instructions' },
    ],
    correctOptionId: 'A',
    explanation: { summary: 'Mitigate means reduce risk.' },
  };
  return {
    id: 'deck-vocab-test',
    title: 'Gen AI Vocab Test Deck',
    track: 'GEN_AI',
    language: 'bilingual',
    durationMinutes: 20,
    passScore: 700,
    createdAt: '2026-12-12T00:00:00.000Z',
    updatedAt: '2026-12-12T00:00:00.000Z',
    questions: [q1, q2],
  };
}

describe('Vocabulary notes parser, bank merging & backup', () => {
  beforeEach(() => {
    resetStorage();
  });

  it('parses multi-format lines and deduplicates case-insensitively', () => {
    const raw = [
      '- hallucination',
      'Hallucination - ảo giác AI',
      'mitigate: giảm thiểu rủi ro',
      'prompt injection = tiêm câu lệnh độc hại',
      'grounding\tneo vào dữ liệu nguồn',
      'adversarial; provenance',
    ].join('\n');

    const items = parseVocabNoteText(raw);
    expect(items.map((i) => i.id)).toEqual([
      'hallucination',
      'mitigate',
      'prompt injection',
      'grounding',
      'adversarial',
      'provenance',
    ]);
    expect(items[0].meaning).toBe('ảo giác AI');
    expect(items[1].meaning).toBe('giảm thiểu rủi ro');
    expect(items[2].meaning).toBe('tiêm câu lệnh độc hại');
    expect(items[3].meaning).toBe('neo vào dữ liệu nguồn');
    expect(items[4].meaning).toBe('');
  });

  it('appends and removes terms cleanly in question notes', () => {
    const r1 = appendTermToNote('', 'hallucination');
    expect(r1.added).toBe(true);
    expect(r1.nextNote).toBe('hallucination');

    const r2 = appendTermToNote(r1.nextNote, 'Hallucination');
    expect(r2.added).toBe(false);
    expect(r2.nextNote).toBe('hallucination');

    const r3 = appendTermToNote(r2.nextNote, 'mitigate', 'giảm thiểu');
    expect(r3.added).toBe(true);
    expect(r3.nextNote).toBe('hallucination\nmitigate - giảm thiểu');

    const afterRemove = removeTermFromNote(r3.nextNote, 'hallucination');
    expect(afterRemove).toBe('mitigate - giảm thiểu');
  });

  it('extracts exam notes, merges into bank, increments encounters, and resets mastered on re-note', () => {
    const deck = makeDeck();
    const first = extractVocabFromExamNotes(
      deck,
      {
        'q-01': 'hallucination',
        'q-02': 'mitigate - giảm thiểu\nprompt injection',
      },
      'att-1',
    );
    expect(first).toHaveLength(3);

    const synced = syncVocabFromExam(
      deck,
      {
        'q-01': 'hallucination',
        'q-02': 'mitigate - giảm thiểu\nprompt injection',
      },
      'att-1',
    );
    expect(synced.touchedIds).toHaveLength(3);
    expect(getVocabBank()).toHaveLength(3);

    toggleVocabMastered('hallucination', true);
    expect(getVocabBank().find((v) => v.id === 'hallucination')?.mastered).toBe(true);

    // Noting the same word again in a second exam increments encounterCount and resurfaces it
    const merged2 = mergeVocabIntoBank(getVocabBank(), [
      {
        id: 'hallucination',
        term: 'hallucination',
        meaning: 'ảo giác AI',
        context: {
          attemptId: 'att-2',
          deckId: deck.id,
          deckTitle: deck.title,
          questionId: 'q-01',
          questionNumber: 1,
          objectiveId: '1.6',
          promptSnippet: 'Second encounter',
          addedAt: '2026-12-12T02:00:00.000Z',
        },
      },
    ]);
    const h = merged2.nextBank.find((v) => v.id === 'hallucination')!;
    expect(h.encounterCount).toBe(2);
    expect(h.meaning).toBe('ảo giác AI');
    expect(h.mastered).toBe(false);
    expect(h.contexts).toHaveLength(2);
  });

  it('applies bulk meanings from Gemini output and formats exports', () => {
    const deck = makeDeck();
    syncVocabFromExam(deck, { 'q-01': 'hallucination\ngrounding' }, 'att-1');

    const res = applyBulkMeanings(
      getVocabBank(),
      'hallucination - AI bịa thông tin\ngrounding - neo câu trả lời vào nguồn thật\nwatermark - dấu bản quyền số',
    );
    expect(res.updatedCount).toBe(2);
    expect(res.createdCount).toBe(1);
    expect(res.nextBank.find((v) => v.id === 'hallucination')?.meaning).toBe(
      'AI bịa thông tin',
    );

    const prompt = buildVocabGeminiPrompt(res.nextBank);
    expect(prompt).toContain('hallucination');
    expect(prompt).toContain('term - nghĩa ngắn gọn');

    const tsv = buildVocabExportText(res.nextBank, 'tsv');
    expect(tsv).toContain('hallucination\tAI bịa thông tin');
  });

  it('preserves vocabBank in full backup export/import and stays backward compatible', () => {
    const deck = makeDeck();
    syncVocabFromExam(deck, { 'q-01': 'hallucination - ảo giác AI' }, 'att-1');

    const exported = exportFullBackup();
    expect(exported.vocabBank).toHaveLength(1);

    resetStorage();
    const res = importFullBackup(JSON.stringify(exported), 'replace');
    expect(res.ok).toBe(true);
    expect(res.stats?.vocab).toBe(1);
    expect(getVocabBank()[0].term).toBe('hallucination');

    // Legacy backup without vocabBank still imports cleanly
    const legacyPayload = {
      schemaVersion: 1,
      exportedAt: '2026-12-09T00:00:00.000Z',
      decks: [deck],
      attempts: [],
      wrongBank: [],
      questionNotes: {},
    };
    const legacyRes = importFullBackup(JSON.stringify(legacyPayload), 'merge');
    expect(legacyRes.ok).toBe(true);
    expect(getVocabBank()).toHaveLength(1);
  });
});
