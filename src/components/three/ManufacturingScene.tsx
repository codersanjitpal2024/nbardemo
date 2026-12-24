import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import { Garment3D } from './garments/Garment3D';
import { getFabricTextures, getWoodTexture } from './garments/fabricTextures';
import { isWebGLAvailable } from '../../lib/utils';

export const MANUFACTURING_STAGES = [
  {
    id: 1,
    num: '01',
    title: 'Fabric Selection',
    subtitle: 'Sourcing & Colour Palettes',
    description:
      'Every garment begins with carefully selected textiles chosen for softness, drape, and season-appropriate comfort for ages 0–10.',
    tint: '#F3ECE0',
    note: 'Update verified fabric origins & fibre specifications in Admin → Site Settings.',
  },
  {
    id: 2,
    num: '02',
    title: 'Fabric Cutting',
    subtitle: 'Precision Pattern Preparation',
    description:
      'Layered pastel fabrics are laid flat on cutting tables where age-graded patterns are prepared to ensure consistent silhouette and fit.',
    tint: '#EFE4D8',
    note: 'Pattern grading across 0–2, 2–4, 4–6, 6–8, and 8–10 year size ranges.',
  },
  {
    id: 3,
    num: '03',
    title: 'Stitching',
    subtitle: 'Careful Assembly & Seams',
    description:
      'Cut panels come together through structured stitching workflows designed for gentle everyday wear and refined garment structure.',
    tint: '#E4EEF5',
    note: 'Replace with authentic NBAR APPARELS sewing-floor photography anytime.',
  },
  {
    id: 4,
    num: '04',
    title: 'Quality Inspection',
    subtitle: 'Individual Garment Check',
    description:
      'Each finished silhouette is inspected for seam alignment, closures, colour consistency, and overall presentation before finishing.',
    tint: '#E4EFE9',
    note: 'No fabricated certifications — add verified QA standards in Admin Settings.',
  },
  {
    id: 5,
    num: '05',
    title: 'Finishing',
    subtitle: 'Pressing & Careful Folding',
    description:
      'Garments are pressed, shaped, and neatly folded into harmonious stacks ready for retail presentation or bulk packing.',
    tint: '#F2E5DD',
    note: 'Gentle finishing preserves natural fabric hand-feel and pastel vibrancy.',
  },
  {
    id: 6,
    num: '06',
    title: 'Packaging',
    subtitle: 'Ready for Families & Retailers',
    description:
      'Finished children’s clothing is thoughtfully wrapped in protective tissue and presentation boxes prepared for dispatch.',
    tint: '#ECE7F3',
    note: 'Retail single-piece and wholesale carton options configurable on enquiry.',
  },
];

/* Stage 1: Stacked Pastel Fabric Rolls */
const StageFabricRolls: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const wood = useMemo(() => getWoodTexture(), []);
  const rolls = [
    { pos: [-0.85, 0.35, 0], color: '#F3ECE0', pattern: 'waffle' as const },
    { pos: [-0.28, 0.35, 0.08], color: '#F1C6B3', pattern: 'linen' as const },
    { pos: [0.3, 0.35, -0.04], color: '#C2D9CE', pattern: 'linen' as const },
    { pos: [0.88, 0.35, 0.05], color: '#B4CBE0', pattern: 'stripe' as const },
    { pos: [-0.55, 0.78, 0.02], color: '#F2DF9F', pattern: 'solid' as const },
    { pos: [0.05, 0.78, -0.02], color: '#CFC2DF', pattern: 'linen' as const },
    { pos: [0.62, 0.78, 0.04], color: '#FAF5EC', pattern: 'waffle' as const },
  ];

  useFrame(({ clock }) => {
    if (groupRef.current) groupRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.4) * 0.25;
  });

  return (
    <group ref={groupRef} position={[0, -0.25, 0]}>
      {/* Wooden cradle platform */}
      <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 0.1, 1.5]} />
        <meshStandardMaterial map={wood} roughness={0.62} />
      </mesh>
      {rolls.map((r, i) => {
        const tex = getFabricTextures(r.color, r.pattern);
        return (
          <group key={i} position={r.pos as [number, number, number]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.24, 0.24, 1.25, 24]} />
              <meshStandardMaterial map={tex.map} bumpMap={tex.bumpMap} bumpScale={0.012} roughness={0.88} />
            </mesh>
            {/* Cardboard core */}
            <mesh>
              <cylinderGeometry args={[0.075, 0.075, 1.3, 16]} />
              <meshStandardMaterial color="#BFA789" roughness={0.9} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/* Stage 2: Cutting Table with Fabric & Brass Shears */
const StageCuttingTable: React.FC = () => {
  const wood = useMemo(() => getWoodTexture(), []);
  const shearsRef = useRef<THREE.Group>(null);
  const fabric = useMemo(() => getFabricTextures('#B4CBE0', 'stripe'), []);

  useFrame(({ clock }) => {
    if (shearsRef.current) {
      shearsRef.current.position.x = -0.35 + Math.sin(clock.getElapsedTime() * 0.9) * 0.42;
      shearsRef.current.rotation.y = 0.3 + Math.cos(clock.getElapsedTime() * 0.9) * 0.12;
    }
  });

  return (
    <group position={[0, -0.4, 0]}>
      {/* Table top */}
      <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.8, 0.12, 1.6]} />
        <meshStandardMaterial map={wood} roughness={0.58} />
      </mesh>
      {/* Brass table legs */}
      {[[-1.2, -0.6], [1.2, -0.6], [-1.2, 0.6], [1.2, 0.6]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.3, z]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.65, 12]} />
          <meshStandardMaterial color="#C8A96E" metalness={0.82} roughness={0.32} />
        </mesh>
      ))}
      {/* Laid textile sheet */}
      <mesh position={[0, 0.72, 0]} receiveShadow>
        <boxGeometry args={[2.25, 0.02, 1.25]} />
        <meshStandardMaterial map={fabric.map} roughness={0.9} />
      </mesh>
      {/* Kraft pattern template */}
      <mesh position={[0.35, 0.736, -0.05]} rotation={[0, -0.1, 0]}>
        <boxGeometry args={[0.72, 0.008, 0.82]} />
        <meshStandardMaterial color="#DFCBB0" roughness={0.92} />
      </mesh>
      {/* Sculpted brass shears */}
      <group ref={shearsRef} position={[-0.35, 0.76, 0.18]} rotation={[0, 0.3, 0]}>
        <mesh position={[0.18, 0, 0]} rotation={[0, 0.06, 0]}>
          <boxGeometry args={[0.42, 0.015, 0.04]} />
          <meshStandardMaterial color="#D5D0C8" metalness={0.92} roughness={0.2} />
        </mesh>
        <mesh position={[0.18, 0.008, 0.01]} rotation={[0, -0.08, 0]}>
          <boxGeometry args={[0.42, 0.015, 0.04]} />
          <meshStandardMaterial color="#D5D0C8" metalness={0.92} roughness={0.2} />
        </mesh>
        {[-0.08, 0.06].map((z, i) => (
          <mesh key={i} position={[-0.08, 0.008, z]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.055, 0.012, 8, 18]} />
            <meshStandardMaterial color="#C8A96E" metalness={0.85} roughness={0.25} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/* Stage 3: Minimalist Sculpted Sewing Machine */
const StageStitching: React.FC = () => {
  const needleRef = useRef<THREE.Mesh>(null);
  const wheelRef = useRef<THREE.Mesh>(null);
  const fabric = useMemo(() => getFabricTextures('#F1C6B3', 'linen'), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (needleRef.current) needleRef.current.position.y = 0.56 + Math.sin(t * 14) * 0.065;
    if (wheelRef.current) wheelRef.current.rotation.x = t * 5;
  });

  return (
    <group position={[0, -0.35, 0]}>
      {/* Machine flatbed base */}
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.16, 0.92]} />
        <meshStandardMaterial color="#F6F1E9" roughness={0.35} metalness={0.12} />
      </mesh>
      {/* Vertical pillar */}
      <mesh position={[0.68, 0.68, 0]} castShadow>
        <boxGeometry args={[0.42, 1.02, 0.48]} />
        <meshStandardMaterial color="#EFE8DC" roughness={0.35} />
      </mesh>
      {/* Upper arm */}
      <mesh position={[0.02, 1.04, 0]} castShadow>
        <boxGeometry args={[1.6, 0.34, 0.44]} />
        <meshStandardMaterial color="#F6F1E9" roughness={0.35} />
      </mesh>
      {/* Sewing head */}
      <mesh position={[-0.64, 0.84, 0]} castShadow>
        <boxGeometry args={[0.3, 0.46, 0.36]} />
        <meshStandardMaterial color="#E9DFD1" roughness={0.4} />
      </mesh>
      {/* Moving needle */}
      <mesh ref={needleRef} position={[-0.64, 0.56, 0]}>
        <cylinderGeometry args={[0.01, 0.004, 0.36, 8]} />
        <meshStandardMaterial color="#B8B3AC" metalness={0.95} roughness={0.15} />
      </mesh>
      {/* Brass handwheel */}
      <mesh ref={wheelRef} position={[0.96, 0.96, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.24, 0.24, 0.1, 24]} />
        <meshStandardMaterial color="#C8A96E" metalness={0.85} roughness={0.28} />
      </mesh>
      {/* Pastel thread spools on top */}
      {[
        { x: 0.2, c: '#B4CBE0' },
        { x: 0.46, c: '#F1C6B3' },
      ].map((sp, i) => (
        <mesh key={i} position={[sp.x, 1.32, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.24, 16]} />
          <meshStandardMaterial color={sp.c} roughness={0.88} />
        </mesh>
      ))}
      {/* Fabric passing beneath needle */}
      <mesh position={[-0.55, 0.21, 0]} receiveShadow>
        <boxGeometry args={[1.05, 0.025, 0.88]} />
        <meshStandardMaterial map={fabric.map} roughness={0.9} />
      </mesh>
    </group>
  );
};

/* Stage 4: Quality Inspection Frame */
const StageInspection: React.FC = () => {
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ringRef.current) {
      ringRef.current.position.y = Math.sin(clock.getElapsedTime() * 1.1) * 0.65 - 0.15;
    }
  });
  return (
    <group>
      <spotLight position={[0, 2.8, 1.5]} intensity={2.6} angle={0.5} penumbra={0.8} color="#FFFDF5" />
      <Garment3D type="dress" color="#C2D9CE" pattern="linen" position={[0, 0.65, 0]} scale={1.2} autoSpin />
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.78, 0.008, 10, 48]} />
        <meshBasicMaterial color="#B0915D" transparent opacity={0.65} />
      </mesh>
    </group>
  );
};

/* Stage 5: Neatly Folded Finished Stacks */
const StageFinishing: React.FC = () => {
  const wood = useMemo(() => getWoodTexture(), []);
  const stackColors = [
    { c: '#F3ECE0', y: 0.18 },
    { c: '#F1C6B3', y: 0.30 },
    { c: '#F2DF9F', y: 0.42 },
    { c: '#C2D9CE', y: 0.54 },
    { c: '#B4CBE0', y: 0.66 },
    { c: '#CFC2DF', y: 0.78 },
  ];
  return (
    <group position={[0, -0.35, 0]}>
      <mesh position={[0, 0.06, 0]} receiveShadow castShadow>
        <boxGeometry args={[2.5, 0.12, 1.5]} />
        <meshStandardMaterial map={wood} roughness={0.55} />
      </mesh>
      {stackColors.map((s, i) => (
        <mesh key={i} position={[i < 3 ? -0.42 : 0.42, i < 3 ? s.y : s.y - 0.36, 0]} rotation={[0, (i % 2 === 0 ? 1 : -1) * 0.04, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.74, 0.11, 0.88]} />
          <meshStandardMaterial color={s.c} roughness={0.86} />
        </mesh>
      ))}
    </group>
  );
};

/* Stage 6: Luxury Presentation Packaging Box */
const StagePackaging: React.FC = () => {
  const boxRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (boxRef.current) {
      boxRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.55) * 0.32 + 0.35;
    }
  });
  return (
    <group ref={boxRef} position={[0, -0.25, 0]}>
      {/* Main ivory keepsake box */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 0.48, 1.25]} />
        <meshStandardMaterial color="#F5EFE4" roughness={0.78} />
      </mesh>
      {/* Box rim / lid slightly angled open */}
      <mesh position={[0, 0.56, -0.58]} rotation={[-0.78, 0, 0]} castShadow>
        <boxGeometry args={[1.7, 0.08, 1.28]} />
        <meshStandardMaterial color="#EAE0D1" roughness={0.74} />
      </mesh>
      {/* Soft peach tissue peeking out */}
      <mesh position={[0, 0.5, 0]} rotation={[0.04, 0.08, 0]}>
        <boxGeometry args={[1.45, 0.06, 1.05]} />
        <meshStandardMaterial color="#F4CFC0" roughness={0.95} />
      </mesh>
      {/* Satin brass ribbon crossband */}
      <mesh position={[0, 0.26, 0]}>
        <boxGeometry args={[1.68, 0.5, 0.14]} />
        <meshStandardMaterial color="#C8A96E" roughness={0.42} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.26, 0]}>
        <boxGeometry args={[0.14, 0.5, 1.28]} />
        <meshStandardMaterial color="#C8A96E" roughness={0.42} metalness={0.35} />
      </mesh>
    </group>
  );
};

export const ManufacturingScene: React.FC = () => {
  const [activeStage, setActiveStage] = useState(0);
  const canWebGL = useMemo(() => isWebGLAvailable(), []);
  const stage = MANUFACTURING_STAGES[activeStage];

  return (
    <section
      id="manufacturing"
      className="relative py-24 md:py-32 transition-colors duration-700"
      style={{ backgroundColor: stage.tint }}
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#B0915D] mb-3">
              Our Manufacturing Craft
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl font-light text-[#2C2621] leading-[1.06]">
              From raw pastel bolts to thoughtfully packed garments.
            </h2>
          </div>
          <p className="text-xs text-[#6C6258] max-w-xs leading-relaxed">
            Interactive 3D process journey. All factory details and certifications are editable placeholders pending verified NBAR APPARELS disclosures.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Sticky 3D Manufacturing Viewport */}
          <div className="lg:col-span-7">
            <div className="relative h-[380px] sm:h-[460px] rounded-[2.25rem] overflow-hidden bg-[#FAF6F0]/75 border border-[#2C2621]/10 shadow-xl">
              {canWebGL ? (
                <Canvas shadows dpr={[1, 1.5]} camera={{ position: [0, 1.35, 4.1], fov: 38 }}>
                  <ambientLight intensity={0.75} color="#FFFBF4" />
                  <directionalLight position={[4, 6, 4]} intensity={1.35} castShadow color="#FFF4E2" />
                  <Environment preset="apartment" />

                  {activeStage === 0 && <StageFabricRolls />}
                  {activeStage === 1 && <StageCuttingTable />}
                  {activeStage === 2 && <StageStitching />}
                  {activeStage === 3 && <StageInspection />}
                  {activeStage === 4 && <StageFinishing />}
                  {activeStage === 5 && <StagePackaging />}

                  <ContactShadows position={[0, -0.42, 0]} opacity={0.28} scale={6} blur={2.4} far={3} />
                </Canvas>
              ) : (
                <div className="w-full h-full flex items-center justify-center p-10 text-center">
                  <div>
                    <p className="font-editorial text-4xl text-[#B0915D] mb-2">Stage {stage.num}</p>
                    <p className="font-editorial text-3xl text-[#2C2621]">{stage.title}</p>
                  </div>
                </div>
              )}

              <AnimatePresence mode="wait">
                <motion.div
                  key={stage.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="absolute bottom-5 left-5 right-5 glass-cream rounded-2xl px-5 py-3.5 flex items-center justify-between gap-4"
                >
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.22em] text-[#B0915D]">
                      Stage {stage.num} · {stage.subtitle}
                    </span>
                    <p className="font-editorial text-2xl text-[#2C2621]">{stage.title}</p>
                  </div>
                  <span className="text-xs text-[#6C6258] hidden sm:block max-w-[200px] text-right">
                    {stage.note}
                  </span>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Interactive 6-Stage Selector */}
          <div className="lg:col-span-5 space-y-2.5">
            {MANUFACTURING_STAGES.map((item, idx) => {
              const active = idx === activeStage;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveStage(idx)}
                  className={`w-full text-left rounded-2xl px-5 py-4 border transition-all duration-300 cursor-pointer ${
                    active
                      ? 'bg-[#2C2621] text-[#FAF6F0] border-[#2C2621] shadow-lg'
                      : 'bg-[#FAF6F0]/65 text-[#2C2621] border-[#2C2621]/10 hover:bg-[#FAF6F0]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <span
                        className={`font-editorial text-xl ${
                          active ? 'text-[#E6CE9E]' : 'text-[#B0915D]'
                        }`}
                      >
                        {item.num}
                      </span>
                      <div>
                        <p className="text-sm font-medium">{item.title}</p>
                        <p
                          className={`text-[11px] ${
                            active ? 'text-[#FAF6F0]/70' : 'text-[#6C6258]'
                          }`}
                        >
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                  </div>
                  {active && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="text-xs text-[#FAF6F0]/80 leading-relaxed mt-3 pl-9"
                    >
                      {item.description}
                    </motion.p>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
