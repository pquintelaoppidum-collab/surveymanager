import { useState } from 'react';
import { Star } from 'lucide-react';

export default function RatingQuestion({ question, value, onChange, disabled, error }) {
  const [hovered, setHovered] = useState(0);
  const max = question.config?.max || 5;
  const labels = question.config?.labels || [];

  return (
    <div>
      <div className="flex items-center gap-1">
        {Array.from({ length: max }, (_, i) => {
          const star = i + 1;
          const isFilled = star <= (hovered || value || 0);
          return (
            <button
              key={star}
              type="button"
              disabled={disabled}
              onMouseEnter={() => !disabled && setHovered(star)}
              onMouseLeave={() => setHovered(0)}
              onClick={() => !disabled && onChange(star)}
              className={`p-1 transition-transform ${disabled ? 'cursor-not-allowed' : 'cursor-pointer hover:scale-110'}`}
            >
              <Star
                className={`w-8 h-8 transition-colors ${
                  isFilled ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                }`}
              />
            </button>
          );
        })}
        {value && (
          <span className="ml-3 text-sm font-medium text-gray-600">
            {value}/{max}
          </span>
        )}
      </div>
      {labels.length > 0 && (
        <div className="flex justify-between mt-1 px-1">
          {labels.map((label, i) => (
            <span key={i} className="text-xs text-gray-400">{label}</span>
          ))}
        </div>
      )}
      {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
    </div>
  );
}
