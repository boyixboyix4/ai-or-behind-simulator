import type { ExamDeck, VocabContextRef, VocabEntry } from '../types/exam';

export interface ParsedVocabItem {
  id: string;
  term: string;
  meaning: string;
}

/**
 * Normalize an English word or phrase into a stable deduplication key.
 */
export function normalizeVocabKey(term: string): string {
  return term
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/^[-*•\d.)\s]+/, '')
    .replace(/[.,;!?]+$/, '')
    .trim()
    .toLowerCase();
}

/**
 * Clean a raw English term while preserving natural casing (e.g. "RAG", "Prompt Injection").
 */
export function cleanVocabTerm(term: string): string {
  return term
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/^[-*•\d.)\s]+/, '')
    .replace(/[.,;!?]+$/, '')
    .trim();
}

/**
 * Parse a multi-line (or semicolon-separated) vocabulary note into structured entries.
 * Supports:
 * - "hallucination"
 * - "hallucination - ảo giác AI"
 * - "hallucination: ảo giác AI"
 * - "hallucination = ảo giác AI"
 * - "hallucination | ảo giác AI"
 * - "hallucination\tảo giác AI" (Quizlet/Anki TSV)
 */
export function parseVocabNoteText(raw: string): ParsedVocabItem[] {
  if (!raw || !raw.trim()) return [];

  const rawLines = raw
    .split(/\r?\n/)
    .flatMap((line) => {
      // Split by semicolon only when there's no obvious meaning separator before it
      if (line.includes(';') && !line.includes('\t')) {
        return line.split(';');
      }
      return [line];
    });

  const seen = new Map<string, ParsedVocabItem>();

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim().replace(/^[-*•]\s+/, '').trim();
    if (!trimmed) continue;

    let termPart = trimmed;
    let meaningPart = '';

    // Check explicit separators in priority order: tab, " - ", " — ", " – ", " : ", ": ", " = ", " | "
    const sepMatch = trimmed.match(
      /^(.+?)(?:\t|\s+[-—–=|]\s+|:\s+|\s+:\s+)(.+)$/,
    );
    if (sepMatch) {
      termPart = sepMatch[1];
      meaningPart = sepMatch[2].trim();
    }

    const cleanedTerm = cleanVocabTerm(termPart);
    const id = normalizeVocabKey(cleanedTerm);
    if (!id || cleanedTerm.length < 1) continue;

    const existing = seen.get(id);
    if (existing) {
      if (!existing.meaning && meaningPart) {
        existing.meaning = meaningPart;
      }
    } else {
      seen.set(id, {
        id,
        term: cleanedTerm,
        meaning: meaningPart,
      });
    }
  }

  return Array.from(seen.values());
}

/**
 * Format structured vocab items back into a clean multi-line note string.
 */
export function formatVocabNoteLines(items: Array<{ term: string; meaning?: string }>): string {
  return items
    .map((item) => {
      const term = cleanVocabTerm(item.term);
      const meaning = (item.meaning ?? '').trim();
      return meaning ? `${term} - ${meaning}` : term;
    })
    .filter(Boolean)
    .join('\n');
}

/**
 * Append a new term (and optional meaning) into a question's raw note string without duplicating.
 */
export function appendTermToNote(
  currentNote: string,
  term: string,
  meaning = '',
): { nextNote: string; added: boolean; updated: boolean; normalizedId: string } {
  const cleanedTerm = cleanVocabTerm(term);
  const id = normalizeVocabKey(cleanedTerm);
  if (!id) {
    return { nextNote: currentNote, added: false, updated: false, normalizedId: '' };
  }

  const parsed = parseVocabNoteText(currentNote);
  const idx = parsed.findIndex((item) => item.id === id);
  const trimmedMeaning = meaning.trim();

  if (idx >= 0) {
    if (trimmedMeaning && !parsed[idx].meaning) {
      parsed[idx] = { ...parsed[idx], meaning: trimmedMeaning };
      return {
        nextNote: formatVocabNoteLines(parsed),
        added: false,
        updated: true,
        normalizedId: id,
      };
    }
    return { nextNote: currentNote, added: false, updated: false, normalizedId: id };
  }

  const nextLine = trimmedMeaning ? `${cleanedTerm} - ${trimmedMeaning}` : cleanedTerm;
  const trimmedCurrent = currentNote.trim();
  const nextNote = trimmedCurrent ? `${trimmedCurrent}\n${nextLine}` : nextLine;
  return { nextNote, added: true, updated: false, normalizedId: id };
}

/**
 * Remove a term by normalized id from a question's raw note string.
 */
export function removeTermFromNote(currentNote: string, termId: string): string {
  const parsed = parseVocabNoteText(currentNote).filter((item) => item.id !== termId);
  return formatVocabNoteLines(parsed);
}

/**
 * Extract all vocabulary items across an exam deck's question notes, preserving question contexts.
 */
export function extractVocabFromExamNotes(
  deck: ExamDeck,
  sessionNotes: Record<string, string>,
  attemptId?: string,
  nowIso = new Date().toISOString(),
): Array<{
  id: string;
  term: string;
  meaning: string;
  context: VocabContextRef;
}> {
  const results: Array<{
    id: string;
    term: string;
    meaning: string;
    context: VocabContextRef;
  }> = [];

  deck.questions.forEach((q, idx) => {
    const rawNote = sessionNotes[q.id];
    if (!rawNote || !rawNote.trim()) return;
    const parsed = parseVocabNoteText(rawNote);
    const rawClean = q.prompt.replace(/\s+/g, ' ').trim();
    const snippet =
      rawClean.length > 140
        ? `${rawClean.slice(0, 140).replace(/\s+\S*$/, '')}…`
        : rawClean;

    for (const item of parsed) {
      results.push({
        id: item.id,
        term: item.term,
        meaning: item.meaning,
        context: {
          attemptId,
          deckId: deck.id,
          deckTitle: deck.title,
          questionId: q.id,
          questionNumber: idx + 1,
          objectiveId: q.objectiveId,
          promptSnippet: snippet,
          addedAt: nowIso,
        },
      });
    }
  });

  return results;
}

/**
 * Merge newly captured vocab items into an existing vocabulary bank.
 */
export function mergeVocabIntoBank(
  existingBank: VocabEntry[],
  incoming: Array<{
    id: string;
    term: string;
    meaning: string;
    context?: VocabContextRef;
  }>,
  nowIso = new Date().toISOString(),
): { nextBank: VocabEntry[]; touchedIds: string[]; newlyAddedCount: number } {
  const map = new Map<string, VocabEntry>();
  for (const entry of existingBank) {
    map.set(entry.id, {
      ...entry,
      contexts: [...entry.contexts],
    });
  }

  const touchedSet = new Set<string>();
  let newlyAddedCount = 0;

  for (const item of incoming) {
    const id = normalizeVocabKey(item.term);
    if (!id) continue;
    touchedSet.add(id);

    const existing = map.get(id);
    if (existing) {
      const nextContexts = [...existing.contexts];
      if (item.context) {
        const dupCtx = nextContexts.some(
          (c) =>
            c.deckId === item.context!.deckId &&
            c.questionId === item.context!.questionId &&
            c.attemptId === item.context!.attemptId,
        );
        if (!dupCtx) {
          nextContexts.unshift(item.context);
        }
      }
      map.set(id, {
        ...existing,
        meaning: existing.meaning || item.meaning,
        encounterCount: existing.encounterCount + 1,
        // If user noted the word again during an exam, surface it back for review
        mastered: false,
        contexts: nextContexts.slice(0, 15),
        updatedAt: nowIso,
      });
    } else {
      newlyAddedCount += 1;
      map.set(id, {
        id,
        term: cleanVocabTerm(item.term),
        meaning: item.meaning.trim(),
        mastered: false,
        encounterCount: 1,
        contexts: item.context ? [item.context] : [],
        createdAt: nowIso,
        updatedAt: nowIso,
      });
    }
  }

  const nextBank = Array.from(map.values()).sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  );
  return {
    nextBank,
    touchedIds: Array.from(touchedSet),
    newlyAddedCount,
  };
}

/**
 * Bulk-fill meanings into the vocabulary bank from pasted lines ("term - meaning" or TSV).
 */
export function applyBulkMeanings(
  existingBank: VocabEntry[],
  pastedText: string,
  createIfMissing = true,
  nowIso = new Date().toISOString(),
): { nextBank: VocabEntry[]; updatedCount: number; createdCount: number } {
  const parsed = parseVocabNoteText(pastedText);
  if (parsed.length === 0) {
    return { nextBank: existingBank, updatedCount: 0, createdCount: 0 };
  }

  const map = new Map<string, VocabEntry>(
    existingBank.map((e) => [e.id, { ...e, contexts: [...e.contexts] }]),
  );

  let updatedCount = 0;
  let createdCount = 0;

  for (const item of parsed) {
    const existing = map.get(item.id);
    if (existing) {
      if (item.meaning && item.meaning !== existing.meaning) {
        map.set(item.id, {
          ...existing,
          meaning: item.meaning,
          updatedAt: nowIso,
        });
        updatedCount += 1;
      }
    } else if (createIfMissing) {
      map.set(item.id, {
        id: item.id,
        term: item.term,
        meaning: item.meaning,
        mastered: false,
        encounterCount: 1,
        contexts: [],
        createdAt: nowIso,
        updatedAt: nowIso,
      });
      createdCount += 1;
    }
  }

  const nextBank = Array.from(map.values()).sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  );
  return { nextBank, updatedCount, createdCount };
}

export function getCambridgeDictionaryUrl(term: string): string {
  const slug = encodeURIComponent(cleanVocabTerm(term).toLowerCase());
  return `https://dictionary.cambridge.org/dictionary/english-vietnamese/${slug}`;
}

export function getGoogleTranslateUrl(term: string): string {
  const encoded = encodeURIComponent(cleanVocabTerm(term));
  return `https://translate.google.com/?sl=en&tl=vi&text=${encoded}&op=translate`;
}

export function buildVocabGeminiPrompt(entries: VocabEntry[]): string {
  if (entries.length === 0) return '';

  const lines = entries.map((e, i) => {
    const ctx = e.contexts[0];
    const ctxText = ctx ? ` (Ngữ cảnh câu thi: "${ctx.promptSnippet}")` : '';
    return `${i + 1}. ${e.term}${ctxText}`;
  });

  return [
    'Tôi đang ôn thi chứng chỉ AI (Certiport Generative AI Foundations / IT Specialist AI) bằng tiếng Anh.',
    'Hãy dịch sang tiếng Việt chuẩn thuật ngữ AI và giải thích ngắn gọn dễ nhớ cho danh sách từ vựng sau:',
    '',
    ...lines,
    '',
    'YÊU CẦU ĐẦU RA gồm 2 phần:',
    'Phần 1 — Bảng học nhanh: Từ tiếng Anh | Phiên âm | Nghĩa tiếng Việt trong ngữ cảnh AI | Ví dụ ngắn.',
    'Phần 2 — Khối văn bản dán nhanh vào Sổ từ vựng (mỗi dòng ĐÚNG định dạng `Từ tiếng Anh - Nghĩa ngắn gọn`, không đánh số, không giải thích dài để tôi copy dán 1 chạm vào app):',
    '```text',
    'term - nghĩa ngắn gọn',
    '```',
  ].join('\n');
}

export function buildVocabExportText(
  entries: VocabEntry[],
  format: 'tsv' | 'plain' = 'tsv',
): string {
  if (format === 'tsv') {
    return entries
      .map((e) => `${e.term}\t${e.meaning || '(chưa có nghĩa)'}`)
      .join('\n');
  }
  return entries
    .map((e) => (e.meaning ? `${e.term} - ${e.meaning}` : e.term))
    .join('\n');
}
