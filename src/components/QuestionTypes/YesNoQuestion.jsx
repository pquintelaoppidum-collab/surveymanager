import { ThumbsUp, ThumbsDown } from 'lucide-react';

export default function YesNoQuestion({ question, value, onChange, disabled, error }) {
  return (
    <div>
      <div className="flex gap-4">
        <button
          type="button"
          onClick={() => !disabled && onChange(true)}
          className={`flex-1 flex flex-col items-center gap-2 p-6 rounded-xl border-2 transition-all ${
            value === true
              ? 'border-green-500 bg-green-50 shadow-sm'
              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        >
          <ThumbsUp className={`w-8 h-8 transition-colors ${value === true ? 'text-green-600' : 'text-gray-400'}`} />
          <span className={`text-sm font-medium ${value === true ? 'text-green-700' : 'text-gray-600'}`}>Yes</span>
        </button>
        <button
          type="button"
          onClick={() => !disabled && onChange(false)}
          className={`flex-1 flex flex-col items-center gap-2 p-6 rounded-xl border-2 transition-all ${
            value === false
              ? 'border-red-500 bg-red-50 shadow-sm'
              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        >
          <ThumbsDown className={`w-8 h-8 transition-colors ${value === false ? 'text-red-600' : 'text-gray-400'}`} />
          <span className={`text-sm font-medium ${value === false ? 'text-red-700' : 'text-gray-600'}`}>No</span>
        </button>
      </div>
      {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
    </div>
  );
}
