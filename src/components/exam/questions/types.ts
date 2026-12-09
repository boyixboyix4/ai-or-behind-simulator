import type { ExamQuestion, QuestionAnswer } from '../../../types/exam';

export interface QuestionViewProps<
  Q extends ExamQuestion = ExamQuestion,
  A extends QuestionAnswer = QuestionAnswer,
> {
  question: Q;
  answer: A;
  onChange: (next: A) => void;
  disabled?: boolean;
  showFeedback?: boolean;
  fontSize?: 'normal' | 'large';
  highContrast?: boolean;
}
