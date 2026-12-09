import type {
  AnswerMap,
  DomainBreakdown,
  ExamAttemptResult,
  ExamDeck,
  ExamMode,
  ExamQuestion,
  ObjectiveBreakdown,
  QuestionAnswer,
  QuestionGradeResult,
} from '../types/exam';

/**
 * Returns true if the learner has made at least one interaction/selection
 * on the question (even if incomplete).
 */
export function isQuestionAttempted(
  question: ExamQuestion,
  answer?: QuestionAnswer,
): boolean {
  if (!answer || answer.type !== question.type) {
    return false;
  }

  switch (question.type) {
    case 'single_choice':
      return (
        answer.type === 'single_choice' &&
        typeof answer.optionId === 'string' &&
        answer.optionId.length > 0
      );
    case 'multiple_choice':
      return answer.type === 'multiple_choice' && answer.optionIds.length > 0;
    case 'matrix_tf':
      return (
        answer.type === 'matrix_tf' &&
        question.statements.some(
          (s) => answer.values[s.id] === true || answer.values[s.id] === false,
        )
      );
    case 'sequencing':
      return answer.type === 'sequencing' && answer.orderedIds.length > 0;
    case 'matching':
      return (
        answer.type === 'matching' &&
        question.targets.some(
          (t) => typeof answer.pairs[t.id] === 'string' && answer.pairs[t.id] !== '',
        )
      );
    case 'hotspot_table':
      return answer.type === 'hotspot_table' && answer.cellIds.length > 0;
    case 'dropdown_fill':
      return (
        answer.type === 'dropdown_fill' &&
        question.blanks.some(
          (b) => typeof answer.values[b.id] === 'string' && answer.values[b.id] !== '',
        )
      );
  }
}

/**
 * Strict Certiport Unanswered rule:
 * Returns true ONLY if every required part/slot/selection of the question is filled.
 */
export function isQuestionComplete(
  question: ExamQuestion,
  answer?: QuestionAnswer,
): boolean {
  if (!answer || answer.type !== question.type) {
    return false;
  }

  switch (question.type) {
    case 'single_choice':
      return (
        answer.type === 'single_choice' &&
        typeof answer.optionId === 'string' &&
        answer.optionId.length > 0
      );

    case 'multiple_choice': {
      if (answer.type !== 'multiple_choice') return false;
      const uniqueSelected = new Set(answer.optionIds.filter(Boolean));
      return uniqueSelected.size >= question.requiredCount;
    }

    case 'matrix_tf': {
      if (answer.type !== 'matrix_tf') return false;
      return question.statements.every(
        (s) => answer.values[s.id] === true || answer.values[s.id] === false,
      );
    }

    case 'sequencing': {
      if (answer.type !== 'sequencing') return false;
      const required = question.requiredCount ?? question.correctOrder.length;
      const uniqueOrdered = new Set(answer.orderedIds.filter(Boolean));
      return uniqueOrdered.size >= required;
    }

    case 'matching': {
      if (answer.type !== 'matching') return false;
      return question.targets.every(
        (t) => typeof answer.pairs[t.id] === 'string' && answer.pairs[t.id] !== '',
      );
    }

    case 'hotspot_table': {
      if (answer.type !== 'hotspot_table') return false;
      const required = question.requiredSelections ?? question.correctCellIds.length;
      const uniqueCells = new Set(answer.cellIds.filter(Boolean));
      return uniqueCells.size >= required;
    }

    case 'dropdown_fill': {
      if (answer.type !== 'dropdown_fill') return false;
      return question.blanks.every(
        (b) => typeof answer.values[b.id] === 'string' && answer.values[b.id] !== '',
      );
    }
  }
}

/**
 * Grades a single question.
 * Default scoring is Certiport binary all-or-nothing (1 or 0).
 * When `question.partialCredit === true`, awards `matchedParts / totalParts`.
 */
export function gradeQuestion(
  question: ExamQuestion,
  answer?: QuestionAnswer,
): QuestionGradeResult {
  const attempted = isQuestionAttempted(question, answer);
  const answered = isQuestionComplete(question, answer);
  const partialAttempted = attempted && !answered;

  let totalParts = 1;
  let matchedParts = 0;
  let isCorrect = false;

  const matchingAnswer = answer && answer.type === question.type ? answer : undefined;

  switch (question.type) {
    case 'single_choice': {
      totalParts = 1;
      if (matchingAnswer && matchingAnswer.type === 'single_choice') {
        matchedParts = matchingAnswer.optionId === question.correctOptionId ? 1 : 0;
      }
      isCorrect = matchedParts === 1;
      break;
    }

    case 'multiple_choice': {
      totalParts = question.correctOptionIds.length;
      if (matchingAnswer && matchingAnswer.type === 'multiple_choice') {
        const uniqueSelected = new Set(matchingAnswer.optionIds.filter(Boolean));
        const rawMatched = question.correctOptionIds.filter((id) =>
          uniqueSelected.has(id),
        ).length;
        const excess = Math.max(0, uniqueSelected.size - question.requiredCount);
        matchedParts = Math.max(0, rawMatched - excess);
        isCorrect =
          uniqueSelected.size === question.requiredCount &&
          totalParts > 0 &&
          rawMatched === totalParts;
      }
      break;
    }

    case 'matrix_tf': {
      totalParts = question.statements.length;
      if (matchingAnswer && matchingAnswer.type === 'matrix_tf') {
        matchedParts = question.statements.filter(
          (s) => matchingAnswer.values[s.id] === s.correct,
        ).length;
        isCorrect = totalParts > 0 && matchedParts === totalParts;
      }
      break;
    }

    case 'sequencing': {
      totalParts = question.correctOrder.length;
      const maxAllowed = question.requiredCount ?? question.correctOrder.length;
      if (matchingAnswer && matchingAnswer.type === 'sequencing') {
        const ordered = matchingAnswer.orderedIds;
        const rawMatched = question.correctOrder.filter(
          (id, idx) => ordered[idx] === id,
        ).length;
        const excess = Math.max(0, ordered.length - maxAllowed);
        matchedParts = Math.max(0, rawMatched - excess);
        isCorrect =
          ordered.length === question.correctOrder.length &&
          totalParts > 0 &&
          rawMatched === totalParts;
      }
      break;
    }

    case 'matching': {
      totalParts = question.targets.length;
      if (matchingAnswer && matchingAnswer.type === 'matching') {
        matchedParts = question.targets.filter(
          (t) => matchingAnswer.pairs[t.id] === t.correctSourceId,
        ).length;
        isCorrect = totalParts > 0 && matchedParts === totalParts;
      }
      break;
    }

    case 'hotspot_table': {
      totalParts = question.correctCellIds.length;
      const maxAllowed = question.requiredSelections ?? question.correctCellIds.length;
      if (matchingAnswer && matchingAnswer.type === 'hotspot_table') {
        const uniqueCells = new Set(matchingAnswer.cellIds.filter(Boolean));
        const rawMatched = question.correctCellIds.filter((id) =>
          uniqueCells.has(id),
        ).length;
        const excess = Math.max(0, uniqueCells.size - maxAllowed);
        matchedParts = Math.max(0, rawMatched - excess);
        isCorrect =
          uniqueCells.size === question.correctCellIds.length &&
          totalParts > 0 &&
          rawMatched === totalParts;
      }
      break;
    }

    case 'dropdown_fill': {
      totalParts = question.blanks.length;
      if (matchingAnswer && matchingAnswer.type === 'dropdown_fill') {
        matchedParts = question.blanks.filter(
          (b) => matchingAnswer.values[b.id] === b.correctOption,
        ).length;
        isCorrect = totalParts > 0 && matchedParts === totalParts;
      }
      break;
    }
  }

  const maxPoints = 1;
  const earnedPoints =
    question.partialCredit === true
      ? totalParts > 0
        ? matchedParts / totalParts
        : 0
      : isCorrect
        ? 1
        : 0;

  return {
    questionId: question.id,
    objectiveId: question.objectiveId,
    domainId: question.domainId,
    answered,
    partialAttempted,
    isCorrect,
    earnedPoints,
    maxPoints,
    matchedParts,
    totalParts,
  };
}

/**
 * Certiport 0-1000 piecewise linear scaled score (70% raw = 700 pass threshold).
 */
export function calculateScaledScore(rawEarned: number, rawMax: number): number {
  if (rawMax <= 0 || !Number.isFinite(rawEarned) || !Number.isFinite(rawMax)) {
    return 0;
  }

  const ratio = Math.max(0, Math.min(1, rawEarned / rawMax));
  const scaled =
    ratio <= 0.7
      ? Math.round((ratio / 0.7) * 700)
      : Math.round(700 + ((ratio - 0.7) / 0.3) * 300);

  return Math.max(0, Math.min(1000, scaled));
}

/**
 * Grades a full exam attempt and computes domain/objective breakdowns.
 */
export function gradeExam(
  deck: ExamDeck,
  answers: AnswerMap,
  elapsedSeconds: number,
  mode: ExamMode,
  startedAt: string,
): ExamAttemptResult {
  const questionResults: Record<string, QuestionGradeResult> = {};
  const domainMap = new Map<
    string,
    { total: number; correct: number; earnedPoints: number }
  >();
  const objectiveMap = new Map<string, { total: number; correct: number }>();

  let answeredCount = 0;
  let correctCount = 0;
  let rawEarned = 0;
  let rawMax = 0;
  const wrongQuestionIds: string[] = [];

  for (const question of deck.questions) {
    const result = gradeQuestion(question, answers[question.id]);
    questionResults[question.id] = result;

    if (result.answered) answeredCount += 1;
    if (result.isCorrect) {
      correctCount += 1;
    } else {
      wrongQuestionIds.push(question.id);
    }

    rawEarned += result.earnedPoints;
    rawMax += result.maxPoints;

    const domainAcc = domainMap.get(question.domainId) ?? {
      total: 0,
      correct: 0,
      earnedPoints: 0,
    };
    domainAcc.total += 1;
    if (result.isCorrect) domainAcc.correct += 1;
    domainAcc.earnedPoints += result.earnedPoints;
    domainMap.set(question.domainId, domainAcc);

    const objAcc = objectiveMap.get(question.objectiveId) ?? {
      total: 0,
      correct: 0,
    };
    objAcc.total += 1;
    if (result.isCorrect) objAcc.correct += 1;
    objectiveMap.set(question.objectiveId, objAcc);
  }

  const totalQuestions = deck.questions.length;
  const safeElapsed = Math.max(0, Math.round(elapsedSeconds));
  const scaledScore = calculateScaledScore(rawEarned, rawMax);
  const passScore = deck.passScore ?? 700;

  const domainBreakdown: DomainBreakdown[] = Array.from(domainMap.entries()).map(
    ([domainId, stats]) => ({
      domainId,
      total: stats.total,
      correct: stats.correct,
      earnedPoints: Math.round(stats.earnedPoints * 1000) / 1000,
      accuracy:
        stats.total > 0
          ? Math.round((stats.earnedPoints / stats.total) * 1000) / 10
          : 0,
    }),
  );

  const objectiveBreakdown: ObjectiveBreakdown[] = Array.from(
    objectiveMap.entries(),
  ).map(([objectiveId, stats]) => ({
    objectiveId,
    total: stats.total,
    correct: stats.correct,
    accuracy:
      stats.total > 0 ? Math.round((stats.correct / stats.total) * 1000) / 10 : 0,
  }));

  return {
    id: `attempt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    deckId: deck.id,
    deckTitle: deck.title,
    track: deck.track,
    mode,
    startedAt,
    finishedAt: new Date().toISOString(),
    elapsedSeconds: safeElapsed,
    totalQuestions,
    answeredCount,
    correctCount,
    rawEarned: Math.round(rawEarned * 1000) / 1000,
    rawMax,
    accuracyPercent:
      rawMax > 0 ? Math.round((rawEarned / rawMax) * 1000) / 10 : 0,
    scaledScore,
    passed: scaledScore >= passScore,
    avgSecondsPerQuestion:
      totalQuestions > 0
        ? Math.round((safeElapsed / totalQuestions) * 10) / 10
        : 0,
    questionResults,
    domainBreakdown,
    objectiveBreakdown,
    wrongQuestionIds,
    answers: { ...answers },
  };
}
