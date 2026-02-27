export default function MatrixQuestion({ question, value, onChange, disabled, error }) {
  const rows = question.config?.rows || [];
  const columns = question.config?.columns || [];
  const current = value || {};

  const handleSelect = (rowId, colValue) => {
    if (disabled) return;
    onChange({ ...current, [rowId]: colValue });
  };

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 min-w-[150px]" />
              {columns.map((col) => (
                <th key={col.id} className="text-center py-3 px-3 text-xs font-medium text-gray-500 min-w-[80px]">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.id} className={i % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                <td className="py-3 px-4 text-sm text-gray-700 font-medium">{row.label}</td>
                {columns.map((col) => (
                  <td key={col.id} className="text-center py-3 px-3">
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => handleSelect(row.id, col.value)}
                      className={`w-6 h-6 rounded-full border-2 transition-all mx-auto flex items-center justify-center ${
                        current[row.id] === col.value
                          ? 'border-green-500 bg-green-500'
                          : 'border-gray-300 hover:border-green-400'
                      } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                      {current[row.id] === col.value && (
                        <div className="w-2 h-2 rounded-full bg-white" />
                      )}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
    </div>
  );
}
