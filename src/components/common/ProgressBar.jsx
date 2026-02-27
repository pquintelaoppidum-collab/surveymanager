export default function ProgressBar({ value, max = 100, size = 'md', showLabel = false, color = 'green' }) {
  const percentage = max > 0 ? Math.min(Math.round((value / max) * 100), 100) : 0;

  const heights = { sm: 'h-1.5', md: 'h-2.5', lg: 'h-4' };
  const colors = {
    green: 'bg-green-500',
    red: 'bg-red-500',
    yellow: 'bg-yellow-500',
    blue: 'bg-blue-500',
  };

  const barColor = percentage >= 75 ? colors.green : percentage >= 50 ? colors.yellow : colors.red;

  return (
    <div className="flex items-center gap-2">
      <div className={`flex-1 bg-gray-200 rounded-full overflow-hidden ${heights[size]}`}>
        <div
          className={`${color === 'auto' ? barColor : colors[color]} ${heights[size]} rounded-full transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && <span className="text-xs text-gray-500 min-w-[3rem] text-right">{percentage}%</span>}
    </div>
  );
}
