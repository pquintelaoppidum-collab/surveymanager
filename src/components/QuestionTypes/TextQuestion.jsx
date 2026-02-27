import { useState } from 'react';

export default function TextQuestion({ question, value, onChange, disabled, error }) {
  const [charCount, setCharCount] = useState(value ? String(value).length : 0);
  const maxLen = question.config?.maxLength || 500;
  const placeholder = question.config?.placeholder || 'Type your answer...';
  const isLong = question.type === 'text_long';
  const inputType = question.type === 'email' ? 'email' : question.type === 'phone' ? 'tel' : question.type === 'number' ? 'number' : 'text';

  const handleChange = (e) => {
    const val = e.target.value;
    setCharCount(val.length);
    onChange(val);
  };

  const baseClasses = `w-full border rounded-lg px-4 py-3 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent ${
    error ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white'
  } ${disabled ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : ''}`;

  if (isLong) {
    return (
      <div>
        <textarea
          value={value || ''}
          onChange={handleChange}
          placeholder={placeholder}
          disabled={disabled}
          rows={4}
          maxLength={maxLen}
          className={`${baseClasses} resize-y min-h-[100px]`}
        />
        <div className="flex justify-end mt-1">
          <span className={`text-xs ${charCount > maxLen * 0.9 ? 'text-orange-500' : 'text-gray-400'}`}>
            {charCount}/{maxLen}
          </span>
        </div>
        {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
      </div>
    );
  }

  return (
    <div>
      <input
        type={inputType}
        value={value || ''}
        onChange={handleChange}
        placeholder={placeholder}
        disabled={disabled}
        className={baseClasses}
      />
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}
