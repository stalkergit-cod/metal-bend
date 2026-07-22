import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { BendSegment } from '../types';
import { Material } from '../data/materials';

interface View3DProps {
  segments: BendSegment[];
  thickness: number;
  innerRadius: number;
  width: number;
  material: Material;
  fullscreen?: boolean;
}

interface SheetMeshProps {
  segments: BendSegment[];
  thickness: number;
  innerRadius: number;
  width: number;
  materialColor: string;
}

function SheetMesh({ segments, thickness, innerRadius, width, materialColor }: SheetMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const T = thickness;
  const R = innerRadius;
  const W = width;

  // Scale everything to reasonable 3D size
  const scale = 0.01; // mm to "units"

  const geometry = useMemo(() => {
    // Build 2D cross-section profile (outer and inner contours)
    const buildContour = (offset: number): THREE.Vector2[] => {
      let ang = 0;
      let pos = { x: 0, y: 0 };
      const pts: THREE.Vector2[] = [];

      const normA = (ang + 90) * Math.PI / 180;
      pts.push(new THREE.Vector2(
        (pos.x + offset * Math.cos(normA)) * scale,
        (pos.y + offset * Math.sin(normA)) * scale
      ));

      for (const seg of segments) {
        if (seg.type === 'flange') {
          const dx = seg.length * Math.cos((ang * Math.PI) / 180);
          const dy = seg.length * Math.sin((ang * Math.PI) / 180);
          pos = { x: pos.x + dx, y: pos.y + dy };
          const nA = (ang + 90) * Math.PI / 180;
          pts.push(new THREE.Vector2(
            (pos.x + offset * Math.cos(nA)) * scale,
            (pos.y + offset * Math.sin(nA)) * scale
          ));
        } else {
          const dir = seg.direction === 'down' ? 1 : -1;
          const bendDeg = seg.angle;
          const steps = Math.max(8, Math.ceil(bendDeg / 5));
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
            pts.push(new THREE.Vector2(
              (px + offset * Math.cos(nA)) * scale,
              (py + offset * Math.sin(nA)) * scale
            ));
            if (i === steps) pos = { x: px, y: py };
          }
          ang += dir * bendDeg;
        }
      }
      return pts;
    };

    const outer = buildContour(T / 2);
    const inner = buildContour(-T / 2);

    // Create shape from outer + inner contours
    const shape = new THREE.Shape();
    shape.moveTo(outer[0].x, outer[0].y);
    for (let i = 1; i < outer.length; i++) {
      shape.lineTo(outer[i].x, outer[i].y);
    }
    // Connect to inner in reverse
    for (let i = inner.length - 1; i >= 0; i--) {
      shape.lineTo(inner[i].x, inner[i].y);
    }
    shape.closePath();

    // Extrude along Z axis (width of part)
    const extrudeSettings: THREE.ExtrudeGeometryOptions = {
      steps: 1,
      depth: W * scale,
      bevelEnabled: false,
    };

    const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geo.computeVertexNormals();

    // Center the geometry
    geo.computeBoundingBox();
    const box = geo.boundingBox!;
    const center = new THREE.Vector3();
    box.getCenter(center);
    geo.translate(-center.x, -center.y, -center.z);

    return geo;
  }, [segments, thickness, innerRadius, width]);

  // Gentle auto-rotation
  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.15;
    }
  });

  return (
    <mesh ref={meshRef} geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial
        color={materialColor}
        metalness={0.7}
        roughness={0.3}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export default function View3D({ segments, thickness, innerRadius, width, material, fullscreen }: View3DProps) {
  // Calculate camera distance based on part size
  const totalLength = segments
    .filter(s => s.type === 'flange')
    .reduce((sum, s) => sum + s.length, 0);
  const maxDim = Math.max(totalLength, width, 100) * 0.01;
  const camDist = maxDim * 2.5;

  return (
    <div className={`bg-slate-900/80 rounded-xl border border-slate-700/50 h-full flex flex-col ${fullscreen ? 'p-1' : 'p-3'}`}>
      {!fullscreen && (
        <h3 className="text-sm font-semibold text-cyan-400 uppercase tracking-wider mb-2 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
          </svg>
          3D Модель
          <span className="text-xs text-slate-500 font-normal ml-auto">🖱 вращение мышью</span>
        </h3>
      )}
      {fullscreen && (
        <div className="absolute top-4 left-4 z-10 bg-slate-900/70 backdrop-blur-sm rounded-lg px-3 py-1.5 text-xs text-slate-400 pointer-events-none">
          👆 жесты для вращения и масштабирования
        </div>
      )}
      <div className="flex-1 min-h-0 rounded-lg overflow-hidden relative">
        <Canvas shadows>
          <PerspectiveCamera makeDefault position={[camDist, camDist * 0.8, camDist]} fov={45} />
          <OrbitControls enablePan enableZoom enableRotate dampingFactor={0.1} />

          {/* Lighting */}
          <ambientLight intensity={0.4} />
          <directionalLight
            position={[5, 8, 5]}
            intensity={1.2}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          <directionalLight position={[-3, 4, -3]} intensity={0.4} />
          <pointLight position={[0, -5, 0]} intensity={0.2} />

          {/* Grid helper */}
          <gridHelper args={[maxDim * 4, 20, '#334155', '#1e293b']} position={[0, -maxDim * 0.8, 0]} />

          {/* Part */}
          <SheetMesh
            segments={segments}
            thickness={thickness}
            innerRadius={innerRadius}
            width={width}
            materialColor={material.color}
          />
        </Canvas>
      </div>
    </div>
  );
}
