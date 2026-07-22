import { useMemo, type ReactNode } from 'react';
import { BendSegment, CalculationResult } from '../types';

interface Drawing2DProps {
  segments: BendSegment[];
  thickness: number;
  innerRadius: number;
  result: CalculationResult;
  fullscreen?: boolean;
}

interface Point {
  x: number;
  y: number;
}

export default function Drawing2D({ segments, thickness, innerRadius, result, fullscreen }: Drawing2DProps) {
  const T = thickness;
  const R = innerRadius;

  // Build contour path at given offset from neutral line
  const buildContour = (offset: number): Point[] => {
    let ang = 0;
    let pos: Point = { x: 0, y: 0 };
    const pts: Point[] = [];

    const normA = (ang + 90) * Math.PI / 180;
    pts.push({
      x: pos.x + offset * Math.cos(normA),
      y: pos.y + offset * Math.sin(normA),
    });

    for (const seg of segments) {
      if (seg.type === 'flange') {
        const dx = seg.length * Math.cos((ang * Math.PI) / 180);
        const dy = seg.length * Math.sin((ang * Math.PI) / 180);
        pos = { x: pos.x + dx, y: pos.y + dy };
        const nA = (ang + 90) * Math.PI / 180;
        pts.push({
          x: pos.x + offset * Math.cos(nA),
          y: pos.y + offset * Math.sin(nA),
        });
      } else {
        const dir = seg.direction === 'down' ? 1 : -1;
        const bendDeg = seg.angle;
        const steps = Math.max(12, Math.ceil(bendDeg / 3));
        const perpA = ang + dir * 90;
        const cx = pos.x + (R + T / 2) * Math.cos((perpA * Math.PI) / 180);
        const cy = pos.y + (R + T / 2) * Math.sin((perpA * Math.PI) / 180);

        for (let i = 1; i <= steps; i++) {
          const frac = i / steps;
          const a = ang + dir * bendDeg * frac;
          const endPerpA = a + dir * 90;
          const px = cx - (R + T / 2) * Math.cos((endPerpA * Math.PI) / 180);
          const py = cy - (R + T / 2) * Math.sin((endPerpA * Math.PI) / 180);
          const nA = (a + 90) * Math.PI / 180;
          pts.push({
            x: px + offset * Math.cos(nA),
            y: py + offset * Math.sin(nA),
          });
          if (i === steps) {
            pos = { x: px, y: py };
          }
        }
        ang += dir * bendDeg;
      }
    }
    return pts;
  };

  // Build neutral line path
  const buildNeutralLine = (): string => {
    let ang = 0;
    let pos: Point = { x: 0, y: 0 };
    let d = `M ${pos.x} ${pos.y}`;

    for (const seg of segments) {
      if (seg.type === 'flange') {
        const dx = seg.length * Math.cos((ang * Math.PI) / 180);
        const dy = seg.length * Math.sin((ang * Math.PI) / 180);
        pos = { x: pos.x + dx, y: pos.y + dy };
        d += ` L ${pos.x.toFixed(2)} ${pos.y.toFixed(2)}`;
      } else {
        const dir = seg.direction === 'down' ? 1 : -1;
        const bendDeg = seg.angle;
        const steps = Math.max(12, Math.ceil(bendDeg / 3));
        const perpA = ang + dir * 90;
        const cx = pos.x + (R + T / 2) * Math.cos((perpA * Math.PI) / 180);
        const cy = pos.y + (R + T / 2) * Math.sin((perpA * Math.PI) / 180);

        for (let i = 1; i <= steps; i++) {
          const frac = i / steps;
          const a = ang + dir * bendDeg * frac;
          const endPerpA = a + dir * 90;
          const px = cx - (R + T / 2) * Math.cos((endPerpA * Math.PI) / 180);
          const py = cy - (R + T / 2) * Math.sin((endPerpA * Math.PI) / 180);
          d += ` L ${px.toFixed(2)} ${py.toFixed(2)}`;
          if (i === steps) pos = { x: px, y: py };
        }
        ang += dir * bendDeg;
      }
    }
    return d;
  };

  const { thickPath, neutralPath, dimLines, viewBoxStr, unfoldY, unfoldStartX } = useMemo(() => {
    const outer = buildContour(T / 2);
    const inner = buildContour(-T / 2);
    const neutral = buildNeutralLine();

    // Thick closed path
    let d = `M ${outer[0].x.toFixed(2)} ${outer[0].y.toFixed(2)}`;
    for (let i = 1; i < outer.length; i++) {
      d += ` L ${outer[i].x.toFixed(2)} ${outer[i].y.toFixed(2)}`;
    }
    for (let i = inner.length - 1; i >= 0; i--) {
      d += ` L ${inner[i].x.toFixed(2)} ${inner[i].y.toFixed(2)}`;
    }
    d += ' Z';

    // Dimension lines
    const dims: ReactNode[] = [];
    let ang = 0;
    let pos: Point = { x: 0, y: 0 };
    let fIdx = 0;
    let bIdx = 0;

    for (const seg of segments) {
      if (seg.type === 'flange') {
        fIdx++;
        const startPos = { ...pos };
        const dx = seg.length * Math.cos((ang * Math.PI) / 180);
        const dy = seg.length * Math.sin((ang * Math.PI) / 180);
        pos = { x: pos.x + dx, y: pos.y + dy };
        const endPos = { ...pos };

        const offset = T * 2 + 10;
        const normAngle = (ang - 90) * Math.PI / 180;
        const ox = offset * Math.cos(normAngle);
        const oy = offset * Math.sin(normAngle);
        const midX = (startPos.x + endPos.x) / 2 + ox;
        const midY = (startPos.y + endPos.y) / 2 + oy;
        const fontSize = Math.max(5, Math.min(8, seg.length / 8));

        dims.push(
          <g key={`dim-f-${fIdx}`}>
            <line
              x1={startPos.x + ox} y1={startPos.y + oy}
              x2={endPos.x + ox} y2={endPos.y + oy}
              stroke="#22d3ee" strokeWidth={0.5}
              markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)"
            />
            <line
              x1={startPos.x} y1={startPos.y}
              x2={startPos.x + ox * 1.3} y2={startPos.y + oy * 1.3}
              stroke="#22d3ee" strokeWidth={0.3} strokeDasharray="1,1"
            />
            <line
              x1={endPos.x} y1={endPos.y}
              x2={endPos.x + ox * 1.3} y2={endPos.y + oy * 1.3}
              stroke="#22d3ee" strokeWidth={0.3} strokeDasharray="1,1"
            />
            <text
              x={midX} y={midY - 2} fill="#22d3ee"
              fontSize={fontSize} textAnchor="middle" dominantBaseline="middle"
              transform={`rotate(${ang}, ${midX}, ${midY - 2})`}
            >
              {seg.length}
            </text>
          </g>
        );
      } else {
        bIdx++;
        const dir = seg.direction === 'down' ? 1 : -1;
        const bendDeg = seg.angle;
        const perpA = ang + dir * 90;
        const cx = pos.x + (R + T / 2) * Math.cos((perpA * Math.PI) / 180);
        const cy = pos.y + (R + T / 2) * Math.sin((perpA * Math.PI) / 180);

        const labelR = R + T * 4;
        const midAngle = ang + dir * bendDeg / 2;
        const endPerpMid = midAngle + dir * 90;
        const labelX = cx - labelR * Math.cos((endPerpMid * Math.PI) / 180);
        const labelY = cy - labelR * Math.sin((endPerpMid * Math.PI) / 180);

        dims.push(
          <g key={`dim-b-${bIdx}`}>
            <text
              x={labelX} y={labelY} fill="#f97316"
              fontSize={6} textAnchor="middle" dominantBaseline="middle" fontWeight="bold"
            >
              {bendDeg}° {seg.direction === 'up' ? '↑' : '↓'}
            </text>
          </g>
        );

        // Update position
        const endPerpA = (ang + dir * bendDeg) + dir * 90;
        pos = {
          x: cx - (R + T / 2) * Math.cos((endPerpA * Math.PI) / 180),
          y: cy - (R + T / 2) * Math.sin((endPerpA * Math.PI) / 180),
        };
        ang += dir * bendDeg;
      }
    }

    // Collect all points for viewBox
    const allPts = [...outer, ...inner];
    const allX = allPts.map(p => p.x);
    const allY = allPts.map(p => p.y);
    const pad = Math.max(T * 5, 40);
    const minX = Math.min(...allX) - pad;
    const minY = Math.min(...allY) - pad;
    const maxX = Math.max(...allX) + pad;
    const maxY = Math.max(...allY) + pad;
    const w = maxX - minX || 200;
    const h = maxY - minY || 100;

    return {
      thickPath: d,
      neutralPath: neutral,
      dimLines: dims,
      viewBoxStr: `${minX} ${minY} ${w} ${h + pad}`,
      unfoldY: maxY + pad / 3,
      unfoldStartX: minX + pad / 2,
    };
  }, [segments, thickness, innerRadius]);

  return (
    <div className={`bg-slate-900/80 rounded-xl border border-slate-700/50 h-full flex flex-col ${fullscreen ? 'p-2' : 'p-3'}`}>
      {!fullscreen && (
        <h3 className="text-sm font-semibold text-cyan-400 uppercase tracking-wider mb-2 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7" />
          </svg>
          2D Чертёж (вид сбоку)
        </h3>
      )}
      <div className="flex-1 min-h-0">
        <svg viewBox={viewBoxStr} className="w-full h-full" style={{ maxHeight: '100%' }}>
          <defs>
            <marker id="arrow-start" viewBox="0 0 6 6" refX="0" refY="3" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
              <path d="M 6 0 L 0 3 L 6 6 z" fill="#22d3ee" />
            </marker>
            <marker id="arrow-end" viewBox="0 0 6 6" refX="6" refY="3" markerWidth="4" markerHeight="4" orient="auto">
              <path d="M 0 0 L 6 3 L 0 6 z" fill="#22d3ee" />
            </marker>
          </defs>

          {/* Grid */}
          <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#334155" strokeWidth="0.2" />
          </pattern>
          <rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#grid)" />

          {/* Part (thick) */}
          <path d={thickPath} fill="#475569" stroke="#94a3b8" strokeWidth={0.5} opacity={0.8} />

          {/* Neutral line */}
          <path d={neutralPath} fill="none" stroke="#22d3ee" strokeWidth={0.5} strokeDasharray="2,2" opacity={0.5} />

          {/* Dimensions */}
          {dimLines}

          {/* Unfolded length */}
          <g>
            <line
              x1={unfoldStartX} y1={unfoldY}
              x2={unfoldStartX + result.totalUnfoldedLength} y2={unfoldY}
              stroke="#a855f7" strokeWidth={1}
              markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)"
            />
            <text
              x={unfoldStartX + result.totalUnfoldedLength / 2} y={unfoldY - 5}
              fill="#a855f7" fontSize="6" textAnchor="middle" fontWeight="bold"
            >
              Развёртка L = {result.totalUnfoldedLength.toFixed(2)} мм
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
