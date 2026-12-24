import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, ContactShadows } from '@react-three/drei';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import { ArrowRight } from 'lucide-react';
import { Garment3D } from './garments/Garment3D';
import { BrassClothingRail, ShowroomArchitecture } from './ShowroomArchitecture';
import { isWebGLAvailable } from '../../lib/utils';

const INTRO_SEEN_KEY = 'nbar_intro_seen_v1';

const IntroCameraRig: React.FC<{ progress: number }> = ({ progress }) => {
  const { camera } = useThree();
  const targetLook = useRef(new THREE.Vector3(0, 1.5, -2.5));

  useFrame(() => {
    const z = THREE.MathUtils.lerp(7.6, 4.1, progress);
    const y = THREE.MathUtils.lerp(2.0, 1.65, progress);
    camera.position.lerp(new THREE.Vector3(0, y, z), 0.08);
    camera.lookAt(targetLook.current);
  });

  return null;
};

interface IntroSceneProps {
  onComplete: () => void;
  forceShow?: boolean;
}

export const IntroScene: React.FC<IntroSceneProps> = ({ onComplete, forceShow = false }) => {
  const [visible, setVisible] = useState(() => {
    if (forceShow) return true;
    try {
      return localStorage.getItem(INTRO_SEEN_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [exiting, setExiting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'logo' | 'tagline' | 'spotlight' | 'enter'>('logo');
  const [canWebGL] = useState(() => isWebGLAvailable());
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const finishIntro = () => {
    if (exiting) return;
    setExiting(true);
    try {
      localStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      // ignore
    }
    setTimeout(() => {
      setVisible(false);
      onCompleteRef.current();
    }, 320);
  };

  useEffect(() => {
    if (!visible) {
      onCompleteRef.current();
      return;
    }

    const start = performance.now();
    const duration = 5200;
    const timer = window.setInterval(() => {
      const p = Math.min(1, (performance.now() - start) / duration);
      setProgress(p);
      if (p < 0.25) setPhase('logo');
      else if (p < 0.5) setPhase('tagline');
      else if (p < 0.85) setPhase('spotlight');
      else setPhase('enter');

      if (p >= 1) {
        window.clearInterval(timer);
        finishIntro();
      }
    }, 60);
    return () => window.clearInterval(timer);
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[150] bg-[#FAF6F0] overflow-hidden transition-opacity duration-300 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
          {/* 3D Background Showroom Reveal */}
          {canWebGL && (
            <div className="absolute inset-0">
              <Canvas
                shadows
                dpr={[1, 1.5]}
                camera={{ position: [0, 2.0, 7.6], fov: 40 }}
                gl={{ antialias: true, powerPreference: 'high-performance' }}
              >
                <color attach="background" args={['#F5EFE6']} />
                <fog attach="fog" args={['#F5EFE6', 8, 22]} />
                <ambientLight intensity={0.45 + progress * 0.35} color="#FFF8EF" />
                <spotLight
                  position={[0, 5.6, 3.2]}
                  angle={0.55}
                  penumbra={0.85}
                  intensity={progress * 4.2 + 0.8}
                  color="#FFF2DC"
                  castShadow
                />
                <directionalLight position={[4, 6, 4]} intensity={0.6 + progress * 0.7} color="#FFF6E8" />
                <Environment preset="apartment" />

                <ShowroomArchitecture />
                <BrassClothingRail position={[0, 0, -2.5]} width={5.2} height={2.25} />

                <Garment3D type="romper" color="#F3ECE0" pattern="waffle" position={[-1.85, 2.03, -2.5]} swayOffset={0.2} swayStrength={1.25} scale={1.08} />
                <Garment3D type="dress" color="#F1C6B3" pattern="floral" position={[-0.92, 2.03, -2.5]} swayOffset={1.1} swayStrength={1.35} scale={1.12} />
                <Garment3D type="dress" color="#C2D9CE" pattern="linen" position={[0, 2.03, -2.5]} swayOffset={2.0} swayStrength={1.4} scale={1.16} />
                <Garment3D type="shirt" color="#B2CBE0" pattern="stripe" position={[0.92, 2.03, -2.5]} swayOffset={2.8} swayStrength={1.25} scale={1.1} />
                <Garment3D type="shirt" color="#CFC2DF" pattern="linen" position={[1.85, 2.03, -2.5]} swayOffset={3.5} swayStrength={1.2} scale={1.08} />

                <ContactShadows position={[0, 0.01, -2.5]} opacity={0.28} scale={10} blur={2.4} far={4} />
                <IntroCameraRig progress={progress} />
              </Canvas>
            </div>
          )}

          {/* Soft atmospheric vignette */}
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-1000"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(250,246,240,0.18) 0%, rgba(250,246,240,0.72) 78%, rgba(244,238,229,0.92) 100%)',
              opacity: phase === 'spotlight' || phase === 'enter' ? 0.55 : 0.9,
            }}
          />

          {/* Refined Editorial Brand Reveal */}
          <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-6 pointer-events-none">
            <motion.p
              initial={{ opacity: 0, letterSpacing: '0.5em' }}
              animate={{ opacity: 0.75, letterSpacing: '0.38em' }}
              transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
              className="text-[10px] md:text-xs uppercase text-[#B0915D] mb-4"
            >
              Children’s Fashion Showroom · Ages 0–10
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="font-editorial text-5xl sm:text-7xl md:text-8xl font-light tracking-[0.14em] text-[#2C2621]"
            >
              NBAR <span className="italic font-normal">APPARELS</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{
                opacity: phase !== 'logo' ? 1 : 0,
                y: phase !== 'logo' ? 0 : 12,
              }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 text-xs md:text-sm uppercase tracking-[0.34em] text-[#5A5047]"
            >
              LITTLE STYLES. BIG SMILES.
            </motion.p>

            {/* Thin progress line */}
            <div className="mt-10 w-44 h-[1px] bg-[#2C2621]/15 overflow-hidden rounded-full">
              <div
                className="h-full bg-[#B0915D] transition-all duration-100"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
          </div>

          {/* Skip / Enter buttons */}
          <div className="absolute bottom-8 right-6 md:right-10 z-20 flex items-center gap-3 pointer-events-auto">
            <button
              type="button"
              onClick={finishIntro}
              className="inline-flex items-center gap-2 rounded-full bg-[#FAF6F0]/92 backdrop-blur-md border border-[#2C2621]/20 px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] text-[#2C2621] hover:bg-[#2C2621] hover:text-[#FAF6F0] transition-colors cursor-pointer"
            >
              {phase === 'enter' ? 'Enter Showroom' : 'Skip Intro'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
    </div>
  );
};
