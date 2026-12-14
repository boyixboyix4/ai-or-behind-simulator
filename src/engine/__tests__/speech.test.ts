import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SpeechControlsBar } from '../../components/exam/SpeechControlsBar';
import { useQuestionSpeech } from '../../hooks/useSpeechSynthesis';
import type {
  DropdownFillQuestion,
  ExamQuestion,
  HotspotTableQuestion,
  MatchingQuestion,
  MatrixTFQuestion,
  MultipleChoiceQuestion,
  SequencingQuestion,
  SingleChoiceQuestion,
} from '../../types/exam';
import {
  buildQuestionSpeechText,
  cleanTextForSpeech,
  DEFAULT_SPEECH_PREFERENCES,
  isSpeechSynthesisSupported,
  loadSpeechPreferences,
  saveSpeechPreferences,
  selectPreferredEnglishVoice,
  SPEECH_STORAGE_KEYS,
  splitTextIntoSpeechChunks,
} from '../speech';

class MockUtterance {
  text: string;
  lang = '';
  rate = 1;
  voice: SpeechSynthesisVoice | null = null;
  onend: (() => void) | null = null;
  onerror: ((ev: Event) => void) | null = null;

  constructor(text: string) {
    this.text = text;
  }
}

interface MockSynthController {
  voices: SpeechSynthesisVoice[];
  spoken: MockUtterance[];
  cancelCalls: number;
  speaking: boolean;
  pending: boolean;
  paused: boolean;
  triggerVoicesChanged: (nextVoices: SpeechSynthesisVoice[]) => void;
}

function installMockSpeechSynthesis(
  initialVoices: SpeechSynthesisVoice[] = [],
): MockSynthController {
  const listeners = new Map<string, Set<() => void>>();
  const controller: MockSynthController = {
    voices: initialVoices,
    spoken: [],
    cancelCalls: 0,
    speaking: false,
    pending: false,
    paused: false,
    triggerVoicesChanged: (nextVoices) => {
      controller.voices = nextVoices;
      listeners.get('voiceschanged')?.forEach((fn) => fn());
    },
  };

  Object.defineProperty(window, 'SpeechSynthesisUtterance', {
    configurable: true,
    writable: true,
    value: MockUtterance,
  });

  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    writable: true,
    value: {
      get speaking() {
        return controller.speaking;
      },
      get pending() {
        return controller.pending;
      },
      get paused() {
        return controller.paused;
      },
      getVoices: () => controller.voices,
      speak: (utt: MockUtterance) => {
        controller.speaking = true;
        controller.spoken.push(utt);
      },
      cancel: () => {
        controller.cancelCalls += 1;
        controller.speaking = false;
        controller.pending = false;
      },
      resume: () => {
        controller.paused = false;
      },
      addEventListener: (event: string, cb: () => void) => {
        if (!listeners.has(event)) listeners.set(event, new Set());
        listeners.get(event)!.add(cb);
      },
      removeEventListener: (event: string, cb: () => void) => {
        listeners.get(event)?.delete(cb);
      },
    },
  });

  return controller;
}

function removeMockSpeechSynthesis() {
  delete (window as unknown as Record<string, unknown>).speechSynthesis;
  delete (window as unknown as Record<string, unknown>).SpeechSynthesisUtterance;
}

function installMockLocalStorage() {
  const store = new Map<string, string>();
  const mockStorage: Storage = {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, val: string) => {
      store.set(key, String(val));
    },
  };
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    writable: true,
    value: mockStorage,
  });
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    writable: true,
    value: mockStorage,
  });
}

function makeMockVoice(name: string, lang: string): SpeechSynthesisVoice {
  return {
    name,
    lang,
    default: false,
    localService: false,
    voiceURI: name,
  };
}

describe('cleanTextForSpeech', () => {
  it('strips HTML tags, Markdown syntax, underscores (3+), and normalizes newlines', () => {
    const raw =
      '### Scenario **Check**\n<p>Use <strong>`top_p`</strong> with *temperature* <= 0.8 and fill in _____ now</p>\nChoose [best guide](https://example.com) for ___.';
    const cleaned = cleanTextForSpeech(raw);

    expect(cleaned).not.toContain('###');
    expect(cleaned).not.toContain('**');
    expect(cleaned).not.toContain('*');
    expect(cleaned).not.toContain('`');
    expect(cleaned).not.toContain('<p>');
    expect(cleaned).not.toContain('<strong>');
    expect(cleaned).toContain('top_p');
    expect(cleaned).toContain('temperature');
    expect(cleaned).toContain('fill in blank now.');
    expect(cleaned).toContain('best guide for blank.');
    expect(cleaned).toContain('Scenario Check.');
  });

  it('adds periods on line breaks without doubling existing punctuation', () => {
    const raw = 'What is RAG?\nGrounding improves accuracy\nSelect one:';
    expect(cleanTextForSpeech(raw)).toBe(
      'What is RAG? Grounding improves accuracy. Select one:',
    );
  });
});

describe('selectPreferredEnglishVoice', () => {
  it('prioritizes Google US English -> Microsoft Aria -> Microsoft Jenny -> Samantha -> en-US -> en-GB', () => {
    const allVoices = [
      makeMockVoice('Vietnamese Voice', 'vi-VN'),
      makeMockVoice('Google UK English Female', 'en-GB'),
      makeMockVoice('Microsoft David - English (United States)', 'en-US'),
      makeMockVoice('Samantha', 'en-US'),
      makeMockVoice('Microsoft Jenny Online (Natural) - English (United States)', 'en-US'),
      makeMockVoice('Microsoft Aria Online (Natural) - English (United States)', 'en-US'),
      makeMockVoice('Google US English', 'en-US'),
    ];

    expect(selectPreferredEnglishVoice(allVoices)?.name).toBe('Google US English');

    expect(
      selectPreferredEnglishVoice(allVoices.filter((v) => !v.name.includes('Google US')))?.name,
    ).toBe('Microsoft Aria Online (Natural) - English (United States)');

    expect(
      selectPreferredEnglishVoice(
        allVoices.filter((v) => !v.name.includes('Google US') && !v.name.includes('Aria')),
      )?.name,
    ).toBe('Microsoft Jenny Online (Natural) - English (United States)');

    expect(
      selectPreferredEnglishVoice(
        allVoices.filter(
          (v) =>
            !v.name.includes('Google US') &&
            !v.name.includes('Aria') &&
            !v.name.includes('Jenny'),
        ),
      )?.name,
    ).toBe('Samantha');

    expect(
      selectPreferredEnglishVoice([
        makeMockVoice('Google UK English Female', 'en-GB'),
        makeMockVoice('Microsoft David', 'en-US'),
      ])?.lang,
    ).toBe('en-US');

    expect(
      selectPreferredEnglishVoice([
        makeMockVoice('Vietnamese Voice', 'vi-VN'),
        makeMockVoice('Google UK English Female', 'en-GB'),
      ])?.lang,
    ).toBe('en-GB');

    expect(selectPreferredEnglishVoice([makeMockVoice('Vietnamese', 'vi-VN')])).toBeNull();
  });
});

describe('splitTextIntoSpeechChunks', () => {
  it('splits long scenario paragraphs cleanly without breaking decimals', () => {
    const longText =
      'At temperature 0.8 in Objective 1.1, a healthcare startup deploys an LLM assistant for triage summaries, clinical discharge notes, patient appointment reminders, and pharmacy safety alerts across twelve regional clinics with strict HIPAA compliance checks. What should the engineering team verify first? Select two options.';
    const chunks = splitTextIntoSpeechChunks(longText, 120);

    expect(chunks.length).toBeGreaterThanOrEqual(3);
    chunks.forEach((chunk) => {
      expect(chunk.length).toBeLessThanOrEqual(120);
    });
    expect(chunks.join(' ')).toContain('temperature 0.8');
    expect(chunks.join(' ')).toContain('Objective 1.1');
    expect(chunks.join(' ')).toContain('Select two options.');
  });
});

describe('buildQuestionSpeechText', () => {
  const singleQ: SingleChoiceQuestion = {
    id: 'q-1',
    type: 'single_choice',
    domainId: 'D1',
    objectiveId: '1.1',
    prompt: '**What** is grounding in *Generative AI*?',
    instruction: 'Choose 1 answer.',
    exhibit: {
      kind: 'scenario',
      title: 'Team Scenario',
      content: 'The model invents fake facts.',
    },
    options: [
      { id: 'A', text: 'Connecting outputs to verified sources' },
      { id: 'B', text: 'Increasing randomness' },
    ],
    correctOptionId: 'A',
    explanation: { summary: 'Grounding links output to verified data.' },
  };

  it('extracts stem/exhibit only when includeOptions is false, and reads options when true', () => {
    const stemOnly = buildQuestionSpeechText(singleQ, false);
    expect(stemOnly).toContain('What is grounding in Generative AI?');
    expect(stemOnly).toContain('Team Scenario.');
    expect(stemOnly).toContain('The model invents fake facts.');
    expect(stemOnly).not.toContain('Connecting outputs to verified sources');

    const withOptions = buildQuestionSpeechText(singleQ, true);
    expect(withOptions).toContain('Option A: Connecting outputs to verified sources.');
    expect(withOptions).toContain('Option B: Increasing randomness.');
  });

  it('supports all 7 Certiport question formats cleanly', () => {
    const multiQ: MultipleChoiceQuestion = {
      id: 'q-2',
      type: 'multiple_choice',
      domainId: 'D1',
      objectiveId: '1.2',
      prompt: 'Choose two risks.',
      requiredCount: 2,
      options: [
        { id: 'A', text: 'Hallucination' },
        { id: 'B', text: 'Prompt injection' },
      ],
      correctOptionIds: ['A', 'B'],
      explanation: { summary: 'Both are risks.' },
    };
    const matrixQ: MatrixTFQuestion = {
      id: 'q-3',
      type: 'matrix_tf',
      domainId: 'D1',
      objectiveId: '1.3',
      prompt: 'Evaluate statements.',
      trueLabel: 'Yes',
      falseLabel: 'No',
      statements: [{ id: 's1', text: 'LLMs can hallucinate', correct: true }],
      explanation: { summary: 'Yes.' },
    };
    const seqQ: SequencingQuestion = {
      id: 'q-4',
      type: 'sequencing',
      domainId: 'D2',
      objectiveId: '2.1',
      prompt: 'Order the steps.',
      items: [
        { id: 'i1', text: 'Collect data' },
        { id: 'i2', text: 'Train model' },
      ],
      correctOrder: ['i1', 'i2'],
      explanation: { summary: 'Order matters.' },
    };
    const matchQ: MatchingQuestion = {
      id: 'q-5',
      type: 'matching',
      domainId: 'D2',
      objectiveId: '2.2',
      prompt: 'Match items.',
      sources: [{ id: 's1', text: 'RAG' }],
      targets: [{ id: 't1', text: 'External retrieval', correctSourceId: 's1' }],
      explanation: { summary: 'Match.' },
    };
    const hotspotQ: HotspotTableQuestion = {
      id: 'q-6',
      type: 'hotspot_table',
      domainId: 'D3',
      objectiveId: '3.1',
      prompt: 'Select cells.',
      grid: {
        title: 'Confusion Matrix',
        rows: [
          {
            rowLabel: 'Actual Positive',
            cells: [
              { id: 'c1', label: 'True Positive', selectable: true },
              { id: 'h1', label: 'Header Only', selectable: false },
            ],
          },
        ],
      },
      correctCellIds: ['c1'],
      explanation: { summary: 'TP.' },
    };
    const dropdownQ: DropdownFillQuestion = {
      id: 'q-7',
      type: 'dropdown_fill',
      domainId: 'D4',
      objectiveId: '4.1',
      prompt: 'Complete the sentence.',
      template: 'Use {{b1}} to reduce {{b2}}.',
      blanks: [
        { id: 'b1', label: 'Technique', options: ['RAG', 'Noise'], correctOption: 'RAG' },
        { id: 'b2', label: 'Risk', options: ['Hallucination', 'Speed'], correctOption: 'Hallucination' },
      ],
      explanation: { summary: 'RAG reduces hallucinations.' },
    };

    const samples: ExamQuestion[] = [
      multiQ,
      matrixQ,
      seqQ,
      matchQ,
      hotspotQ,
      dropdownQ,
    ];

    expect(buildQuestionSpeechText(samples[0], true)).toContain('Option A: Hallucination.');
    expect(buildQuestionSpeechText(samples[1], true)).toContain('Statement 1: LLMs can hallucinate.');
    expect(buildQuestionSpeechText(samples[2], true)).toContain('Item 1: Collect data.');
    expect(buildQuestionSpeechText(samples[3], true)).toContain('Target 1: External retrieval.');
    const hotspotText = buildQuestionSpeechText(samples[4], true);
    expect(hotspotText).toContain('Actual Positive: True Positive.');
    expect(hotspotText).not.toContain('Header Only');
    const dropdownText = buildQuestionSpeechText(samples[5], true);
    expect(dropdownText).toContain('Use blank to reduce blank.');
    expect(dropdownText).toContain('Technique options: RAG; Noise.');
  });
});

describe('Speech preferences localStorage persistence', () => {
  beforeEach(() => {
    installMockLocalStorage();
  });

  it('defaults to 1.0x, readOptions=false, autoRead=false and persists updates', () => {
    expect(loadSpeechPreferences()).toEqual(DEFAULT_SPEECH_PREFERENCES);

    saveSpeechPreferences({ rate: 1.25, readOptions: true, autoRead: true });
    expect(window.localStorage.getItem(SPEECH_STORAGE_KEYS.rate)).toBe('1.25');
    expect(window.localStorage.getItem(SPEECH_STORAGE_KEYS.readOptions)).toBe('true');
    expect(window.localStorage.getItem(SPEECH_STORAGE_KEYS.autoRead)).toBe('true');
    expect(loadSpeechPreferences()).toEqual({
      rate: 1.25,
      readOptions: true,
      autoRead: true,
    });

    window.localStorage.setItem(SPEECH_STORAGE_KEYS.rate, '9.9');
    expect(loadSpeechPreferences().rate).toBe(1.0);
  });
});

describe('useQuestionSpeech & SpeechControlsBar lifecycle in browser mock', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    (globalThis as unknown as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
    installMockLocalStorage();
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    container?.remove();
    removeMockSpeechSynthesis();
    vi.restoreAllMocks();
  });

  it('hides controls cleanly when speechSynthesis is not supported', async () => {
    removeMockSpeechSynthesis();
    expect(isSpeechSynthesisSupported()).toBe(false);

    const root = createRoot(container);
    await act(async () => {
      root.render(
        createElement(SpeechControlsBar, {
          supported: false,
          isSpeaking: false,
          rate: 1.0,
          readOptions: false,
          autoRead: false,
          onToggleSpeak: () => {},
          onChangeRate: () => {},
          onToggleReadOptions: () => {},
          onToggleAutoRead: () => {},
        }),
      );
    });

    expect(container.innerHTML).toBe('');
    await act(async () => root.unmount());
  });

  it('handles voiceschanged, chunk queue playback, auto-read on question change, and lifecycle cancellation', async () => {
    const controller = installMockSpeechSynthesis([]);
    const q1: SingleChoiceQuestion = {
      id: 'q1',
      type: 'single_choice',
      domainId: 'D1',
      objectiveId: '1.1',
      prompt: 'First question sentence. Second question sentence.',
      options: [{ id: 'A', text: 'First answer' }],
      correctOptionId: 'A',
      explanation: { summary: 'Exp 1' },
    };
    const q2: SingleChoiceQuestion = {
      id: 'q2',
      type: 'single_choice',
      domainId: 'D1',
      objectiveId: '1.2',
      prompt: 'Second question loaded.',
      options: [{ id: 'A', text: 'Second answer' }],
      correctOptionId: 'A',
      explanation: { summary: 'Exp 2' },
    };

    function Harness({
      question,
      qKey,
      active,
    }: {
      question: ExamQuestion;
      qKey: string;
      active: boolean;
    }) {
      const tts = useQuestionSpeech(question, qKey, active);
      return createElement(SpeechControlsBar, {
        supported: tts.supported,
        isSpeaking: tts.isSpeaking,
        rate: tts.rate,
        readOptions: tts.readOptions,
        autoRead: tts.autoRead,
        voiceName: tts.voiceName,
        onToggleSpeak: tts.toggleSpeak,
        onChangeRate: tts.setRate,
        onToggleReadOptions: tts.toggleReadOptions,
        onToggleAutoRead: tts.toggleAutoRead,
      });
    }

    const root = createRoot(container);
    await act(async () => {
      root.render(createElement(Harness, { question: q1, qKey: 's1:0:q1', active: true }));
    });

    // Simulate async browser voice loading via voiceschanged
    await act(async () => {
      controller.triggerVoicesChanged([
        makeMockVoice('Microsoft David', 'en-US'),
        makeMockVoice('Microsoft Aria Online (Natural) - English (United States)', 'en-US'),
      ]);
    });

    const speakBtn = () => container.querySelector('button[aria-pressed]') as HTMLButtonElement;
    expect(speakBtn().textContent).toContain('Đọc');

    // Click Đọc -> speaks chunk 1 with en-US and Microsoft Aria
    await act(async () => {
      speakBtn().click();
    });

    expect(controller.spoken.length).toBe(1);
    expect(controller.spoken[0].lang).toBe('en-US');
    expect(controller.spoken[0].voice?.name).toContain('Microsoft Aria');
    expect(speakBtn().textContent).toContain('Dừng');

    // Finish chunk 0 -> queues chunk 1 and stays in Dừng state
    await act(async () => {
      controller.speaking = false;
      controller.spoken[0].onend?.();
    });
    expect(controller.spoken.length).toBe(2);
    expect(controller.spoken[1].text).toBe('Second question sentence.');
    expect(speakBtn().textContent).toContain('Dừng');

    // Finish chunk 1 -> returns to Đọc cleanly
    await act(async () => {
      controller.speaking = false;
      controller.spoken[1].onend?.();
    });
    expect(speakBtn().textContent).toContain('Đọc');

    // Stale onend from an earlier stopped utterance does not break new state
    await act(async () => {
      speakBtn().click();
    });
    const staleUtterance = controller.spoken[controller.spoken.length - 1];
    await act(async () => {
      speakBtn().click(); // stop manually
    });
    expect(speakBtn().textContent).toContain('Đọc');
    await act(async () => {
      staleUtterance.onend?.();
    });
    expect(controller.spoken.length).toBe(3);

    // Enable Auto-read toggle and verify persisted in localStorage
    const autoBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Tự động đọc'),
    ) as HTMLButtonElement;
    await act(async () => {
      autoBtn.click();
    });
    expect(window.localStorage.getItem(SPEECH_STORAGE_KEYS.autoRead)).toBe('true');

    // Navigate to Q2 -> auto-read cancels prior state and speaks Q2
    const cancelBeforeNav = controller.cancelCalls;
    await act(async () => {
      root.render(createElement(Harness, { question: q2, qKey: 's1:1:q2', active: true }));
    });
    expect(controller.cancelCalls).toBeGreaterThan(cancelBeforeNav);
    expect(controller.spoken[controller.spoken.length - 1].text).toContain(
      'Second question loaded.',
    );

    // Navigating to summary (active = false) cancels speech immediately
    const cancelBeforeSummary = controller.cancelCalls;
    await act(async () => {
      root.render(createElement(Harness, { question: q2, qKey: 's1:1:q2', active: false }));
    });
    expect(controller.cancelCalls).toBeGreaterThan(cancelBeforeSummary);
    expect(speakBtn().textContent).toContain('Đọc');

    // beforeunload cancels speech immediately
    const cancelBeforeUnload = controller.cancelCalls;
    await act(async () => {
      window.dispatchEvent(new Event('beforeunload'));
    });
    expect(controller.cancelCalls).toBeGreaterThan(cancelBeforeUnload);

    // Unmount cleanup cancels speech cleanly
    const cancelBeforeUnmount = controller.cancelCalls;
    await act(async () => {
      root.unmount();
    });
    expect(controller.cancelCalls).toBeGreaterThan(cancelBeforeUnmount);
  });
});
