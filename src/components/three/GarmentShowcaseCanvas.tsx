import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Rotate3d } from 'lucide-react';
import type { FabricPattern, GarmentType3D } from '../../types';
import { Garment3D } from './garments/Garment3D';
import { isWebGLAvailable } from '../../lib/utils';
import { GarmentStudioPlate } from '../ui/GarmentStudioPlate';

interface GarmentShowcaseCanvasProps {
  garmentType: GarmentType3D;
  colorHex: string;
  pattern?: FabricPattern;
  modelUrl?: string;
  modelScale?: number;
  modelOffsetY?: number;
  className?: string;
  autoSpin?: boolean;
}

const CameraViewController: React.FC<{ viewAngle: 'front' | 'back' | 'side' | null; resetTick: number }> = ({
  viewAngle,
  resetTick,
}) => {
  const controlsRef = useRef<any>(null);
  const targetPos = useRef<THREE.Vector3 | null>(null);

  React.useEffect(() => {
    if (viewAngle === 'front') targetPos.current = new THREE.Vector3(0, 0.35, 3.35);
    else if (viewAngle === 'back') targetPos.current = new THREE.Vector3(0, 0.35, -3.35);
    else if (viewAngle === 'side') targetPos.current = new THREE.Vector3(3.15, 0.35, 0.8);
  }, [viewAngle, resetTick]);

  useFrame(({ camera }, delta) => {
    if (targetPos.current) {
      camera.position.lerp(targetPos.current, Math.min(1, delta * 5));
      if (camera.position.distanceTo(targetPos.current) < 0.04) {
        targetPos.current = null;
      }
      controlsRef.current?.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableZoom={false}
      enablePan={false}
      minPolarAngle={Math.PI * 0.32}
      maxPolarAngle={Math.PI * 0.62}
      target={[0, -0.35, 0]}
      onStart={() => {
        targetPos.current = null;
      }}
    />
  );
};

export const GarmentShowcaseCanvas: React.FC<GarmentShowcaseCanvasProps> = ({
  garmentType,
  colorHex,
  pattern = 'linen',
  modelUrl,
  modelScale,
  modelOffsetY,
  className = 'h-[460px]',
  autoSpin = false,
}) => {
  const [view, setView] = useState<'front' | 'back' | 'side' | null>('front');
  const [resetTick, setResetTick] = useState(0);
  const canWebGL = useMemo(() => isWebGLAvailable(), []);

  if (!canWebGL) {
    return (
      <GarmentStudioPlate
        garmentType={garmentType}
        colorHex={colorHex}
        pattern={pattern}
        className={className}
        showLabel
      />
    );
  }

  return (
    <div className={`relative overflow-hidden rounded-[2rem] bg-[#F4EEE5] border border-[#2C2621]/10 ${className}`}>
      {/* Soft architectural arch glow behind garment */}
      <div
        className="absolute inset-x-[16%] top-[10%] bottom-0 rounded-t-full pointer-events-none opacity-60"
        style={{
          background: 'linear-gradient(180deg, rgba(255,255,255,0.65) 0%, rgba(255,255,255,0.02) 100%)',
        }}
      />

      <Canvas shadows dpr={[1, 1.75]} camera={{ position: [0, 0.35, 3.35], fov: 36 }}>
        <color attach="background" args={['#F4EEE5']} />
        <ambientLight intensity={0.75} color="#FFFBF4" />
        <directionalLight position={[4, 5, 5]} intensity={1.35} color="#FFF5E6" castShadow />
        <directionalLight position={[-3, 3, -4]} intensity={0.65} color="#E9F0F6" />
        <Environment preset="apartment" />

        {/* Subtle overhead brass rail segment */}
        <mesh position={[0, 0.72, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.016, 0.016, 2.2, 14]} />
          <meshStandardMaterial color="#C8A96E" metalness={0.88} roughness={0.26} />
        </mesh>

        <Garment3D
          type={garmentType}
          color={colorHex}
          pattern={pattern}
          position={[0, 0.52, 0]}
          scale={1.45}
          swayStrength={0.75}
          autoSpin={autoSpin}
          modelUrl={modelUrl}
          modelScale={modelScale}
          modelOffsetY={modelOffsetY}
        />

        <ContactShadows position={[0, -1.35, 0]} opacity={0.28} scale={5} blur={2.4} far={3} />
        <CameraViewController viewAngle={view} resetTick={resetTick} />
      </Canvas>

      {/* Subtle Interactive Controls */}
      <div className="absolute top-4 left-4 flex items-center gap-1.5 glass-cream rounded-full px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-[#5A5047]">
        <Rotate3d className="w-3.5 h-3.5 text-[#B0915D]" /> Drag to Rotate 360°
      </div>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 glass-cream rounded-full p-1">
        {(['front', 'side', 'back'] as const).map((v) => (
          <button
            key={v}
            onClick={() => {
              setView(v);
              setResetTick((n) => n + 1);
            }}
            className={`px-3.5 py-1.5 rounded-full text-[10px] uppercase tracking-[0.16em] transition-colors cursor-pointer ${
              view === v
                ? 'bg-[#2C2621] text-[#FAF6F0]'
                : 'text-[#5A5047] hover:text-[#2C2621]'
            }`}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
};
