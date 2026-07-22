import { Material } from '../data/materials';
import { BendSegment, CalculationResult, SegmentDetail } from '../types';

/**
 * Рассчитывает длину дуги изгиба (Bend Allowance)
 * BA = π × (R + K × T) × A / 180
 * R - внутренний радиус, K - К-фактор, T - толщина, A - угол гиба
 */
export function calcBendAllowance(
  radius: number,
  thickness: number,
  angle: number,
  kFactor: number
): number {
  const absAngle = Math.abs(angle);
  return (Math.PI * (radius + kFactor * thickness) * absAngle) / 180;
}

/**
 * Рассчитывает вычет изгиба (Bend Deduction)
 * BD = 2 × (R + T) × tan(A/2) - BA
 */
export function calcBendDeduction(
  radius: number,
  thickness: number,
  angle: number,
  kFactor: number
): number {
  const absAngle = Math.abs(angle);
  const ba = calcBendAllowance(radius, thickness, absAngle, kFactor);
  const ossb = (radius + thickness) * Math.tan(((absAngle / 2) * Math.PI) / 180);
  return 2 * ossb - ba;
}

/**
 * Рассчитывает OSSB (Outside Setback)
 */
export function calcOSSB(radius: number, thickness: number, angle: number): number {
  const absAngle = Math.abs(angle);
  return (radius + thickness) * Math.tan(((absAngle / 2) * Math.PI) / 180);
}

/**
 * Рассчитывает угол пружинения (springback)
 */
export function calcSpringback(
  radius: number,
  thickness: number,
  angle: number,
  yieldStrength: number,
  elasticModulus: number = 200000 // МПа
): number {
  const absAngle = Math.abs(angle);
  // Упрощённая формула пружинения
  const ratio = radius / thickness;
  const springbackFactor = (3 * ratio * yieldStrength) / (elasticModulus);
  return absAngle * springbackFactor * 0.5; // в градусах
}

/**
 * Рассчитывает минимальное усилие гибки (V-образная матрица)
 * F = (1.33 × σ × S² × L) / V
 * σ - предел прочности, S - толщина, L - длина гиба (берём 1м), V - ширина паза матрицы
 */
export function calcBendForce(
  thickness: number,
  tensileStrength: number,
  vDieOpening?: number
): number {
  const L = 1000; // 1 метр
  const V = vDieOpening || thickness * 8; // Стандартное правило: V = 8×S
  return (1.33 * tensileStrength * thickness * thickness * L) / (V * 1000); // кН
}

/**
 * Рассчитывает рекомендуемую ширину паза матрицы
 */
export function calcRecommendedVDie(thickness: number): number {
  if (thickness <= 0.5) return thickness * 6;
  if (thickness <= 3) return thickness * 8;
  if (thickness <= 8) return thickness * 10;
  return thickness * 12;
}

/**
 * Рассчитывает минимальную длину полки
 */
export function calcMinFlangeLength(thickness: number, radius: number): number {
  return Math.max(radius + 2 * thickness, 3 * thickness);
}

/**
 * Основной расчёт развёртки
 */
export function calculateUnfolding(
  segments: BendSegment[],
  thickness: number,
  material: Material,
  innerRadius?: number
): CalculationResult {
  const radius = innerRadius ?? thickness; // По умолчанию R = S
  const kFactor = material.kFactor;

  const bendAllowances: number[] = [];
  const bendDeductions: number[] = [];
  const springbackAngles: number[] = [];
  const segmentDetails: SegmentDetail[] = [];

  let flangesTotal = 0;
  let bendsTotal = 0;

  for (const seg of segments) {
    if (seg.type === 'flange') {
      flangesTotal += seg.length;
      segmentDetails.push({
        type: 'flange',
        inputLength: seg.length,
        calculatedLength: seg.length,
      });
    } else if (seg.type === 'bend') {
      const ba = calcBendAllowance(radius, thickness, seg.angle, kFactor);
      const bd = calcBendDeduction(radius, thickness, seg.angle, kFactor);
      const sb = calcSpringback(radius, thickness, seg.angle, material.yieldStrength);

      bendAllowances.push(ba);
      bendDeductions.push(bd);
      springbackAngles.push(sb);
      bendsTotal += ba;

      segmentDetails.push({
        type: 'bend',
        inputLength: seg.angle,
        calculatedLength: ba,
        angle: seg.angle,
        direction: seg.direction,
        radius: radius,
        kFactor: kFactor,
      });
    }
  }

  // Общая длина развёртки = сумма полок - сумма вычетов + сумма дуг
  // Или проще: сумма полок + сумма BA - 2 * сумма OSSB (для каждого изгиба)
  const totalUnfoldedLength = flangesTotal - bendDeductions.reduce((a, b) => a + b, 0);

  // Вес на погонный метр ширины
  const crossSectionArea = totalUnfoldedLength * thickness; // мм²
  const weight = (crossSectionArea * material.density) / 1e6; // кг/м

  const minBendForce = calcBendForce(thickness, material.tensileStrength);

  return {
    totalUnfoldedLength: Math.max(0, totalUnfoldedLength),
    flangesTotal,
    bendsTotal,
    bendAllowances,
    bendDeductions,
    weight,
    springbackAngles,
    minBendForce,
    segments: segmentDetails,
  };
}
