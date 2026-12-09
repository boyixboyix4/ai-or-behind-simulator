import type { ExamQuestion, QuestionAnswer, QuestionType } from '../../types/exam';

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  single_choice: 'Trắc nghiệm 1 đáp án',
  multiple_choice: 'Chọn nhiều đáp án',
  matrix_tf: 'Bảng Đúng / Sai',
  sequencing: 'Sắp xếp thứ tự',
  matching: 'Ghép nối',
  hotspot_table: 'Chọn ô trên bảng',
  dropdown_fill: 'Điền từ (Dropdown)',
};

export function formatMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface AnswerDiffPair {
  userSummary: string[];
  correctSummary: string[];
}

export function buildAnswerDiff(
  question: ExamQuestion,
  answer?: QuestionAnswer,
): AnswerDiffPair {
  switch (question.type) {
    case 'single_choice': {
      const optMap = new Map(question.options.map((o) => [o.id, o.text]));
      const userId = answer?.type === 'single_choice' ? answer.optionId : null;
      return {
        userSummary: [userId ? optMap.get(userId) ?? userId : '(Chưa chọn)'],
        correctSummary: [optMap.get(question.correctOptionId) ?? question.correctOptionId],
      };
    }

    case 'multiple_choice': {
      const optMap = new Map(question.options.map((o) => [o.id, o.text]));
      const userIds = answer?.type === 'multiple_choice' ? answer.optionIds : [];
      return {
        userSummary:
          userIds.length > 0
            ? userIds.map((id) => optMap.get(id) ?? id)
            : ['(Chưa chọn)'],
        correctSummary: question.correctOptionIds.map((id) => optMap.get(id) ?? id),
      };
    }

    case 'matrix_tf': {
      const tLabel = question.trueLabel || 'Đúng';
      const fLabel = question.falseLabel || 'Sai';
      const vals = answer?.type === 'matrix_tf' ? answer.values : {};
      return {
        userSummary: question.statements.map((s) => {
          const v = vals[s.id];
          const text = v === true ? tLabel : v === false ? fLabel : 'Chưa chọn';
          return `${s.text}: ${text}`;
        }),
        correctSummary: question.statements.map(
          (s) => `${s.text}: ${s.correct ? tLabel : fLabel}`,
        ),
      };
    }

    case 'sequencing': {
      const itemMap = new Map(question.items.map((i) => [i.id, i.text]));
      const userIds = answer?.type === 'sequencing' ? answer.orderedIds : [];
      const targetLen = question.requiredCount ?? question.correctOrder.length;
      return {
        userSummary:
          userIds.length > 0
            ? userIds.map((id, idx) => `${idx + 1}. ${itemMap.get(id) ?? id}`)
            : ['(Chưa sắp xếp)'],
        correctSummary: question.correctOrder
          .slice(0, targetLen)
          .map((id, idx) => `${idx + 1}. ${itemMap.get(id) ?? id}`),
      };
    }

    case 'matching': {
      const srcMap = new Map(question.sources.map((s) => [s.id, s.text]));
      const pairs = answer?.type === 'matching' ? answer.pairs : {};
      return {
        userSummary: question.targets.map((t) => {
          const sid = pairs[t.id];
          return `${t.text} → ${sid ? srcMap.get(sid) ?? sid : '(Chưa ghép)'}`;
        }),
        correctSummary: question.targets.map(
          (t) => `${t.text} → ${srcMap.get(t.correctSourceId) ?? t.correctSourceId}`,
        ),
      };
    }

    case 'hotspot_table': {
      const cellMap = new Map<string, string>();
      question.grid.rows.forEach((r) =>
        r.cells.forEach((c) => {
          const prefix = r.rowLabel ? `${r.rowLabel} / ` : '';
          cellMap.set(c.id, `${prefix}${c.label}`);
        }),
      );
      const userIds = answer?.type === 'hotspot_table' ? answer.cellIds : [];
      return {
        userSummary:
          userIds.length > 0
            ? userIds.map((id) => cellMap.get(id) ?? id)
            : ['(Chưa chọn ô nào)'],
        correctSummary: question.correctCellIds.map((id) => cellMap.get(id) ?? id),
      };
    }

    case 'dropdown_fill': {
      const vals = answer?.type === 'dropdown_fill' ? answer.values : {};
      return {
        userSummary: question.blanks.map(
          (b, idx) => `${b.label || `Chỗ trống ${idx + 1}`}: ${vals[b.id] ?? '(Chưa chọn)'}`,
        ),
        correctSummary: question.blanks.map(
          (b, idx) => `${b.label || `Chỗ trống ${idx + 1}`}: ${b.correctOption}`,
        ),
      };
    }
  }
}
