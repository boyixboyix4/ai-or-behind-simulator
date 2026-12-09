import { beforeEach, describe, expect, it } from 'vitest';
import type {
  AnswerMap,
  DropdownFillQuestion,
  ExamDeck,
  ExamQuestion,
  HotspotTableQuestion,
  MatchingQuestion,
  MatrixTFQuestion,
  MultipleChoiceQuestion,
  QuestionAnswer,
  SequencingQuestion,
  SingleChoiceQuestion,
} from '../../types/exam';
import {
  createEmptyAnswer,
  normalizeExamDeckInput,
  stripJsonFences,
} from '../normalizer';
import { MAX_QUESTIONS_PER_DECK, validateExamDeck } from '../validator';
import {
  calculateScaledScore,
  gradeExam,
  gradeQuestion,
  isQuestionAttempted,
  isQuestionComplete,
} from '../grader';
import {
  clearActiveSession,
  deleteDeck,
  exportFullBackup,
  getActiveSession,
  getAttempts,
  getDecks,
  getQuestionNote,
  getWrongBank,
  importFullBackup,
  markWrongMastered,
  removeWrongEntry,
  saveActiveSession,
  saveAttempt,
  saveDeck,
  saveQuestionNote,
  seedStarterDecksIfNeeded,
  updateWrongBankFromAttempt,
} from '../../storage/db';

function makeSampleQuestions(): [
  SingleChoiceQuestion,
  MultipleChoiceQuestion,
  MatrixTFQuestion,
  SequencingQuestion,
  MatchingQuestion,
  HotspotTableQuestion,
  DropdownFillQuestion,
] {
  const q1: SingleChoiceQuestion = {
    id: 'q1-sc',
    type: 'single_choice',
    domainId: '1',
    objectiveId: '1.1',
    prompt: 'Which technique reduces hallucinations with external facts?',
    options: [
      { id: 'a', text: 'RAG' },
      { id: 'b', text: 'Zero temperature only' },
      { id: 'c', text: 'Increasing max tokens' },
    ],
    correctOptionId: 'a',
    explanation: { summary: 'RAG grounds outputs in retrieved documents.' },
  };

  const q2: MultipleChoiceQuestion = {
    id: 'q2-mc',
    type: 'multiple_choice',
    domainId: '1',
    objectiveId: '1.2',
    prompt: 'Select TWO core components of a prompt.',
    options: [
      { id: 'o1', text: 'Context' },
      { id: 'o2', text: 'Constraint' },
      { id: 'o3', text: 'GPU Clock' },
      { id: 'o4', text: 'BIOS Version' },
    ],
    requiredCount: 2,
    correctOptionIds: ['o1', 'o2'],
    explanation: { summary: 'Context and Constraints guide the model.' },
  };

  const q3: MatrixTFQuestion = {
    id: 'q3-tf',
    type: 'matrix_tf',
    domainId: '2',
    objectiveId: '2.1',
    prompt: 'Evaluate each statement about Confusion Matrix:',
    statements: [
      { id: 's1', text: 'TP means predicted positive and actual positive.', correct: true },
      { id: 's2', text: 'FP means predicted negative and actual positive.', correct: false },
      { id: 's3', text: 'Precision uses TP / (TP + FP).', correct: true },
    ],
    explanation: { summary: 'Check TP, FP, FN definitions carefully.' },
  };

  const q4: SequencingQuestion = {
    id: 'q4-seq',
    type: 'sequencing',
    domainId: '3',
    objectiveId: '3.1',
    prompt: 'Arrange the first 3 steps of MLOps pipeline (1 item is a distractor):',
    items: [
      { id: 'i1', text: 'Collect & clean data' },
      { id: 'i2', text: 'Train model' },
      { id: 'i3', text: 'Deploy & monitor drift' },
      { id: 'i4', text: 'Delete test dataset before validation' },
    ],
    requiredCount: 3,
    correctOrder: ['i1', 'i2', 'i3'],
    explanation: { summary: 'Data -> Train -> Deploy/Monitor.' },
  };

  const q5: MatchingQuestion = {
    id: 'q5-match',
    type: 'matching',
    domainId: '4',
    objectiveId: '4.1',
    prompt: 'Match each metric to its formula:',
    allowReuse: false,
    sources: [
      { id: 'src1', text: 'TP / (TP + FP)' },
      { id: 'src2', text: 'TP / (TP + FN)' },
      { id: 'src3', text: 'TN / (TN + FP)' },
    ],
    targets: [
      { id: 't1', text: 'Precision', correctSourceId: 'src1' },
      { id: 't2', text: 'Recall (Sensitivity)', correctSourceId: 'src2' },
    ],
    explanation: { summary: 'Precision penalizes FP; Recall penalizes FN.' },
  };

  const q6: HotspotTableQuestion = {
    id: 'q6-hot',
    type: 'hotspot_table',
    domainId: '4',
    objectiveId: '4.2',
    prompt: 'Click the cells representing False Positive and False Negative:',
    requiredSelections: 2,
    grid: {
      headers: ['', 'Actual Positive', 'Actual Negative'],
      rows: [
        {
          rowLabel: 'Pred Positive',
          cells: [
            { id: 'h-pp', label: 'Pred Positive', tone: 'header', selectable: false },
            { id: 'tp', label: '80', selectable: true },
            { id: 'fp', label: '10', selectable: true },
          ],
        },
        {
          rowLabel: 'Pred Negative',
          cells: [
            { id: 'h-pn', label: 'Pred Negative', tone: 'header', selectable: false },
            { id: 'fn', label: '5', selectable: true },
            { id: 'tn', label: '105', selectable: true },
          ],
        },
      ],
    },
    correctCellIds: ['fp', 'fn'],
    explanation: { summary: 'Off-diagonal cells are FP (10) and FN (5).' },
  };

  const q7: DropdownFillQuestion = {
    id: 'q7-dd',
    type: 'dropdown_fill',
    domainId: '4',
    objectiveId: '4.3',
    prompt: 'Complete the statement:',
    template:
      'To reduce false alarms (FP), optimize {{metric}}. When data distribution changes over time, it is called {{drift}}.',
    blanks: [
      {
        id: 'metric',
        options: ['Precision', 'Recall', 'Specificity'],
        correctOption: 'Precision',
      },
      {
        id: 'drift',
        options: ['Data Drift', 'Overfitting', 'Underfitting'],
        correctOption: 'Data Drift',
      },
    ],
    explanation: { summary: 'Precision focuses on FP; Data Drift tracks input shifts.' },
  };

  return [q1, q2, q3, q4, q5, q6, q7];
}

function makeValidDeck(overrides?: Partial<ExamDeck>): ExamDeck {
  return {
    id: 'deck-test-1',
    title: 'Sample 7-Type Deck',
    track: 'ITS_AI',
    language: 'vi',
    durationMinutes: 50,
    passScore: 700,
    createdAt: '2026-12-09T00:00:00.000Z',
    updatedAt: '2026-12-09T00:00:00.000Z',
    questions: makeSampleQuestions(),
    ...overrides,
  };
}

describe('normalizer', () => {
  it('strips UTF-8 BOM, markdown json fences, prose wrappers, and trailing commas outside strings', () => {
    const raw = `\uFEFFHere is the generated deck:\n\`\`\`json\n{\n  "title": "Demo, with comma inside string, } ]",\n  "items": [1, 2,],\n}\n\`\`\`\nHope this helps!`;
    const cleaned = stripJsonFences(raw);
    const parsed = JSON.parse(cleaned) as { title: string; items: number[] };
    expect(parsed.title).toBe('Demo, with comma inside string, } ]');
    expect(parsed.items).toEqual([1, 2]);
  });

  it('handles bare triple backticks and preserves code fences inside JSON strings', () => {
    const raw = `\`\`\`\n{\n  "prompt": "Look at:\\n\`\`\`python\\nprint(1)\\n\`\`\`",\n  "n": 1,\n}\n\`\`\``;
    const { parsed, parseError } = normalizeExamDeckInput(raw);
    expect(parseError).toBeUndefined();
    expect((parsed as { n: number }).n).toBe(1);
  });

  it('reports clear Vietnamese parse errors for empty or malformed JSON', () => {
    expect(normalizeExamDeckInput('   ').parseError).toContain('trống');
    expect(normalizeExamDeckInput('{ bad json }').parseError).toContain('Lỗi cú pháp JSON');
  });

  it('createEmptyAnswer creates clean empty answers for all 7 types', () => {
    const [q1, q2, q3, q4, q5, q6, q7] = makeSampleQuestions();
    expect(createEmptyAnswer(q1)).toEqual({ type: 'single_choice', optionId: null });
    expect(createEmptyAnswer(q2)).toEqual({ type: 'multiple_choice', optionIds: [] });
    expect(createEmptyAnswer(q3)).toEqual({
      type: 'matrix_tf',
      values: { s1: null, s2: null, s3: null },
    });
    expect(createEmptyAnswer(q4)).toEqual({ type: 'sequencing', orderedIds: [] });
    expect(createEmptyAnswer(q5)).toEqual({
      type: 'matching',
      pairs: { t1: null, t2: null },
    });
    expect(createEmptyAnswer(q6)).toEqual({ type: 'hotspot_table', cellIds: [] });
    expect(createEmptyAnswer(q7)).toEqual({
      type: 'dropdown_fill',
      values: { metric: null, drift: null },
    });
  });
});

describe('validator', () => {
  it('validates a full 7-type deck and auto-fills defaults with helpful warnings', () => {
    const raw = JSON.stringify({
      title: 'Auto-fill Deck',
      track: 'GEN_AI',
      questions: [
        {
          type: 'single_choice',
          prompt: 'Hello?',
          options: [
            { id: 'a', text: 'Yes' },
            { id: 'b', text: 'No' },
          ],
          correctOptionId: 'a',
        },
      ],
    });
    const res = validateExamDeck(raw);
    expect(res.valid).toBe(true);
    expect(res.deck?.durationMinutes).toBe(50);
    expect(res.deck?.passScore).toBe(700);
    expect(res.deck?.id).toBeTruthy();
    expect(res.deck?.questions[0].id).toBe('q-1');
    expect(res.deck?.questions[0].explanation.summary).toBeTruthy();
    expect(res.warnings.length).toBeGreaterThan(0);
  });

  it('enforces the 100-question maximum limit and accepts exactly 100 questions', () => {
    const baseQ = makeSampleQuestions()[0];
    const hundred = Array.from({ length: MAX_QUESTIONS_PER_DECK }, (_, i) => ({
      ...baseQ,
      id: `q-${i + 1}`,
    }));
    const okRes = validateExamDeck(makeValidDeck({ questions: hundred }));
    expect(okRes.valid).toBe(true);

    const hundredOne = [...hundred, { ...baseQ, id: 'q-101' }];
    const failRes = validateExamDeck(makeValidDeck({ questions: hundredOne }));
    expect(failRes.valid).toBe(false);
    expect(failRes.errors[0].message).toContain('100');
  });

  it('rejects empty questions array', () => {
    const res = validateExamDeck(makeValidDeck({ questions: [] }));
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.path === 'questions')).toBe(true);
  });

  it('catches referential integrity errors across all 7 question types with Câu #N (id)', () => {
    const [q1, q2, q3, q4, q5, q6, q7] = makeSampleQuestions();
    const brokenDeck = makeValidDeck({
      questions: [
        { ...q1, correctOptionId: 'missing' },
        { ...q2, requiredCount: 5, correctOptionIds: ['o1', 'o2'] },
        { ...q3, statements: [] },
        { ...q4, correctOrder: ['i1', 'unknown-step'], requiredCount: 2 },
        {
          ...q5,
          targets: [{ id: 't1', text: 'Precision', correctSourceId: 'nonexistent' }],
        },
        { ...q6, correctCellIds: ['h-pp', 'fp'] },
        {
          ...q7,
          template: 'Missing placeholder {{metric}} only',
          blanks: [
            { id: 'metric', options: ['Precision'], correctOption: 'Recall' },
            { id: 'drift', options: ['Data Drift'], correctOption: 'Data Drift' },
          ],
        },
      ],
    });

    const res = validateExamDeck(brokenDeck);
    expect(res.valid).toBe(false);
    const messages = res.errors.map((e) => e.message).join('\n');
    expect(messages).toContain('Câu #1 (q1-sc)');
    expect(messages).toContain('Câu #2 (q2-mc)');
    expect(messages).toContain('Câu #3 (q3-tf)');
    expect(messages).toContain('Câu #4 (q4-seq)');
    expect(messages).toContain('Câu #5 (q5-match)');
    expect(messages).toContain('Câu #6 (q6-hot)');
    expect(messages).toContain('Câu #7 (q7-dd)');
  });
});

describe('grader', () => {
  it('enforces strict Certiport Unanswered partial-response trap across multi-part types', () => {
    const [, q2, q3, q4, q5, q6, q7] = makeSampleQuestions();

    const partialCases: Array<{ q: ExamQuestion; a: QuestionAnswer }> = [
      {
        q: q2,
        a: { type: 'multiple_choice' as const, optionIds: ['o1'] },
      },
      {
        q: q3,
        a: { type: 'matrix_tf' as const, values: { s1: true, s2: null, s3: true } },
      },
      {
        q: q4,
        a: { type: 'sequencing' as const, orderedIds: ['i1', 'i2'] },
      },
      {
        q: q5,
        a: { type: 'matching' as const, pairs: { t1: 'src1', t2: null } },
      },
      {
        q: q6,
        a: { type: 'hotspot_table' as const, cellIds: ['fp'] },
      },
      {
        q: q7,
        a: {
          type: 'dropdown_fill' as const,
          values: { metric: 'Precision', drift: null },
        },
      },
    ];

    for (const { q, a } of partialCases) {
      expect(isQuestionAttempted(q, a)).toBe(true);
      expect(isQuestionComplete(q, a)).toBe(false);
      const res = gradeQuestion(q, a);
      expect(res.answered).toBe(false);
      expect(res.partialAttempted).toBe(true);
      expect(res.isCorrect).toBe(false);
      expect(res.earnedPoints).toBe(0);
    }
  });

  it('grades all 7 question types accurately when complete and correct', () => {
    const [q1, q2, q3, q4, q5, q6, q7] = makeSampleQuestions();
    const answers: AnswerMap = {
      [q1.id]: { type: 'single_choice', optionId: 'a' },
      [q2.id]: { type: 'multiple_choice', optionIds: ['o2', 'o1'] },
      [q3.id]: { type: 'matrix_tf', values: { s1: true, s2: false, s3: true } },
      [q4.id]: { type: 'sequencing', orderedIds: ['i1', 'i2', 'i3'] },
      [q5.id]: { type: 'matching', pairs: { t1: 'src1', t2: 'src2' } },
      [q6.id]: { type: 'hotspot_table', cellIds: ['fn', 'fp'] },
      [q7.id]: {
        type: 'dropdown_fill',
        values: { metric: 'Precision', drift: 'Data Drift' },
      },
    };

    const deck = makeValidDeck();
    const result = gradeExam(deck, answers, 350, 'testing', '2026-12-09T10:00:00Z');
    expect(result.answeredCount).toBe(7);
    expect(result.correctCount).toBe(7);
    expect(result.rawEarned).toBe(7);
    expect(result.rawMax).toBe(7);
    expect(result.scaledScore).toBe(1000);
    expect(result.passed).toBe(true);
    expect(result.avgSecondsPerQuestion).toBe(50);
    expect(result.wrongQuestionIds).toEqual([]);
  });

  it('supports binary all-or-nothing vs partialCredit scoring', () => {
    const [, , q3] = makeSampleQuestions();
    const partialAns = {
      type: 'matrix_tf' as const,
      values: { s1: true, s2: true, s3: true }, // 2/3 correct
    };

    const binaryRes = gradeQuestion({ ...q3, partialCredit: false }, partialAns);
    expect(binaryRes.answered).toBe(true);
    expect(binaryRes.isCorrect).toBe(false);
    expect(binaryRes.matchedParts).toBe(2);
    expect(binaryRes.totalParts).toBe(3);
    expect(binaryRes.earnedPoints).toBe(0);

    const partialRes = gradeQuestion({ ...q3, partialCredit: true }, partialAns);
    expect(partialRes.isCorrect).toBe(false);
    expect(partialRes.matchedParts).toBe(2);
    expect(partialRes.earnedPoints).toBeCloseTo(2 / 3, 5);
  });

  it('calculates piecewise linear 0-1000 scaled score accurately', () => {
    expect(calculateScaledScore(0, 10)).toBe(0);
    expect(calculateScaledScore(0, 0)).toBe(0);
    expect(calculateScaledScore(3.5, 10)).toBe(350);
    expect(calculateScaledScore(7, 10)).toBe(700);
    expect(calculateScaledScore(8.5, 10)).toBe(850);
    expect(calculateScaledScore(10, 10)).toBe(1000);
    expect(calculateScaledScore(15, 10)).toBe(1000);
    expect(calculateScaledScore(-2, 10)).toBe(0);
  });

  it('computes domainBreakdown, objectiveBreakdown, and wrongQuestionIds', () => {
    const deck = makeValidDeck();
    const answers: AnswerMap = {
      'q1-sc': { type: 'single_choice', optionId: 'a' }, // correct (domain 1)
      'q2-mc': { type: 'multiple_choice', optionIds: ['o1', 'o3'] }, // wrong (domain 1)
    };
    const result = gradeExam(deck, answers, 140, 'training', '2026-12-09T10:00:00Z');
    expect(result.correctCount).toBe(1);
    expect(result.answeredCount).toBe(2);
    expect(result.wrongQuestionIds).toHaveLength(6);
    expect(result.passed).toBe(false);

    const dom1 = result.domainBreakdown.find((d) => d.domainId === '1');
    expect(dom1).toEqual({
      domainId: '1',
      total: 2,
      correct: 1,
      earnedPoints: 1,
      accuracy: 50,
    });
  });
});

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
  } else {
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
}

describe('storage/db', () => {
  beforeEach(() => {
    resetTestStorage();
  });

  it('seeds starter decks once and persists deck CRUD', () => {
    const starter = makeValidDeck({ id: 'starter-1' });
    const seeded1 = seedStarterDecksIfNeeded([starter]);
    expect(seeded1).toHaveLength(1);
    expect(seeded1[0].isBuiltIn).toBe(true);

    deleteDeck('starter-1');
    expect(getDecks()).toHaveLength(0);

    // Should not re-seed once deleted after initial seed
    const seeded2 = seedStarterDecksIfNeeded([starter]);
    expect(seeded2).toHaveLength(0);

    saveDeck(makeValidDeck({ id: 'custom-1', title: 'Custom' }));
    expect(getDecks()).toHaveLength(1);
  });

  it('persists attempts, activeSession, notes, and wrongBank lifecycle', () => {
    const deck = makeValidDeck();
    saveDeck(deck);

    const attempt1 = gradeExam(
      deck,
      { 'q1-sc': { type: 'single_choice', optionId: 'b' } },
      60,
      'testing',
      '2026-12-09T10:00:00Z',
    );
    saveAttempt(attempt1);
    expect(getAttempts()).toHaveLength(1);

    const wb1 = updateWrongBankFromAttempt(deck, attempt1);
    expect(wb1).toHaveLength(7);
    expect(wb1.find((w) => w.questionId === 'q1-sc')?.wrongCount).toBe(1);

    // Miss q1-sc again -> wrongCount increments to 2
    const attempt2 = gradeExam(
      deck,
      { 'q1-sc': { type: 'single_choice', optionId: 'c' } },
      60,
      'training',
      '2026-12-09T10:05:00Z',
    );
    const wb2 = updateWrongBankFromAttempt(deck, attempt2);
    expect(wb2.find((w) => w.questionId === 'q1-sc')?.wrongCount).toBe(2);

    markWrongMastered('q1-sc', true);
    expect(getWrongBank().find((w) => w.questionId === 'q1-sc')?.mastered).toBe(true);

    removeWrongEntry('q1-sc');
    expect(getWrongBank().some((w) => w.questionId === 'q1-sc')).toBe(false);

    saveActiveSession({
      sessionId: 'sess-1',
      deck,
      mode: 'testing',
      currentIndex: 2,
      answers: {},
      flaggedReview: ['q1-sc'],
      checkedInTraining: [],
      remainingSeconds: 2500,
      elapsedSeconds: 500,
      startedAt: '2026-12-09T10:00:00Z',
      lastSavedAt: '2026-12-09T10:08:20Z',
      view: 'exam',
    });
    expect(getActiveSession()?.currentIndex).toBe(2);
    clearActiveSession();
    expect(getActiveSession()).toBeNull();

    saveQuestionNote('q1-sc', 'Remember RAG = Retrieval-Augmented Generation');
    expect(getQuestionNote('q1-sc')).toContain('RAG');
    saveQuestionNote('q1-sc', '   ');
    expect(getQuestionNote('q1-sc')).toBe('');
  });

  it('exports and imports full backups cleanly', () => {
    const deck = makeValidDeck();
    saveDeck(deck);
    saveQuestionNote('q1-sc', 'Key note');
    const backup = exportFullBackup();
    expect(backup.schemaVersion).toBe(1);
    expect(backup.decks).toHaveLength(1);

    resetTestStorage();
    const importRes = importFullBackup(JSON.stringify(backup), 'replace');
    expect(importRes.ok).toBe(true);
    expect(getDecks()).toHaveLength(1);
    expect(getQuestionNote('q1-sc')).toBe('Key note');
  });
});
