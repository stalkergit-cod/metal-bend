import { materials } from '../data/materials';
import { presets } from '../data/presets';
import { BendSegment } from '../types';
import { calcMinFlangeLength, calcRecommendedVDie } from '../utils/calculations';

interface InputPanelProps {
  thickness: number;
  setThickness: (v: number) => void;
  materialId: string;
  setMaterialId: (v: string) => void;
  innerRadius: number;
  setInnerRadius: (v: number) => void;
  segments: BendSegment[];
  setSegments: (v: BendSegment[]) => void;
  width: number;
  setWidth: (v: number) => void;
}

export default function InputPanel({
  thickness,
  setThickness,
  materialId,
  setMaterialId,
  innerRadius,
  setInnerRadius,
  segments,
  setSegments,
  width,
  setWidth,
}: InputPanelProps) {
  const material = materials.find((m) => m.id === materialId) || materials[0];
  const minRadius = material.minBendRadius * thickness;
  const recommendedVDie = calcRecommendedVDie(thickness);

  const updateSegment = (index: number, updates: Partial<BendSegment>) => {
    const newSegments = [...segments];
    newSegments[index] = { ...newSegments[index], ...updates };
    setSegments(newSegments);
  };

  const addFlange = () => {
    const newSegments = [...segments];
    // Добавляем гиб и полку
    newSegments.push({
      type: 'bend',
      length: 0,
      angle: 90,
      direction: 'down',
    });
    newSegments.push({
      type: 'flange',
      length: 30,
      angle: 0,
      direction: 'down',
    });
    setSegments(newSegments);
  };

  const removeLastBend = () => {
    if (segments.length > 1) {
      // Удаляем последний гиб + полку
      const newSegments = segments.slice(0, -2);
      if (newSegments.length === 0) {
        setSegments([{ type: 'flange', length: 50, angle: 0, direction: 'down' }]);
      } else {
        setSegments(newSegments);
      }
    }
  };

  const flangeCount = segments.filter((s) => s.type === 'flange').length;
  const bendCount = segments.filter((s) => s.type === 'bend').length;

  return (
    <div className="space-y-5">
      {/* Пресеты */}
      <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700/50">
        <h3 className="text-sm font-semibold text-cyan-400 uppercase tracking-wider mb-3 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6z" />
          </svg>
          Шаблоны профилей
        </h3>
        <div className="grid grid-cols-2 gap-1.5">
          {presets.map((p) => (
            <button
              key={p.id}
              onClick={() => setSegments(p.segments.map((s) => ({ ...s })))}
              className="text-left bg-slate-900/50 hover:bg-slate-700/50 rounded-lg px-2.5 py-2 border border-slate-700/30 hover:border-cyan-600/30 transition-all group"
            >
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-cyan-400 group-hover:text-cyan-300 w-6 text-center">{p.icon}</span>
                <div>
                  <div className="text-xs text-white font-medium leading-tight">{p.name}</div>
                  <div className="text-[10px] text-slate-500">{p.description}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Материал */}
      <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700/50">
        <h3 className="text-sm font-semibold text-cyan-400 uppercase tracking-wider mb-3 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
          </svg>
          Материал
        </h3>
        <select
          value={materialId}
          onChange={(e) => setMaterialId(e.target.value)}
          className="w-full bg-slate-900/80 border border-slate-600 rounded-lg px-3 py-2.5 text-white text-sm focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all cursor-pointer"
        >
          {materials.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
        <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-400">
          <span>σ_в: {material.tensileStrength} МПа</span>
          <span>σ_т: {material.yieldStrength} МПа</span>
          <span>K-фактор: {material.kFactor}</span>
          <span>ρ: {material.density} кг/м³</span>
        </div>
      </div>

      {/* Параметры листа */}
      <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700/50">
        <h3 className="text-sm font-semibold text-cyan-400 uppercase tracking-wider mb-3 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6z" />
          </svg>
          Параметры листа
        </h3>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Толщина, мм</label>
            <input
              type="number"
              min={0.1}
              max={20}
              step={0.1}
              value={thickness}
              onChange={(e) => setThickness(Math.max(0.1, parseFloat(e.target.value) || 0.1))}
              className="w-full bg-slate-900/80 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Ширина детали, мм</label>
            <input
              type="number"
              min={1}
              max={3000}
              step={1}
              value={width}
              onChange={(e) => setWidth(Math.max(1, parseFloat(e.target.value) || 1))}
              className="w-full bg-slate-900/80 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="mt-3">
          <label className="block text-xs text-slate-400 mb-1">
            Внутренний радиус гиба, мм
            <span className="text-yellow-400 ml-1">(мин: {minRadius.toFixed(1)})</span>
          </label>
          <input
            type="number"
            min={0.1}
            max={100}
            step={0.1}
            value={innerRadius}
            onChange={(e) => setInnerRadius(Math.max(0.1, parseFloat(e.target.value) || 0.1))}
            className={`w-full bg-slate-900/80 border rounded-lg px-3 py-2 text-white text-sm focus:ring-2 focus:ring-cyan-500 focus:border-transparent ${
              innerRadius < minRadius ? 'border-red-500' : 'border-slate-600'
            }`}
          />
          {innerRadius < minRadius && (
            <p className="text-red-400 text-xs mt-1">
              ⚠ Радиус меньше минимального! Возможно трещинообразование.
            </p>
          )}
        </div>

        <div className="mt-2 text-xs text-slate-500">
          Рекомендуемый паз матрицы (V): {recommendedVDie.toFixed(1)} мм
        </div>
      </div>

      {/* Полки и гибы */}
      <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700/50">
        <h3 className="text-sm font-semibold text-cyan-400 uppercase tracking-wider mb-3 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
          </svg>
          Полки и гибы ({flangeCount} полок, {bendCount} гибов)
        </h3>

        <div className="space-y-2">
          {segments.map((seg, idx) => {
            if (seg.type === 'flange') {
              const flangeIndex = segments.slice(0, idx + 1).filter((s) => s.type === 'flange').length;
              const minFlange = calcMinFlangeLength(thickness, innerRadius);
              const isTooShort = seg.length < minFlange;

              return (
                <div
                  key={idx}
                  className="bg-slate-900/50 rounded-lg p-3 border border-slate-700/30"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-blue-600/30 text-blue-300 text-xs px-2 py-0.5 rounded-full font-medium">
                      Полка {flangeIndex}
                    </span>
                    {isTooShort && (
                      <span className="text-yellow-400 text-xs">
                        ⚠ мин: {minFlange.toFixed(1)} мм
                      </span>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Длина полки, мм</label>
                    <input
                      type="number"
                      min={1}
                      max={2000}
                      step={0.5}
                      value={seg.length}
                      onChange={(e) =>
                        updateSegment(idx, { length: Math.max(1, parseFloat(e.target.value) || 1) })
                      }
                      className={`w-full bg-slate-900/80 border rounded-lg px-3 py-2 text-white text-sm focus:ring-2 focus:ring-cyan-500 focus:border-transparent ${
                        isTooShort ? 'border-yellow-500/50' : 'border-slate-600'
                      }`}
                    />
                  </div>
                </div>
              );
            } else {
              const bendIndex = segments.slice(0, idx + 1).filter((s) => s.type === 'bend').length;
              return (
                <div
                  key={idx}
                  className="bg-slate-900/50 rounded-lg p-3 border border-orange-700/20"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-orange-600/30 text-orange-300 text-xs px-2 py-0.5 rounded-full font-medium">
                      Гиб {bendIndex}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Угол, °</label>
                      <input
                        type="number"
                        min={1}
                        max={180}
                        step={1}
                        value={Math.abs(seg.angle)}
                        onChange={(e) =>
                          updateSegment(idx, {
                            angle: Math.max(1, Math.min(180, parseFloat(e.target.value) || 1)),
                          })
                        }
                        className="w-full bg-slate-900/80 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Направление</label>
                      <div className="flex rounded-lg overflow-hidden border border-slate-600">
                        <button
                          onClick={() => updateSegment(idx, { direction: 'up' })}
                          className={`flex-1 py-2 text-xs font-medium transition-all ${
                            seg.direction === 'up'
                              ? 'bg-green-600 text-white'
                              : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                          }`}
                        >
                          ↑ Вверх
                        </button>
                        <button
                          onClick={() => updateSegment(idx, { direction: 'down' })}
                          className={`flex-1 py-2 text-xs font-medium transition-all ${
                            seg.direction === 'down'
                              ? 'bg-red-600 text-white'
                              : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                          }`}
                        >
                          ↓ Вниз
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            }
          })}
        </div>

        <div className="flex gap-2 mt-3">
          <button
            onClick={addFlange}
            className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium py-2.5 rounded-lg transition-all flex items-center justify-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Добавить гиб
          </button>
          {segments.length > 1 && (
            <button
              onClick={removeLastBend}
              className="bg-red-600/20 hover:bg-red-600/40 text-red-300 text-sm font-medium py-2.5 px-4 rounded-lg transition-all border border-red-600/30"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
