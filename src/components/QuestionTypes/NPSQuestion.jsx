export default function NPSQuestion({ question, value, onChange, disabled, error }) {
  const min = question.config?.min ?? 0;
  const max = question.config?.max ?? 10;
  const lowLabel = question.config?.lowLabel || 'Not at all likely';
  const highLabel = question.config?.highLabel || 'Extremely likely';

  const getColor = (score) => {
    if (score <= 6) return { bg: 'bg-red-500', hover: 'hover:bg-red-600', ring: 'ring-red-300' };
    if (score <= 8) return { bg: 'bg-orange-500', hover: 'hover:bg-orange-600', ring: 'ring-orange-300' };
    return { bg: 'bg-green-500', hover: 'hover:bg-green-600', ring: 'ring-green-300' };
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2 justify-center">
        {Array.from({ length: max - min + 1 }, (_, i) => {
          const score = min + i;
          const isSelected = value === score;
          const colors = getColor(score);
          return (
            <button
              key={score}
              type="button"
              disabled={disabled}
              onClick={() => !disabled && onChange(score)}
              className={`w-11 h-11 rounded-lg text-sm font-semibold transition-all ${
                isSelected
                  ? `${colors.bg} text-white ring-2 ${colors.ring} scale-110`
                  : `bg-gray-100 text-gray-600 ${colors.hover} hover:text-white`
              } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              {score}
            </button>
          );
        })}
      </div>
      <div className="flex justify-between mt-3 px-1">
        <span className="text-xs text-gray-400">{lowLabel}</span>
        <span className="text-xs text-gray-400">{highLabel}</span>
      </div>
      {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
    </div>
  );
}
