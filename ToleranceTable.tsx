interface ToleranceTableProps {
  unfoldedLength: number;
}

// ISO 2768-1 (средний класс точности "m")
const toleranceRanges = [
  { from: 0.5, to: 3, tolerance: 0.1 },
  { from: 3, to: 6, tolerance: 0.1 },
  { from: 6, to: 30, tolerance: 0.2 },
  { from: 30, to: 120, tolerance: 0.3 },
  { from: 120, to: 400, tolerance: 0.5 },
  { from: 400, to: 1000, tolerance: 0.8 },
  { from: 1000, to: 2000, tolerance: 1.2 },
  { from: 2000, to: 4000, tolerance: 2.0 },
];

export default function ToleranceTable({ unfoldedLength }: ToleranceTableProps) {
  const activeTolerance = toleranceRanges.find(
    (r) => unfoldedLength >= r.from && unfoldedLength < r.to
  );

  return (
    <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700/50">
      <h4 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1">
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Допуски ISO 2768-1 (класс "m")
      </h4>
      <div className="overflow-hidden rounded-lg border border-slate-700/30">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-slate-900/80">
              <th className="text-left px-2 py-1.5 text-slate-400 font-medium">Размер, мм</th>
              <th className="text-right px-2 py-1.5 text-slate-400 font-medium">±, мм</th>
            </tr>
          </thead>
          <tbody>
            {toleranceRanges.map((r) => (
              <tr
                key={r.from}
                className={`border-t border-slate-700/20 ${
                  activeTolerance === r ? 'bg-emerald-900/30 text-emerald-300' : 'text-slate-300'
                }`}
              >
                <td className="px-2 py-1">
                  {r.from} — {r.to}
                  {activeTolerance === r && <span className="ml-1">◂</span>}
                </td>
                <td className="text-right px-2 py-1 font-mono">±{r.tolerance}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {activeTolerance && (
        <div className="mt-2 text-xs text-emerald-400">
          Для L={unfoldedLength.toFixed(1)} мм допуск: <strong>±{activeTolerance.tolerance} мм</strong>
        </div>
      )}
    </div>
  );
}
