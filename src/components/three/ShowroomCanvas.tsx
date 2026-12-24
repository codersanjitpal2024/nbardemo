import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { ArrowRight, RotateCcw, Sparkles, X, Eye } from 'lucide-react';
import type { Product } from '../../types';
import { Garment3D } from './garments/Garment3D';
import { BrassClothingRail, ShowroomArchitecture } from './ShowroomArchitecture';
import { formatINR, getEffectivePrice, isLowPowerDevice, isWebGLAvailable } from '../../lib/utils';
import { WebGLFallback } from '../ui/WebGLFallback';

gsap.registerPlugin(ScrollTrigger);

interface ShowroomStop {
  title: string;
  subtitle: string;
  range: [number, number];
  camPos: [number, number, number];
  lookAt: [number, number, number];
  focusIndex: number | null;
}

const SHOWROOM_STOPS: ShowroomStop[] = [
  {
    title: 'Welcome to the Showroom',
    subtitle: 'Scroll to glide softly through curated pastel children’s collections.',
    range: [0, 0.16],
    camPos: [0, 2.0, 6.2],
    lookAt: [0, 1.45, -2.5],
    focusIndex: null,
  },
  {
    title: 'Baby & Early Comfort',
    subtitle: 'Ages 0–2 · Soft waffle rompers & gentle everyday silhouettes.',
    range: [0.16, 0.36],
    camPos: [-2.45, 1.55, 1.55],
    lookAt: [-2.15, 1.38, -2.0],
    focusIndex: 0,
  },
  {
    title: 'Smocked Dresses & Drape',
    subtitle: 'Ages 2–8 · Flowing pleated weaves moving effortlessly in the breeze.',
    range: [0.36, 0.56],
    camPos: [0.1, 1.52, 1.35],
    lookAt: [0, 1.32, -2.0],
    focusIndex: 1,
  },
  {
    title: 'Tailored Poplin & Shirts',
    subtitle: 'Ages 4–10 · Crisp pastel stripes & breathable collared layering.',
    range: [0.56, 0.76],
    camPos: [2.45, 1.55, 1.55],
    lookAt: [2.15, 1.38, -2.0],
    focusIndex: 2,
  },
  {
    title: 'Explore the Full Collection',
    subtitle: 'Click any hanging garment to inspect details, colours & sizes.',
    range: [0.76, 1.0],
    camPos: [0, 2.65, -0.35],
    lookAt: [0, 1.3, -6.2],
    focusIndex: null,
  },
];

// Fixed curated showroom slots (paired dynamically with real DB products!)
const RAIL_SLOTS: Array<{
  pos: [number, number, number];
  fallbackType: Product['garmentType3D'];
  fallbackColor: string;
  fallbackPattern: Product['fabricPattern'];
  fallbackName: string;
  fallbackPrice: number;
  rotY?: number;
}> = [
  // Front Main Brass Rail (Hero focus pieces)
  { pos: [-2.15, 2.02, -2.0], fallbackType: 'romper', fallbackColor: '#F3ECE0', fallbackPattern: 'waffle', fallbackName: 'Cloud Waffle Baby Romper', fallbackPrice: 1099 },
  { pos: [0.0, 2.02, -2.0], fallbackType: 'dress', fallbackColor: '#C2D9CE', fallbackPattern: 'linen', fallbackName: 'Meadow Smocked Linen Dress', fallbackPrice: 1599 },
  { pos: [2.15, 2.02, -2.0], fallbackType: 'shirt', fallbackColor: '#AEC8DD', fallbackPattern: 'stripe', fallbackName: 'Atelier Striped Poplin Shirt', fallbackPrice: 1499 },

  // Back Left Pastel Rail
  { pos: [-4.15, 2.02, -5.8], fallbackType: 'tee', fallbackColor: '#F2DF9F', fallbackPattern: 'solid', fallbackName: 'Buttercup Ribbed Tee', fallbackPrice: 649, rotY: 0.22 },
  { pos: [-3.05, 2.02, -5.8], fallbackType: 'dress', fallbackColor: '#F1C6B3', fallbackPattern: 'floral', fallbackName: 'Apricot Pinafore Dress', fallbackPrice: 1699, rotY: 0.14 },
  { pos: [-1.95, 2.02, -5.8], fallbackType: 'trousers', fallbackColor: '#D9C8B2', fallbackPattern: 'linen', fallbackName: 'Sandstone Pleated Trousers', fallbackPrice: 1399, rotY: 0.08 },

  // Back Right Junior Rail
  { pos: [1.95, 2.02, -5.8], fallbackType: 'shirt', fallbackColor: '#CEC2DF', fallbackPattern: 'linen', fallbackName: 'Lavender Breeze Overshirt', fallbackPrice: 1799, rotY: -0.08 },
  { pos: [3.05, 2.02, -5.8], fallbackType: 'shorts', fallbackColor: '#B4CBDE', fallbackPattern: 'linen', fallbackName: 'Harbor Linen Shorts', fallbackPrice: 1099, rotY: -0.14 },
  { pos: [4.15, 2.02, -5.8], fallbackType: 'dress', fallbackColor: '#D0C3E0', fallbackPattern: 'linen', fallbackName: 'Wisteria Twirl Dress', fallbackPrice: 1899, rotY: -0.22 },
];

const ScrollCameraRig: React.FC<{
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  manualFocusPos: [number, number, number] | null;
}> = ({ scrollProgressRef, mouseRef, manualFocusPos }) => {
  const { camera } = useThree();
  const desiredPos = useMemo(() => new THREE.Vector3(), []);
  const desiredLook = useMemo(() => new THREE.Vector3(), []);
  const currentLook = useMemo(() => new THREE.Vector3(0, 1.45, -2.5), []);

  useFrame((_state, delta) => {
    if (manualFocusPos) {
      desiredPos.set(manualFocusPos[0] * 0.9, 1.52, manualFocusPos[2] + 2.35);
      desiredLook.set(manualFocusPos[0], 1.38, manualFocusPos[2] + 0.35);
    } else {
      const p = scrollProgressRef.current;
      // Find active keyframe pair and smoothly interpolate along camera track
      let a = SHOWROOM_STOPS[0];
      let b = SHOWROOM_STOPS[1];
      let t = 0;

      for (let i = 0; i < SHOWROOM_STOPS.length - 1; i++) {
        const cur = SHOWROOM_STOPS[i];
        const next = SHOWROOM_STOPS[i + 1];
        const midA = (cur.range[0] + cur.range[1]) * 0.5;
        const midB = (next.range[0] + next.range[1]) * 0.5;
        if (p <= midA && i === 0) {
          a = cur;
          b = cur;
          t = 0;
          break;
        }
        if (p >= midA && p <= midB) {
          a = cur;
          b = next;
          t = THREE.MathUtils.smoothstep((p - midA) / (midB - midA), 0, 1);
          break;
        }
        if (i === SHOWROOM_STOPS.length - 2) {
          a = next;
          b = next;
          t = 1;
        }
      }

      const px = THREE.MathUtils.lerp(a.camPos[0], b.camPos[0], t) + mouseRef.current.x * 0.38;
      const py = THREE.MathUtils.lerp(a.camPos[1], b.camPos[1], t) + mouseRef.current.y * 0.14;
      const pz = THREE.MathUtils.lerp(a.camPos[2], b.camPos[2], t);
      desiredPos.set(px, py, pz);

      desiredLook.set(
        THREE.MathUtils.lerp(a.lookAt[0], b.lookAt[0], t),
        THREE.MathUtils.lerp(a.lookAt[1], b.lookAt[1], t),
        THREE.MathUtils.lerp(a.lookAt[2], b.lookAt[2], t)
      );
    }

    const lerpAmt = Math.min(1, delta * 3.8);
    camera.position.lerp(desiredPos, lerpAmt);
    currentLook.lerp(desiredLook, lerpAmt);
    camera.lookAt(currentLook);
  });

  return null;
};

interface ShowroomCanvasProps {
  products: Product[];
  onReplayIntro?: () => void;
}

export const ShowroomCanvas: React.FC<ShowroomCanvasProps> = ({ products, onReplayIntro }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0 });
  const [activeStopIdx, setActiveStopIdx] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);
  const [selectedColorHex, setSelectedColorHex] = useState<string | null>(null);
  const [webglReady] = useState(() => isWebGLAvailable());
  const lowPower = useMemo(() => isLowPowerDevice(), []);

  // Pair DB products to rail slots gracefully
  const slotItems = useMemo(() => {
    const showroomPool = products.filter((p) => p.showroomFeatured).length >= 3
      ? [...products.filter((p) => p.showroomFeatured)].sort((a, b) => (a.showroomOrder || 0) - (b.showroomOrder || 0))
      : products;

    return RAIL_SLOTS.map((slot, idx) => ({
      ...slot,
      product: showroomPool[idx] || null,
    }));
  }, [products]);

  useEffect(() => {
    if (!webglReady || !containerRef.current) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.9,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
          const idx = SHOWROOM_STOPS.findIndex(
            (s) => self.progress >= s.range[0] && self.progress <= s.range[1]
          );
          if (idx !== -1) setActiveStopIdx(idx);
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, [webglReady]);

  if (!webglReady) {
    return <WebGLFallback />;
  }

  const activeStop = SHOWROOM_STOPS[activeStopIdx] || SHOWROOM_STOPS[0];
  const inspectedSlot = selectedSlot !== null ? slotItems[selectedSlot] : null;
  const inspectedProduct = inspectedSlot?.product || null;

  const handleSelectSlot = (idx: number) => {
    setSelectedSlot(idx);
    const p = slotItems[idx]?.product;
    setSelectedColorHex(p?.colors?.[0]?.hex || null);
  };

  return (
    <section
      id="showroom"
      ref={containerRef}
      className="relative h-[360vh] md:h-[420vh] bg-[#F5EFE6]"
      onMouseMove={(e) => {
        mouseRef.current = {
          x: (e.clientX / window.innerWidth - 0.5) * 2,
          y: (e.clientY / window.innerHeight - 0.5) * -1,
        };
      }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Live Interactive 3D Fashion Showroom */}
        <Canvas
          shadows={!lowPower}
          dpr={lowPower ? [1, 1.25] : [1, 1.75]}
          camera={{ position: [0, 2.0, 6.2], fov: 40 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          onPointerMissed={() => setSelectedSlot(null)}
        >
          <color attach="background" args={['#F5EFE6']} />
          <fog attach="fog" args={['#F5EFE6', 9, 24]} />

          {/* Soft Cinematic Daylight Lighting */}
          <ambientLight intensity={0.62} color="#FFF9F0" />
          <hemisphereLight args={['#FFFDF8', '#E4D8C7', 0.65]} />
          <directionalLight
            position={[5.5, 7.5, 5.5]}
            intensity={1.3}
            color="#FFF4E2"
            castShadow={!lowPower}
            shadow-mapSize={[1024, 1024]}
            shadow-camera-left={-8}
            shadow-camera-right={8}
            shadow-camera-top={8}
            shadow-camera-bottom={-8}
          />
          <spotLight
            position={[0, 5.2, 1.6]}
            angle={0.65}
            penumbra={0.85}
            intensity={1.6}
            color="#FFF2DC"
          />
          <Environment preset="apartment" />

          {/* Showroom Architecture & Brass Rails */}
          <ShowroomArchitecture />
          <BrassClothingRail position={[0, 0, -2.0]} width={6.2} height={2.24} />
          <BrassClothingRail position={[-3.05, 0, -5.8]} width={3.6} height={2.24} rotationY={0.14} />
          <BrassClothingRail position={[3.05, 0, -5.8]} width={3.6} height={2.24} rotationY={-0.14} />

          {/* Hanging Animated Children's Garments */}
          {slotItems.map((item, idx) => {
            const isSelected = selectedSlot === idx;
            const isScrollFocus = selectedSlot === null && activeStop.focusIndex === idx;
            const displayColor =
              isSelected && selectedColorHex
                ? selectedColorHex
                : item.product?.colors?.[0]?.hex || item.fallbackColor;
            return (
              <Garment3D
                key={idx}
                type={item.product?.garmentType3D || item.fallbackType}
                color={displayColor}
                pattern={item.product?.fabricPattern || item.fallbackPattern}
                position={item.pos}
                rotation={[0, item.rotY || 0, 0]}
                scale={idx < 3 ? 1.12 : 1.02}
                swayOffset={idx * 0.95}
                swayStrength={isSelected ? 0.55 : 1.15}
                isFocused={isSelected || isScrollFocus}
                isHovered={hoveredSlot === idx}
                onHoverChange={(h) => setHoveredSlot(h ? idx : null)}
                onClick={() => handleSelectSlot(idx)}
                modelUrl={item.product?.modelUrl || undefined}
                modelScale={item.product?.modelScale}
                modelOffsetY={item.product?.modelOffsetY}
              />
            );
          })}

          <ContactShadows position={[0, 0.01, -3.5]} opacity={0.28} scale={16} blur={2.4} far={5} />
          <ScrollCameraRig
            scrollProgressRef={scrollProgressRef}
            mouseRef={mouseRef}
            manualFocusPos={inspectedSlot ? inspectedSlot.pos : null}
          />
        </Canvas>

        {/* Minimal Editorial HUD Overlay */}
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between pt-24 pb-8 px-6 md:px-12 overflow-hidden">
          {/* Top-left subtle scene narrative */}
          <div className="flex items-start justify-between gap-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStop.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-md glass-cream rounded-3xl px-5 py-4 shadow-sm"
              >
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#B0915D] flex items-center gap-1.5 mb-1.5">
                  <Sparkles className="w-3 h-3" /> Interactive 3D Showroom
                </p>
                <h2 className="font-editorial text-2xl md:text-4xl font-light text-[#2C2621] leading-tight">
                  {activeStop.title}
                </h2>
                <p className="text-xs md:text-sm text-[#5A5047] mt-1.5 leading-relaxed">
                  {activeStop.subtitle}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Quick actions */}
            <div className="pointer-events-auto hidden sm:flex items-center gap-2">
              {onReplayIntro && (
                <button
                  onClick={onReplayIntro}
                  className="glass-cream rounded-full px-4 py-2 text-[10px] uppercase tracking-[0.16em] text-[#2C2621] hover:bg-[#2C2621] hover:text-[#FAF6F0] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Replay Intro
                </button>
              )}
              <Link
                to="/shop"
                className="rounded-full bg-[#2C2621] text-[#FAF6F0] px-5 py-2 text-[10px] uppercase tracking-[0.16em] hover:bg-[#3F362F] transition-colors inline-flex items-center gap-1.5"
              >
                Shop All <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Bottom Bar: Scroll Dots + Selected Garment Inspection Card */}
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
            {/* Scroll progress track */}
            <div className="pointer-events-auto glass-cream rounded-full px-4 py-2.5 flex items-center gap-2.5">
              {SHOWROOM_STOPS.map((s, i) => (
                <button
                  key={s.title}
                  onClick={() => {
                    if (!containerRef.current) return;
                    const rect = containerRef.current.getBoundingClientRect();
                    const top = window.scrollY + rect.top;
                    const total = containerRef.current.offsetHeight - window.innerHeight;
                    const target = top + total * ((s.range[0] + s.range[1]) * 0.5);
                    setSelectedSlot(null);
                    window.scrollTo({ top: target, behavior: 'smooth' });
                  }}
                  title={s.title}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    activeStopIdx === i ? 'w-7 bg-[#2C2621]' : 'w-1.5 bg-[#2C2621]/25 hover:bg-[#B0915D]'
                  }`}
                />
              ))}
              <span className="ml-2 text-[10px] uppercase tracking-[0.2em] text-[#6C6258] hidden sm:inline">
                Click any garment to inspect
              </span>
            </div>

            {/* Interactive Hover Hint Pill */}
            {hoveredSlot !== null && selectedSlot === null && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-cream rounded-full px-4 py-2 text-xs text-[#2C2621] flex items-center gap-2"
              >
                <Eye className="w-3.5 h-3.5 text-[#B0915D]" />
                <span>
                  {slotItems[hoveredSlot].product?.name || slotItems[hoveredSlot].fallbackName}
                </span>
                <span className="font-semibold">
                  {formatINR(
                    slotItems[hoveredSlot].product
                      ? getEffectivePrice(slotItems[hoveredSlot].product!)
                      : slotItems[hoveredSlot].fallbackPrice
                  )}
                </span>
              </motion.div>
            )}
          </div>
        </div>

        {/* Focused Garment Inspection Card */}
        <AnimatePresence>
          {inspectedSlot && (
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="absolute right-5 md:right-10 bottom-6 md:bottom-auto md:top-1/2 md:-translate-y-1/2 z-30 w-[calc(100%-2.5rem)] max-w-xs glass-cream rounded-3xl p-5 shadow-2xl border border-[#2C2621]/12"
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#B0915D]">
                    {inspectedProduct?.category || 'Featured Garment'}
                  </p>
                  <h3 className="font-editorial text-2xl text-[#2C2621] leading-snug mt-0.5">
                    {inspectedProduct?.name || inspectedSlot.fallbackName}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedSlot(null)}
                  className="p-1.5 rounded-full hover:bg-[#2C2621]/8 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-baseline gap-2.5 mb-3">
                <span className="text-lg font-semibold text-[#2C2621]">
                  {formatINR(inspectedProduct ? getEffectivePrice(inspectedProduct) : inspectedSlot.fallbackPrice)}
                </span>
                {inspectedProduct?.discountPrice && inspectedProduct.discountPrice < inspectedProduct.price && (
                  <span className="text-xs text-[#8C8073] line-through">
                    {formatINR(inspectedProduct.price)}
                  </span>
                )}
              </div>

              <p className="text-xs text-[#5A5047] leading-relaxed mb-4">
                {inspectedProduct?.shortDescription ||
                  'Interactive 3D showroom preview. Replace with real Blender GLB assets anytime in Admin.'}
              </p>

              {/* Live 3D Colour Swatches */}
              {inspectedProduct?.colors && inspectedProduct.colors.length > 0 && (
                <div className="mb-4">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#6C6258] mb-2">
                    Try Colours Live in 3D
                  </p>
                  <div className="flex items-center gap-2">
                    {inspectedProduct.colors.map((c) => (
                      <button
                        key={c.name}
                        title={c.name}
                        onClick={() => setSelectedColorHex(c.hex)}
                        className={`w-6 h-6 rounded-full border transition-transform cursor-pointer ${
                          selectedColorHex === c.hex
                            ? 'ring-2 ring-[#2C2621] ring-offset-2 ring-offset-[#FAF6F0] scale-110'
                            : 'border-[#2C2621]/20 hover:scale-105'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Sizes */}
              {inspectedProduct?.sizes && (
                <div className="mb-5">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#6C6258] mb-1.5">Available Sizes</p>
                  <div className="flex flex-wrap gap-1.5">
                    {inspectedProduct.sizes.slice(0, 5).map((sz) => (
                      <span
                        key={sz}
                        className="px-2.5 py-1 rounded-full bg-white/80 border border-[#2C2621]/10 text-[10px] text-[#2C2621]"
                      >
                        {sz}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <Link
                to={inspectedProduct ? `/product/${inspectedProduct.slug}` : '/shop'}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#2C2621] text-[#FAF6F0] py-3 text-xs uppercase tracking-[0.16em] hover:bg-[#3F362F] transition-colors"
              >
                View Product <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <p className="text-[9.5px] text-center text-[#8A7E70] mt-2.5">
                {inspectedProduct?.modelUrl
                  ? 'Loaded real GLB 3D asset'
                  : 'Procedural 3D showroom preview (replaceable with GLB)'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
