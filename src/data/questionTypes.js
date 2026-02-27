export const QUESTION_TYPES = {
  TEXT: [
    { type: 'text_short', label: 'Short Text', icon: 'Type' },
    { type: 'text_long', label: 'Long Text', icon: 'AlignLeft' },
    { type: 'email', label: 'Email', icon: 'Mail' },
    { type: 'phone', label: 'Phone', icon: 'Phone' },
    { type: 'number', label: 'Number', icon: 'Hash' },
  ],
  CHOICE: [
    { type: 'single_choice', label: 'Single Choice', icon: 'CircleDot' },
    { type: 'multiple_choice', label: 'Multiple Choice', icon: 'CheckSquare' },
    { type: 'dropdown', label: 'Dropdown', icon: 'ChevronDown' },
    { type: 'yes_no', label: 'Yes/No', icon: 'ToggleLeft' },
    { type: 'ranking', label: 'Ranking', icon: 'ListOrdered' },
  ],
  RATING: [
    { type: 'rating_stars', label: 'Star Rating', icon: 'Star' },
    { type: 'nps', label: 'NPS (0-10)', icon: 'Gauge' },
    { type: 'scale', label: 'Scale', icon: 'Sliders' },
    { type: 'emoji', label: 'Emoji Rating', icon: 'Smile' },
  ],
  ADVANCED: [
    { type: 'matrix', label: 'Matrix', icon: 'Grid3X3' },
    { type: 'date', label: 'Date', icon: 'Calendar' },
    { type: 'file', label: 'File Upload', icon: 'Upload' },
  ],
};

export const ALL_QUESTION_TYPES = Object.values(QUESTION_TYPES).flat();

export const getQuestionTypeInfo = (type) => {
  return ALL_QUESTION_TYPES.find((qt) => qt.type === type) || { type, label: type, icon: 'HelpCircle' };
};
