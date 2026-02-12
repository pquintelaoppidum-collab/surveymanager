export default function ScaleQuestion({ question, value, onChange, disabled, error }) {
  const min = question.config?.min ?? 1;
  const max = question.config?.max ?? 5;
  const lowLabel = question.config?.lowLabel || '';
  const highLabel = question.config?.highLabel || '';

  return (
    <div>
      <div className="flex items-center gap-2 justify-center">
        {Array.from({ length: max - min + 1 }, (_, i) => {
          const score = min + i;
          const isSelected = value === score;
          return (
            <button
              key={score}
              type="button"
              disabled={disabled}
              onClick={() => !disabled && onChange(score)}
              className={`w-12 h-12 rounded-xl text-sm font-semibold transition-all ${
                isSelected
                  ? 'bg-green-600 text-white ring-2 ring-green-300 scale-110'
                  : 'bg-gray-100 text-gray-600 hover:bg-green-100 hover:text-green-700'
              } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              {score}
            </button>
          );
        })}
      </div>
      {(lowLabel || highLabel) && (
        <div className="flex justify-between mt-2 px-1">
          <span className="text-xs text-gray-400">{lowLabel}</span>
          <span className="text-xs text-gray-400">{highLabel}</span>
        </div>
      )}
      {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
    </div>
  );
}
