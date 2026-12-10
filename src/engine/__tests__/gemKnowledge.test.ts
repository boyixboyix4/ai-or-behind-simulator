import { describe, expect, it } from 'vitest';
import { GEM_INSTRUCTIONS_TEXT, GEM_KNOWLEDGE_FILES } from '../../data/gemSkill';
import { SYLLABUS_TRACKS } from '../../data/syllabus';
import type { QuestionType } from '../../types/exam';
import { validateExamDeck } from '../validator';
import instructionsMd from '../../../public/gemini-gem/01-GEM-INSTRUCTIONS.md?raw';
import genAiSyllabusMd from '../../../public/gemini-gem/02-KNOWLEDGE-SYLLABUS-GEN-AI.md?raw';
import itsAiSyllabusMd from '../../../public/gemini-gem/03-KNOWLEDGE-SYLLABUS-ITS-307.md?raw';
import sampleDeckRaw from '../../../public/gemini-gem/04-KNOWLEDGE-SCHEMA-AND-SAMPLES.json?raw';
import setupGuideMd from '../../../public/gemini-gem/SETUP-GEMINI-GEM.md?raw';

function normalizeNewlines(text: string): string {
  return text.replace(/\r\n/g, '\n');
}

describe('Gemini Web Gem package & knowledge integrity', () => {
  it('keeps 01-GEM-INSTRUCTIONS.md synced with GEM_INSTRUCTIONS_TEXT and within Gemini size limit', () => {
    const content = normalizeNewlines(instructionsMd);

    expect(content).toBe(normalizeNewlines(GEM_INSTRUCTIONS_TEXT));
    expect(content.length).toBeLessThanOrEqual(8000);
    expect(content.length).toBeGreaterThan(1000);
  });

  it('covers all 20 GEN_AI objectives in 02-KNOWLEDGE-SYLLABUS-GEN-AI.md', () => {
    const genAi = SYLLABUS_TRACKS.find((t) => t.track === 'GEN_AI');

    expect(genAi).toBeDefined();
    const objectiveCodes =
      genAi?.domains.flatMap((d) => d.objectives.map((o) => o.code)) ?? [];
    expect(objectiveCodes).toHaveLength(20);

    for (const code of objectiveCodes) {
      expect(genAiSyllabusMd).toContain(`Objective \`${code}\``);
    }
  });

  it('covers all 27 ITS_AI objectives in 03-KNOWLEDGE-SYLLABUS-ITS-307.md', () => {
    const itsAi = SYLLABUS_TRACKS.find((t) => t.track === 'ITS_AI');

    expect(itsAi).toBeDefined();
    const objectiveCodes =
      itsAi?.domains.flatMap((d) => d.objectives.map((o) => o.code)) ?? [];
    expect(objectiveCodes).toHaveLength(27);

    for (const code of objectiveCodes) {
      expect(itsAiSyllabusMd).toContain(`Objective \`${code}\``);
    }
  });

  it('validates 04-KNOWLEDGE-SCHEMA-AND-SAMPLES.json with 0 errors and 0 warnings across all 7 question types', () => {
    const result = validateExamDeck(sampleDeckRaw);

    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
    expect(result.valid).toBe(true);
    expect(result.deck).toBeDefined();

    const expectedTypes: QuestionType[] = [
      'single_choice',
      'multiple_choice',
      'matrix_tf',
      'sequencing',
      'matching',
      'hotspot_table',
      'dropdown_fill',
    ];
    const actualTypes = new Set(result.deck?.questions.map((q) => q.type));
    for (const qType of expectedTypes) {
      expect(actualTypes.has(qType)).toBe(true);
    }
  });

  it('provides non-empty content for all declared downloadable files in public/gemini-gem', () => {
    const rawFiles: Record<string, string> = {
      '01-GEM-INSTRUCTIONS.md': instructionsMd,
      '02-KNOWLEDGE-SYLLABUS-GEN-AI.md': genAiSyllabusMd,
      '03-KNOWLEDGE-SYLLABUS-ITS-307.md': itsAiSyllabusMd,
      '04-KNOWLEDGE-SCHEMA-AND-SAMPLES.json': sampleDeckRaw,
      'SETUP-GEMINI-GEM.md': setupGuideMd,
    };

    for (const file of GEM_KNOWLEDGE_FILES) {
      expect(rawFiles[file.filename]).toBeDefined();
      expect(rawFiles[file.filename].length).toBeGreaterThan(100);
    }
  });
});
