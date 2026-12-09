import type { ExamQuestion, QuestionAnswer } from '../../../types/exam';
import { createEmptyAnswer } from '../../../engine/normalizer';
import { DropdownFillQuestionView } from './DropdownFillQuestionView';
import { HotspotTableQuestionView } from './HotspotTableQuestionView';
import { MatchingQuestionView } from './MatchingQuestionView';
import { MatrixTFQuestionView } from './MatrixTFQuestionView';
import { MultipleChoiceQuestionView } from './MultipleChoiceQuestionView';
import { SequencingQuestionView } from './SequencingQuestionView';
import { SingleChoiceQuestionView } from './SingleChoiceQuestionView';

interface QuestionRendererProps {
  question: ExamQuestion;
  answer?: QuestionAnswer;
  onChange: (next: QuestionAnswer) => void;
  disabled?: boolean;
  showFeedback?: boolean;
  fontSize?: 'normal' | 'large';
  highContrast?: boolean;
}

export function QuestionRenderer({
  question,
  answer,
  onChange,
  disabled = false,
  showFeedback = false,
  fontSize = 'normal',
  highContrast = false,
}: QuestionRendererProps) {
  const safeAnswer =
    answer && answer.type === question.type ? answer : createEmptyAnswer(question);

  const common = { disabled, showFeedback, fontSize, highContrast };

  switch (question.type) {
    case 'single_choice':
      return (
        <SingleChoiceQuestionView
          question={question}
          answer={safeAnswer as Extract<QuestionAnswer, { type: 'single_choice' }>}
          onChange={onChange}
          {...common}
        />
      );
    case 'multiple_choice':
      return (
        <MultipleChoiceQuestionView
          question={question}
          answer={safeAnswer as Extract<QuestionAnswer, { type: 'multiple_choice' }>}
          onChange={onChange}
          {...common}
        />
      );
    case 'matrix_tf':
      return (
        <MatrixTFQuestionView
          question={question}
          answer={safeAnswer as Extract<QuestionAnswer, { type: 'matrix_tf' }>}
          onChange={onChange}
          {...common}
        />
      );
    case 'sequencing':
      return (
        <SequencingQuestionView
          question={question}
          answer={safeAnswer as Extract<QuestionAnswer, { type: 'sequencing' }>}
          onChange={onChange}
          {...common}
        />
      );
    case 'matching':
      return (
        <MatchingQuestionView
          question={question}
          answer={safeAnswer as Extract<QuestionAnswer, { type: 'matching' }>}
          onChange={onChange}
          {...common}
        />
      );
    case 'hotspot_table':
      return (
        <HotspotTableQuestionView
          question={question}
          answer={safeAnswer as Extract<QuestionAnswer, { type: 'hotspot_table' }>}
          onChange={onChange}
          {...common}
        />
      );
    case 'dropdown_fill':
      return (
        <DropdownFillQuestionView
          question={question}
          answer={safeAnswer as Extract<QuestionAnswer, { type: 'dropdown_fill' }>}
          onChange={onChange}
          {...common}
        />
      );
  }
}
