import { CalculationResult } from '../types';
import { Material } from '../data/materials';
import { calcRecommendedVDie, calcMinFlangeLength } from '../utils/calculations';
import ToleranceTable from './ToleranceTable';

interface ResultsPanelProps {
  result: CalculationResult;
  material: Material;
  thickness: number;
  innerRadius: number;
  width: number;
}

export default function ResultsPanel({ result, material, thickness, innerRadius, width }: ResultsPanelProps) {
  const vDie = calcRecommendedVDie(thickness);
  const minFlange = calcMinFlangeLength(thickness, innerRadius);
  const totalWeight = (result.weight * width) / 1000; // кг для заданной ширины
  const areaM2 = (result.totalUnfoldedLength * width) / 1e6; // м²

  return (
    <div className="space-y-4">
      {/* Главный результат */}
      <div className="bg-gradient-to-br from-cyan-900/40 to-blue-900/40 rounded-xl p-4 border border-cyan-600/30">
        <h3 className="text-sm font-semibold text-cyan-400 uppercase tracking-wider mb-3 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
          Результат расчёта
        </h3>

        <div className="text-center mb-4">
          <div className="text-3xl font-bold text-white">
            {result.totalUnfoldedLength.toFixed(2)}
            <span className="text-lg text-cyan-400 ml-1">мм</span>
          </div>
          <div className="text-sm text-slate-400 mt-1">Длина развёртки</div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="bg-slate-800/50 rounded-lg p-2.5">
            <div className="text-slate-400 text-xs">Сумма полок</div>
            <div className="text-white font-semibold">{result.flangesTotal.toFixed(2)} мм</div>
          </div>
          <div className="bg-slate-800/50 rounded-lg p-2.5">
            <div className="text-slate-400 text-xs">Компенсация гибов</div>
            <div className="text-orange-300 font-semibold">
              −{(result.flangesTotal - result.totalUnfoldedLength).toFixed(2)} мм
            </div>
          </div>
        </div>
      </div>

      {/* Детализация по гибам */}
      {result.bendAllowances.length > 0 && (
        <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700/50">
          <h4 className="text-xs font-semibold text-orange-400 uppercase tracking-wider mb-2">
            Детализация гибов
          </h4>
          <div className="space-y-1.5">
            {result.bendAllowances.map((ba, i) => (
              <div key={i} className="flex items-center justify-between text-xs bg-slate-900/50 rounded-lg px-3 py-2">
                <span className="text-slate-300">Гиб {i + 1}</span>
                <div className="flex gap-3">
                  <span className="text-slate-400">
                    BA: <span className="text-green-400">{ba.toFixed(2)}</span>
                  </span>
                  <span className="text-slate-400">
                    BD: <span className="text-red-400">{result.bendDeductions[i].toFixed(2)}</span>
                  </span>
                  <span className="text-slate-400">
                    Пружинение: <span className="text-yellow-400">{result.springbackAngles[i].toFixed(1)}°</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 text-xs text-slate-500">
            BA — длина дуги изгиба · BD — вычет изгиба
          </div>
        </div>
      )}

      {/* Физические параметры */}
      <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700/50">
        <h4 className="text-xs font-semibold text-green-400 uppercase tracking-wider mb-2">
          Физические параметры
        </h4>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="bg-slate-900/50 rounded-lg p-2.5">
            <div className="text-slate-400 text-xs">Масса детали</div>
            <div className="text-white font-semibold">{totalWeight.toFixed(3)} кг</div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-2.5">
            <div className="text-slate-400 text-xs">Площадь заготовки</div>
            <div className="text-white font-semibold">{(areaM2 * 1e4).toFixed(1)} см²</div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-2.5">
            <div className="text-slate-400 text-xs">Усилие гибки</div>
            <div className="text-white font-semibold">{result.minBendForce.toFixed(1)} кН/м</div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-2.5">
            <div className="text-slate-400 text-xs">Усилие (на ширину)</div>
            <div className="text-white font-semibold">{(result.minBendForce * width / 1000).toFixed(1)} кН</div>
          </div>
        </div>
      </div>

      {/* Рекомендации */}
      <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700/50">
        <h4 className="text-xs font-semibold text-yellow-400 uppercase tracking-wider mb-2 flex items-center gap-1">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Рекомендации
        </h4>
        <div className="space-y-1.5 text-xs text-slate-300">
          <div className="flex items-start gap-2">
            <span className="text-yellow-400 mt-0.5">▸</span>
            <span>
              Паз матрицы (V): <strong className="text-white">{vDie.toFixed(1)} мм</strong>
            </span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-yellow-400 mt-0.5">▸</span>
            <span>
              Мин. полка: <strong className="text-white">{minFlange.toFixed(1)} мм</strong>
            </span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-yellow-400 mt-0.5">▸</span>
            <span>
              Мин. радиус: <strong className="text-white">{(material.minBendRadius * thickness).toFixed(1)} мм</strong>
              <span className="text-slate-500"> ({material.minBendRadius}×S)</span>
            </span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-yellow-400 mt-0.5">▸</span>
            <span>
              К-фактор: <strong className="text-white">{material.kFactor}</strong>
            </span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-yellow-400 mt-0.5">▸</span>
            <span>
              Направление волокон проката перпендикулярно линии гиба
            </span>
          </div>
          {innerRadius < material.minBendRadius * thickness && (
            <div className="flex items-start gap-2 bg-red-900/30 rounded-lg p-2 mt-2 border border-red-600/30">
              <span className="text-red-400 mt-0.5">⚠</span>
              <span className="text-red-300">
                Радиус гиба меньше минимального для данного материала! Высок риск трещин на внешней стороне.
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Формулы */}
      <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700/50">
        <h4 className="text-xs font-semibold text-purple-400 uppercase tracking-wider mb-2">
          Используемые формулы
        </h4>
        <div className="space-y-2 text-xs text-slate-400 font-mono">
          <div>
            <span className="text-purple-300">BA</span> = π × (R + K × S) × α / 180
          </div>
          <div>
            <span className="text-purple-300">BD</span> = 2 × OSSB − BA
          </div>
          <div>
            <span className="text-purple-300">OSSB</span> = (R + S) × tan(α/2)
          </div>
          <div>
            <span className="text-purple-300">L</span> = Σ полок − Σ BD
          </div>
          <div className="text-slate-500 mt-1">
            R — внутр. радиус, K — К-фактор, S — толщина, α — угол
          </div>
         </div>
       </div>

      {/* Таблица допусков */}
      <ToleranceTable unfoldedLength={result.totalUnfoldedLength} />
    </div>
  );
}
