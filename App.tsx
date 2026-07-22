import { useState, useMemo, Suspense } from 'react';
import { materials, Material } from './data/materials';
import { BendSegment, CalculationResult } from './types';
import { calculateUnfolding } from './utils/calculations';
import InputPanel from './components/InputPanel';
import Drawing2D from './components/Drawing2D';
import ResultsPanel from './components/ResultsPanel';
import View3D from './components/View3D';

type Tab = 'calc' | '2d' | '3d';

function App() {
  const [thickness, setThickness] = useState(2);
  const [materialId, setMaterialId] = useState('steel_08ps');
  const [innerRadius, setInnerRadius] = useState(2);
  const [width, setWidth] = useState(100);
  const [activeTab, setActiveTab] = useState<Tab>('calc');

  const [segments, setSegments] = useState<BendSegment[]>([
    { type: 'flange', length: 50, angle: 0, direction: 'down' },
    { type: 'bend', length: 0, angle: 90, direction: 'down' },
    { type: 'flange', length: 40, angle: 0, direction: 'down' },
    { type: 'bend', length: 0, angle: 90, direction: 'up' },
    { type: 'flange', length: 60, angle: 0, direction: 'down' },
  ]);

  const material = useMemo(
    () => materials.find((m) => m.id === materialId) || materials[0],
    [materialId]
  );

  const result = useMemo(
    () => calculateUnfolding(segments, thickness, material, innerRadius),
    [segments, thickness, material, innerRadius]
  );

  return (
    <div className="h-[100dvh] flex flex-col bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white overflow-hidden">
      {/* Header */}
      <header className="shrink-0 bg-slate-900/90 backdrop-blur-sm border-b border-slate-700/50 z-50">
        <div className="px-4 py-2.5 flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center shrink-0">
            <svg className="w-4.5 h-4.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 6l4 12h8l4-12" />
            </svg>
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold text-white leading-tight truncate">
              Калькулятор развёртки
            </h1>
            <p className="text-[11px] text-slate-400 leading-tight">Гибка листового металла</p>
          </div>
          {/* Мини-результат в хедере */}
          <div className="ml-auto shrink-0 bg-slate-800/80 rounded-lg px-3 py-1.5 border border-slate-700/50">
            <div className="text-[10px] text-slate-400 leading-tight">Развёртка</div>
            <div className="text-sm font-bold text-cyan-400 leading-tight">
              {result.totalUnfoldedLength.toFixed(1)} мм
            </div>
          </div>
        </div>
      </header>

      {/* Content area */}
      <main className="flex-1 min-h-0 overflow-hidden">
        {/* Tab: Calculator (input + results) */}
        {activeTab === 'calc' && (
          <div className="h-full overflow-y-auto custom-scrollbar">
            <div className="p-3 pb-6 space-y-3">
              <InputPanel
                thickness={thickness}
                setThickness={setThickness}
                materialId={materialId}
                setMaterialId={setMaterialId}
                innerRadius={innerRadius}
                setInnerRadius={setInnerRadius}
                segments={segments}
                setSegments={setSegments}
                width={width}
                setWidth={setWidth}
              />
              <div className="border-t border-slate-700/30 pt-3">
                <ResultsPanel
                  result={result}
                  material={material}
                  thickness={thickness}
                  innerRadius={innerRadius}
                  width={width}
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab: 2D Drawing */}
        {activeTab === '2d' && (
          <div className="h-full p-2 relative">
            <Drawing2D
              segments={segments}
              thickness={thickness}
              innerRadius={innerRadius}
              result={result}
              fullscreen
            />
            <FloatingInfo result={result} material={material} thickness={thickness} />
          </div>
        )}

        {/* Tab: 3D Model */}
        {activeTab === '3d' && (
          <div className="h-full p-2 relative">
            <Suspense
              fallback={
                <div className="h-full bg-slate-900/80 rounded-xl border border-slate-700/50 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-10 h-10 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                    <div className="text-slate-400 text-sm">Загрузка 3D модели...</div>
                  </div>
                </div>
              }
            >
              <View3D
                segments={segments}
                thickness={thickness}
                innerRadius={innerRadius}
                width={width}
                material={material}
                fullscreen
              />
            </Suspense>
            <FloatingInfo result={result} material={material} thickness={thickness} />
          </div>
        )}
      </main>

      {/* Bottom Tab Bar */}
      <nav className="shrink-0 bg-slate-900/95 backdrop-blur-md border-t border-slate-700/50 z-50">
        <div className="flex">
          <TabButton
            active={activeTab === 'calc'}
            onClick={() => setActiveTab('calc')}
            label="Расчёт"
            icon={
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            }
          />
          <TabButton
            active={activeTab === '2d'}
            onClick={() => setActiveTab('2d')}
            label="2D Чертёж"
            icon={
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7" />
              </svg>
            }
          />
          <TabButton
            active={activeTab === '3d'}
            onClick={() => setActiveTab('3d')}
            label="3D Модель"
            icon={
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
              </svg>
            }
          />
        </div>
        {/* Safe area bottom padding for iOS */}
        <div className="h-[env(safe-area-inset-bottom)]" />
      </nav>
    </div>
  );
}

function FloatingInfo({
  result,
  material,
  thickness,
}: {
  result: CalculationResult;
  material: Material;
  thickness: number;
}) {
  const bendCount = result.bendAllowances.length;
  return (
    <div className="absolute bottom-3 left-3 right-3 bg-slate-900/85 backdrop-blur-md rounded-xl border border-slate-700/50 px-3 py-2.5 pointer-events-none">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[10px] text-slate-400 leading-tight">Развёртка</div>
          <div className="text-lg font-bold text-cyan-400 leading-tight">
            {result.totalUnfoldedLength.toFixed(2)} <span className="text-xs text-cyan-500">мм</span>
          </div>
        </div>
        <div className="flex gap-3 text-[10px] text-slate-400 shrink-0">
          <div className="text-center">
            <div className="text-slate-300 text-xs font-semibold">{material.name.split(' ')[0]}</div>
            <div>S={thickness}</div>
          </div>
          <div className="text-center">
            <div className="text-slate-300 text-xs font-semibold">{bendCount}</div>
            <div>{bendCount === 1 ? 'гиб' : bendCount < 5 ? 'гиба' : 'гибов'}</div>
          </div>
          <div className="text-center">
            <div className="text-slate-300 text-xs font-semibold">{result.flangesTotal.toFixed(0)}</div>
            <div>полки, мм</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  label,
  icon,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex flex-col items-center justify-center py-2 pt-2.5 gap-0.5 transition-all active:scale-95 ${
        active
          ? 'text-cyan-400'
          : 'text-slate-500 active:text-slate-300'
      }`}
    >
      <div className={`relative ${active ? 'drop-shadow-[0_0_6px_rgba(34,211,238,0.5)]' : ''}`}>
        {icon}
        {active && (
          <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-cyan-400 rounded-full" />
        )}
      </div>
      <span className={`text-[10px] font-medium leading-tight ${active ? 'text-cyan-400' : ''}`}>
        {label}
      </span>
    </button>
  );
}

export default App;
