import type { ExamQuestion, QuestionAnswer } from '../types/exam';

/**
 * Removes trailing commas before `}` or `]` outside of JSON string literals.
 */
function stripTrailingCommasOutsideStrings(input: string): string {
  let result = '';
  let inString = false;
  let escaped = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];

    if (inString) {
      result += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
      result += ch;
      continue;
    }

    if (ch === ',') {
      let j = i + 1;
      while (j < input.length && /\s/.test(input[j])) {
        j += 1;
      }
      if (j < input.length && (input[j] === '}' || input[j] === ']')) {
        // Skip harmless trailing comma
        continue;
      }
    }

    result += ch;
  }

  return result;
}

/**
 * Strips UTF-8 BOM, leading/trailing markdown code fences (```json / ```),
 * and harmless trailing commas outside JSON string literals.
 */
export function stripJsonFences(raw: string): string {
  let text = raw.replace(/^\uFEFF/, '').trim();
  if (!text) {
    return '';
  }

  // Case 1: The string itself starts with a markdown code fence
  if (text.startsWith('```')) {
    text = text.replace(/^```(?:jsonc?|javascript|js|ts|typescript)?\s*\r?\n?/i, '');
    text = text.replace(/\r?\n?\s*```\s*$/, '');
    text = text.trim();
  } else if (!text.startsWith('{') && !text.startsWith('[')) {
    // Case 2: Gemini Web / Canvas wrapped the JSON fence with conversational prose
    const openMatch = text.match(/```(?:jsonc?|javascript|js|ts|typescript)?\s*\r?\n?/i);
    if (openMatch && openMatch.index !== undefined) {
      const startIdx = openMatch.index + openMatch[0].length;
      const lastCloseIdx = text.lastIndexOf('```');
      if (lastCloseIdx > startIdx) {
        text = text.slice(startIdx, lastCloseIdx).trim();
      } else {
        text = text.slice(startIdx).trim();
      }
    }
  }

  return stripTrailingCommasOutsideStrings(text).trim();
}

/**
 * Normalizes raw string or object input into a parsed JSON value ready for validation.
 */
export function normalizeExamDeckInput(
  raw: string | unknown,
): { parsed?: unknown; parseError?: string } {
  if (raw === null || raw === undefined) {
    return { parseError: 'Dữ liệu đầu vào trống.' };
  }

  if (typeof raw !== 'string') {
    return { parsed: raw };
  }

  const cleaned = stripJsonFences(raw);
  if (!cleaned) {
    return {
      parseError:
        'Nội dung JSON trống. Hãy dán JSON từ Gemini Canvas hoặc tải lên file .json.',
    };
  }

  try {
    const parsed: unknown = JSON.parse(cleaned);
    return { parsed };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { parseError: `Lỗi cú pháp JSON: ${message}` };
  }
}

/**
 * Creates a clean, unattempted QuestionAnswer matching the exact question type.
 */
export function createEmptyAnswer(q: ExamQuestion): QuestionAnswer {
  switch (q.type) {
    case 'single_choice':
      return { type: 'single_choice', optionId: null };
    case 'multiple_choice':
      return { type: 'multiple_choice', optionIds: [] };
    case 'matrix_tf':
      return {
        type: 'matrix_tf',
        values: Object.fromEntries(q.statements.map((s) => [s.id, null])),
      };
    case 'sequencing':
      return { type: 'sequencing', orderedIds: [] };
    case 'matching':
      return {
        type: 'matching',
        pairs: Object.fromEntries(q.targets.map((t) => [t.id, null])),
      };
    case 'hotspot_table':
      return { type: 'hotspot_table', cellIds: [] };
    case 'dropdown_fill':
      return {
        type: 'dropdown_fill',
        values: Object.fromEntries(q.blanks.map((b) => [b.id, null])),
      };
  }
}
