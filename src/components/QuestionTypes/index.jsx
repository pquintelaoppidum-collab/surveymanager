import TextQuestion from './TextQuestion';
import SingleChoiceQuestion from './SingleChoiceQuestion';
import MultipleChoiceQuestion from './MultipleChoiceQuestion';
import DropdownQuestion from './DropdownQuestion';
import YesNoQuestion from './YesNoQuestion';
import RatingQuestion from './RatingQuestion';
import NPSQuestion from './NPSQuestion';
import ScaleQuestion from './ScaleQuestion';
import MatrixQuestion from './MatrixQuestion';

const componentMap = {
  text_short: TextQuestion,
  text_long: TextQuestion,
  email: TextQuestion,
  phone: TextQuestion,
  number: TextQuestion,
  single_choice: SingleChoiceQuestion,
  multiple_choice: MultipleChoiceQuestion,
  dropdown: DropdownQuestion,
  yes_no: YesNoQuestion,
  ranking: SingleChoiceQuestion,
  rating_stars: RatingQuestion,
  nps: NPSQuestion,
  scale: ScaleQuestion,
  emoji: RatingQuestion,
  matrix: MatrixQuestion,
  date: TextQuestion,
  file: TextQuestion,
};

export function QuestionRenderer({ question, value, onChange, disabled = false, error = null }) {
  const Component = componentMap[question.type];

  if (!Component) {
    return (
      <div className="p-4 bg-gray-100 rounded-lg text-sm text-gray-500">
        Unsupported question type: {question.type}
      </div>
    );
  }

  return (
    <Component
      question={question}
      value={value}
      onChange={onChange}
      disabled={disabled}
      error={error}
    />
  );
}

export {
  TextQuestion,
  SingleChoiceQuestion,
  MultipleChoiceQuestion,
  DropdownQuestion,
  YesNoQuestion,
  RatingQuestion,
  NPSQuestion,
  ScaleQuestion,
  MatrixQuestion,
};
