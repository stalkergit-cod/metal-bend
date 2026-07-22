export interface BendSegment {
  type: 'flange' | 'bend';
  length: number; // длина полки в мм
  angle: number; // угол гиба в градусах (положительный = вверх, отрицательный = вниз)
  direction: 'up' | 'down'; // направление гиба
  radius?: number; // внутренний радиус гиба
}

export interface CalculationResult {
  totalUnfoldedLength: number; // Общая длина развёртки
  flangesTotal: number; // Суммарная длина полок
  bendsTotal: number; // Суммарная длина компенсаций изгибов
  bendAllowances: number[]; // Длины дуг для каждого изгиба
  bendDeductions: number[]; // Вычеты для каждого изгиба
  weight: number; // Вес детали (кг/м погонный)
  springbackAngles: number[]; // Углы пружинения
  minBendForce: number; // Минимальное усилие гибки, кН
  segments: SegmentDetail[];
}

export interface SegmentDetail {
  type: 'flange' | 'bend';
  inputLength: number;
  calculatedLength: number;
  angle?: number;
  direction?: 'up' | 'down';
  radius?: number;
  kFactor?: number;
}
