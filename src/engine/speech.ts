import type { ExamQuestion, Exhibit } from '../types/exam';

export type SpeechRate = 0.8 | 1.0 | 1.25 | 1.5;

export const SPEECH_RATES: readonly SpeechRate[] = [0.8, 1.0, 1.25, 1.5] as const;

export interface SpeechPreferences {
  rate: SpeechRate;
  readOptions: boolean;
  autoRead: boolean;
}

export const DEFAULT_SPEECH_PREFERENCES: SpeechPreferences = {
  rate: 1.0,
  readOptions: false,
  autoRead: false,
};

export const SPEECH_STORAGE_KEYS = {
  rate: 'ai_or_behind_v1_tts_rate',
  readOptions: 'ai_or_behind_v1_tts_read_options',
  autoRead: 'ai_or_behind_v1_tts_auto_read',
} as const;

const NATURAL_VOICE_PRIORITY = [
  'google us english',
  'microsoft aria',
  'microsoft jenny',
  'samantha',
] as const;

function getSafeLocalStorage(): Storage | null {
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

export function normalizeSpeechRate(value: unknown): SpeechRate {
  const num = typeof value === 'number' ? value : Number(value);
  for (const allowed of SPEECH_RATES) {
    if (Math.abs(num - allowed) < 0.01) {
      return allowed;
    }
  }
  return 1.0;
}

export function loadSpeechPreferences(): SpeechPreferences {
  const ls = getSafeLocalStorage();
  if (!ls) return { ...DEFAULT_SPEECH_PREFERENCES };

  try {
    const rawRate = ls.getItem(SPEECH_STORAGE_KEYS.rate);
    const rawReadOptions = ls.getItem(SPEECH_STORAGE_KEYS.readOptions);
    const rawAutoRead = ls.getItem(SPEECH_STORAGE_KEYS.autoRead);

    return {
      rate: rawRate !== null ? normalizeSpeechRate(rawRate) : DEFAULT_SPEECH_PREFERENCES.rate,
      readOptions: rawReadOptions === 'true',
      autoRead: rawAutoRead === 'true',
    };
  } catch {
    return { ...DEFAULT_SPEECH_PREFERENCES };
  }
}

export function saveSpeechPreferences(prefs: SpeechPreferences): void {
  const ls = getSafeLocalStorage();
  if (!ls) return;

  try {
    ls.setItem(SPEECH_STORAGE_KEYS.rate, String(normalizeSpeechRate(prefs.rate)));
    ls.setItem(SPEECH_STORAGE_KEYS.readOptions, String(Boolean(prefs.readOptions)));
    ls.setItem(SPEECH_STORAGE_KEYS.autoRead, String(Boolean(prefs.autoRead)));
  } catch {
    // Ignore storage write errors in restricted browsing modes.
  }
}

export function isSpeechSynthesisSupported(): boolean {
  try {
    return (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      Boolean(window.speechSynthesis) &&
      typeof window.speechSynthesis.speak === 'function' &&
      typeof window.speechSynthesis.cancel === 'function' &&
      typeof window.SpeechSynthesisUtterance === 'function'
    );
  } catch {
    return false;
  }
}

export function cancelBrowserSpeech(): void {
  try {
    if (
      typeof window !== 'undefined' &&
      window.speechSynthesis &&
      typeof window.speechSynthesis.cancel === 'function'
    ) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore browser speech cancel failures.
  }
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");
}

/**
 * Strips HTML & Markdown syntax, replaces 3+ consecutive underscores with "blank",
 * and normalizes line breaks into natural period pauses for Web Speech API.
 */
export function cleanTextForSpeech(rawText: string): string {
  if (!rawText) return '';

  let text = String(rawText).replace(/\r\n?/g, '\n');

  // Preserve paragraph/list boundaries from block HTML tags before stripping tags.
  text = text
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<\/?(?:br|p|div|li|tr|h[1-6]|blockquote|pre|section|article)\b[^>]*>/gi, '\n')
    .replace(/<\/?[a-zA-Z][^>]*>/g, ' ');

  text = decodeHtmlEntities(text);

  // Convert 3+ underscores to "blank" before handling Markdown formatting.
  text = text.replace(/_{3,}/g, ' blank ');

  // Strip Markdown links/images while keeping human-readable labels.
  text = text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');

  // Remove fenced code backtick language tags and Markdown symbols (** , *, `, #, ~~).
  text = text
    .replace(/```[a-zA-Z0-9_-]*\s*/g, ' ')
    .replace(/`+/g, '')
    .replace(/\*{1,3}/g, '')
    .replace(/#+/g, '')
    .replace(/~~/g, '');

  // Strip Markdown quote/bullet markers at the start of lines.
  const lines = text
    .split(/\n+/)
    .map((line) =>
      line
        .replace(/^\s*(?:>\s*|[-•]\s+)/, '')
        .replace(/[ \t]+/g, ' ')
        .replace(/\s+([.,!?;:])/g, '$1')
        .trim(),
    )
    .filter(Boolean);

  if (lines.length === 0) return '';

  // Normalize line breaks into periods so the synthesizer pauses naturally between lines.
  const joined = lines
    .map((line, index) => {
      if (index < lines.length - 1 && !/[.?!:;]$/.test(line)) {
        return `${line}.`;
      }
      return line;
    })
    .join(' ');

  return joined
    .replace(/[ \t]+/g, ' ')
    .replace(/\s+([.,!?;:])/g, '$1')
    .replace(/(?<!\.)\.\.(?!\.)/g, '.')
    .trim();
}

function ensureSentenceEnd(raw: string): string {
  const cleaned = cleanTextForSpeech(raw);
  if (!cleaned) return '';
  return /[.?!:;]$/.test(cleaned) ? cleaned : `${cleaned}.`;
}

function buildExhibitSpeechSections(exhibit: Exhibit): string[] {
  const parts: string[] = [];

  if (exhibit.title) {
    parts.push(ensureSentenceEnd(exhibit.title));
  }

  switch (exhibit.kind) {
    case 'scenario': {
      if (exhibit.content) {
        parts.push(ensureSentenceEnd(exhibit.content));
      }
      break;
    }

    case 'prompt_output': {
      if (exhibit.content) {
        parts.push(ensureSentenceEnd(exhibit.content));
      }
      if (exhibit.promptText) {
        parts.push(ensureSentenceEnd(`Initial prompt: ${exhibit.promptText}`));
      }
      if (exhibit.outputText) {
        parts.push(ensureSentenceEnd(`AI output: ${exhibit.outputText}`));
      }
      break;
    }

    case 'table': {
      if (exhibit.content) {
        parts.push(ensureSentenceEnd(exhibit.content));
      }
      const headers = exhibit.tableHeaders ?? [];
      const rows = exhibit.tableRows ?? [];
      rows.forEach((row, rIdx) => {
        const formattedCells = row
          .map((cell, cIdx) => {
            const cleanCell = cleanTextForSpeech(cell);
            if (!cleanCell) return '';
            const cleanHeader = headers[cIdx] ? cleanTextForSpeech(headers[cIdx]) : '';
            return cleanHeader ? `${cleanHeader}: ${cleanCell}` : cleanCell;
          })
          .filter(Boolean);
        if (formattedCells.length > 0) {
          parts.push(ensureSentenceEnd(`Row ${rIdx + 1}: ${formattedCells.join('; ')}`));
        }
      });
      break;
    }

    case 'code': {
      const codeBody = exhibit.content || exhibit.promptText;
      if (codeBody) {
        parts.push(ensureSentenceEnd(codeBody));
      }
      break;
    }

    case 'image': {
      if (exhibit.content) {
        parts.push(ensureSentenceEnd(exhibit.content));
      }
      if (exhibit.imageCaption) {
        parts.push(ensureSentenceEnd(exhibit.imageCaption));
      }
      break;
    }
  }

  return parts.filter(Boolean);
}

/**
 * Extracts structured speech text strictly from the active ExamQuestion object
 * (never scrapes arbitrary DOM buttons/counters) across all 7 Certiport question types.
 */
export function buildQuestionSpeechText(
  question: ExamQuestion,
  includeOptions: boolean,
): string {
  const parts: string[] = [];

  if (question.prompt) {
    parts.push(ensureSentenceEnd(question.prompt));
  }

  if (question.type === 'dropdown_fill' && question.template) {
    const spokenTemplate = question.template.replace(/\{\{[^}]+\}\}/g, ' blank ');
    parts.push(ensureSentenceEnd(spokenTemplate));
  }

  if (question.exhibit) {
    parts.push(...buildExhibitSpeechSections(question.exhibit));
  }

  if (question.instruction) {
    parts.push(ensureSentenceEnd(question.instruction));
  }

  if (includeOptions) {
    switch (question.type) {
      case 'single_choice':
      case 'multiple_choice': {
        question.options.forEach((opt, idx) => {
          const letter = String.fromCharCode(65 + idx);
          const cleanOpt = cleanTextForSpeech(opt.text);
          if (cleanOpt) {
            parts.push(ensureSentenceEnd(`Option ${letter}: ${cleanOpt}`));
          }
        });
        break;
      }

      case 'matrix_tf': {
        const trueLabel = cleanTextForSpeech(question.trueLabel || 'True');
        const falseLabel = cleanTextForSpeech(question.falseLabel || 'False');
        parts.push(ensureSentenceEnd(`Statements. Choices: ${trueLabel} or ${falseLabel}`));
        question.statements.forEach((stmt, idx) => {
          const cleanStmt = cleanTextForSpeech(stmt.text);
          if (cleanStmt) {
            parts.push(ensureSentenceEnd(`Statement ${idx + 1}: ${cleanStmt}`));
          }
        });
        break;
      }

      case 'sequencing': {
        parts.push('Items.');
        question.items.forEach((item, idx) => {
          const cleanItem = cleanTextForSpeech(item.text);
          if (cleanItem) {
            parts.push(ensureSentenceEnd(`Item ${idx + 1}: ${cleanItem}`));
          }
        });
        break;
      }

      case 'matching': {
        parts.push('Sources.');
        question.sources.forEach((src, idx) => {
          const cleanSrc = cleanTextForSpeech(src.text);
          if (cleanSrc) {
            parts.push(ensureSentenceEnd(`Source ${idx + 1}: ${cleanSrc}`));
          }
        });
        parts.push('Targets.');
        question.targets.forEach((tgt, idx) => {
          const cleanTgt = cleanTextForSpeech(tgt.text);
          if (cleanTgt) {
            parts.push(ensureSentenceEnd(`Target ${idx + 1}: ${cleanTgt}`));
          }
        });
        break;
      }

      case 'hotspot_table': {
        if (question.grid.title) {
          parts.push(ensureSentenceEnd(question.grid.title));
        }
        question.grid.rows.forEach((row, rIdx) => {
          const selectableLabels = row.cells
            .filter(
              (cell) =>
                cell.selectable === true || (cell.selectable !== false && cell.tone !== 'header'),
            )
            .map((cell) => cleanTextForSpeech(cell.label))
            .filter(Boolean);
          if (selectableLabels.length === 0) return;
          const prefix = row.rowLabel
            ? cleanTextForSpeech(row.rowLabel)
            : `Row ${rIdx + 1}`;
          parts.push(ensureSentenceEnd(`${prefix}: ${selectableLabels.join('; ')}`));
        });
        break;
      }

      case 'dropdown_fill': {
        question.blanks.forEach((blank, idx) => {
          const label = blank.label ? cleanTextForSpeech(blank.label) : `Blank ${idx + 1}`;
          const opts = blank.options.map((opt) => cleanTextForSpeech(opt)).filter(Boolean);
          if (opts.length > 0) {
            parts.push(ensureSentenceEnd(`${label} options: ${opts.join('; ')}`));
          }
        });
        break;
      }
    }
  }

  return parts.filter(Boolean).join(' ').trim();
}

function splitLongSegment(segment: string, maxLength: number): string[] {
  const trimmed = segment.trim();
  if (!trimmed) return [];
  if (trimmed.length <= maxLength) return [trimmed];

  const chunks: string[] = [];
  let remaining = trimmed;

  while (remaining.length > maxLength) {
    const windowSlice = remaining.slice(0, maxLength + 1);

    // Prefer splitting at clause boundaries (, ; :) before falling back to spaces.
    let splitAt = -1;
    const clauseMatches = [...windowSlice.matchAll(/[;:,]\s+/g)];
    for (let i = clauseMatches.length - 1; i >= 0; i -= 1) {
      const m = clauseMatches[i];
      const idx = (m.index ?? 0) + 1;
      if (idx >= Math.floor(maxLength * 0.35) && idx <= maxLength) {
        splitAt = idx;
        break;
      }
    }

    if (splitAt === -1) {
      splitAt = windowSlice.lastIndexOf(' ');
    }

    // Single unbroken token exceeds maxLength -> split after token end to avoid infinite loop.
    if (splitAt <= 0) {
      const nextSpace = remaining.indexOf(' ', maxLength);
      splitAt = nextSpace === -1 ? remaining.length : nextSpace;
    }

    const head = remaining.slice(0, splitAt).trim();
    if (head) chunks.push(head);
    remaining = remaining.slice(splitAt).trim();
  }

  if (remaining) {
    chunks.push(remaining);
  }

  return chunks;
}

/**
 * Splits long scenario/question text into short sentence chunks (<= maxLength chars)
 * to prevent Chrome/Edge from cutting off long utterances after ~15 seconds.
 */
export function splitTextIntoSpeechChunks(text: string, maxLength = 160): string[] {
  const normalized = text
    .replace(/\r\n?/g, '\n')
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) return [];

  const rawSentences = normalized
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const sentence of rawSentences) {
    if (sentence.length <= maxLength) {
      const lastIdx = chunks.length - 1;
      // Merge tiny adjacent fragments only if they stay well below maxLength.
      if (
        lastIdx >= 0 &&
        sentence.length < 24 &&
        chunks[lastIdx].length + 1 + sentence.length <= maxLength
      ) {
        chunks[lastIdx] = `${chunks[lastIdx]} ${sentence}`;
      } else {
        chunks.push(sentence);
      }
    } else {
      chunks.push(...splitLongSegment(sentence, maxLength));
    }
  }

  return chunks;
}

function normalizeVoiceLang(lang: string | undefined): string {
  return (lang || '').trim().toLowerCase().replace(/_/g, '-');
}

/**
 * Selects the best available natural English voice strictly in priority order:
 * Google US English -> Microsoft Aria -> Microsoft Jenny -> Samantha -> en-US -> en-GB -> any en-*.
 */
export function selectPreferredEnglishVoice(
  voices: readonly SpeechSynthesisVoice[],
): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;

  for (const keyword of NATURAL_VOICE_PRIORITY) {
    const matched = voices.find((v) =>
      (v.name || '').toLowerCase().includes(keyword),
    );
    if (matched) return matched;
  }

  const enUsVoice = voices.find((v) =>
    normalizeVoiceLang(v.lang).startsWith('en-us'),
  );
  if (enUsVoice) return enUsVoice;

  const enGbVoice = voices.find((v) =>
    normalizeVoiceLang(v.lang).startsWith('en-gb'),
  );
  if (enGbVoice) return enGbVoice;

  const anyEnglishVoice = voices.find((v) => {
    const lang = normalizeVoiceLang(v.lang);
    return lang === 'en' || lang.startsWith('en-');
  });
  return anyEnglishVoice ?? null;
}
