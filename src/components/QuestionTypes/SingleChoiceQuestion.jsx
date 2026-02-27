import { useState } from 'react';

export default function SingleChoiceQuestion({ question, value, onChange, disabled, error }) {
  const [otherText, setOtherText] = useState('');
  const allowOther = question.config?.allowOther;

  const handleSelect = (optValue) => {
    if (disabled) return;
    onChange(optValue);
  };

  return (
    <div className="space-y-2">
      {question.options.map((opt) => (
        <label
          key={opt.id}
          className={`flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer ${
            value === opt.value
              ? 'border-green-500 bg-green-50'
              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
            value === opt.value ? 'border-green-500' : 'border-gray-300'
          }`}>
            {value === opt.value && <div className="w-2.5 h-2.5 rounded-full bg-green-500" />}
          </div>
          <span className="text-sm text-gray-700">{opt.label}</span>
        </label>
      ))}

      {allowOther && (
        <label
          className={`flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer ${
            value === '__other__'
              ? 'border-green-500 bg-green-50'
              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
            value === '__other__' ? 'border-green-500' : 'border-gray-300'
          }`}>
            {value === '__other__' && <div className="w-2.5 h-2.5 rounded-full bg-green-500" />}
          </div>
          <div className="flex-1 flex items-center gap-2">
            <span className="text-sm text-gray-700">Other:</span>
            <input
              type="text"
              value={otherText}
              onChange={(e) => { setOtherText(e.target.value); handleSelect('__other__'); }}
              onFocus={() => handleSelect('__other__')}
              placeholder="Please specify..."
              disabled={disabled}
              className="flex-1 border-b border-gray-300 bg-transparent text-sm px-1 py-0.5 focus:outline-none focus:border-green-500"
            />
          </div>
        </label>
      )}

      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}
