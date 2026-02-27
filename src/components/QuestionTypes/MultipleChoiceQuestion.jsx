import { Check } from 'lucide-react';

export default function MultipleChoiceQuestion({ question, value, onChange, disabled, error }) {
  const selected = Array.isArray(value) ? value : [];
  const minSel = question.config?.minSelections || 0;
  const maxSel = question.config?.maxSelections || question.options.length;

  const handleToggle = (optValue) => {
    if (disabled) return;
    if (selected.includes(optValue)) {
      onChange(selected.filter((v) => v !== optValue));
    } else if (selected.length < maxSel) {
      onChange([...selected, optValue]);
    }
  };

  return (
    <div>
      {maxSel < question.options.length && (
        <p className="text-xs text-gray-500 mb-2">Select up to {maxSel} options</p>
      )}
      <div className="space-y-2">
        {question.options.map((opt) => {
          const isSelected = selected.includes(opt.value);
          return (
            <label
              key={opt.id}
              className={`flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer ${
                isSelected
                  ? 'border-green-500 bg-green-50'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                isSelected ? 'border-green-500 bg-green-500' : 'border-gray-300'
              }`}>
                {isSelected && <Check className="w-3 h-3 text-white" />}
              </div>
              <span className="text-sm text-gray-700">{opt.label}</span>
            </label>
          );
        })}
      </div>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}
