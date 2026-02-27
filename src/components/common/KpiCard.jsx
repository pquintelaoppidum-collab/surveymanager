import { TrendingUp, TrendingDown } from 'lucide-react';

export default function KpiCard({ title, value, icon: Icon, trend, trendValue, subtitle }) {
  const isPositive = trend === 'up';

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-500 font-medium">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {(trendValue || subtitle) && (
            <div className="flex items-center gap-1 mt-2">
              {trendValue && (
                <>
                  {isPositive ? (
                    <TrendingUp className="w-3.5 h-3.5 text-green-600" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5 text-red-500" />
                  )}
                  <span className={`text-xs font-medium ${isPositive ? 'text-green-600' : 'text-red-500'}`}>
                    {trendValue}
                  </span>
                </>
              )}
              {subtitle && <span className="text-xs text-gray-400">{subtitle}</span>}
            </div>
          )}
        </div>
        {Icon && (
          <div className="p-2.5 bg-green-50 rounded-lg">
            <Icon className="w-5 h-5 text-green-600" />
          </div>
        )}
      </div>
    </div>
  );
}
