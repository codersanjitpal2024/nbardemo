import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { FabricPattern, GarmentType3D } from '../../../types';
import { getFabricTextures, getWoodTexture } from './fabricTextures';
import {
  createDressBodyGeometry,
  createHangerGeometry,
  createHookGeometry,
  createLegGeometry,
  createRomperTorsoGeometry,
  createShirtBodyGeometry,
  createSleeveGeometry,
  createTeeBodyGeometry,
} from './garmentGeometries';

export interface Garment3DProps {
  type: GarmentType3D;
  color: string;
  pattern?: FabricPattern;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  swayOffset?: number;
  swayStrength?: number;
  isFocused?: boolean;
  isHovered?: boolean;
  onClick?: () => void;
  onHoverChange?: (hovered: boolean) => void;
  modelUrl?: string;
  modelScale?: number;
  modelOffsetY?: number;
  autoSpin?: boolean;
}

const GLBModel: React.FC<{
  url: string;
  scale?: number;
  offsetY?: number;
}> = ({ url, scale = 1, offsetY = 0 }) => {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  return <primitive object={cloned} scale={scale} position={[0, offsetY, 0]} />;
};

const ParametricGarment: React.FC<{
  type: GarmentType3D;
  color: string;
  pattern: FabricPattern;
  swayOffset: number;
  swayStrength: number;
}> = ({ type, color, pattern, swayOffset, swayStrength }) => {
  const bodyRef = useRef<THREE.Mesh>(null);
  const { map, bumpMap } = useMemo(() => getFabricTextures(color, pattern), [color, pattern]);
  const woodTex = useMemo(() => getWoodTexture(), []);

  const hangerGeo = useMemo(() => createHangerGeometry(), []);
  const hookGeo = useMemo(() => createHookGeometry(), []);

  const geos = useMemo(() => {
    if (type === 'dress') {
      return {
        body: createDressBodyGeometry(),
        sleeve: createSleeveGeometry(0.24, 0.088, 0.058, 0.028),
      };
    }
    if (type === 'shirt') {
      return {
        body: createShirtBodyGeometry(),
        sleeve: createSleeveGeometry(0.56, 0.082, 0.048, 0),
      };
    }
    if (type === 'tee') {
      return {
        body: createTeeBodyGeometry(),
        sleeve: createSleeveGeometry(0.28, 0.086, 0.068, 0),
      };
    }
    if (type === 'romper') {
      return {
        body: createRomperTorsoGeometry(),
        sleeve: createSleeveGeometry(0.21, 0.075, 0.055, 0),
        leg: createLegGeometry(0.115, 0.085, 0.34, 0.78),
      };
    }
    if (type === 'trousers') {
      return {
        leg: createLegGeometry(0.112, 0.082, 0.88, 0.78),
      };
    }
    // shorts
    return {
      leg: createLegGeometry(0.125, 0.088, 0.38, 0.92),
    };
  }, [type]);

  useEffect(() => {
    return () => {
      hangerGeo.dispose();
      hookGeo.dispose();
      Object.values(geos).forEach((g) => g?.dispose());
    };
  }, [hangerGeo, hookGeo, geos]);

  // Lightweight vertex-level breeze wave anchored at shoulder top (v=0)
  useFrame(({ clock }) => {
    const mesh = bodyRef.current;
    if (!mesh) return;
    const geo = mesh.geometry as THREE.BufferGeometry;
    const base = geo.userData.basePositions as Float32Array | undefined;
    if (!base) return;
    const posAttr = geo.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const t = clock.getElapsedTime();

    for (let i = 0; i < arr.length; i += 3) {
      const bx = base[i];
      const by = base[i + 1];
      const bz = base[i + 2];
      // Anchor top near hanger, sway gently near hem
      const weight = Math.min(1, Math.max(0, -by / 1.15));
      const wave =
        Math.sin(t * 1.45 + swayOffset + bx * 4.5 + by * 2.1) * 0.014 * weight * swayStrength;
      const flutter =
        Math.cos(t * 2.1 + swayOffset * 1.7 + bx * 7.2) * 0.006 * weight * weight * swayStrength;
      arr[i] = bx + wave * 0.35;
      arr[i + 2] = bz + wave + flutter;
    }
    posAttr.needsUpdate = true;
  });

  const fabricMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map,
        bumpMap,
        bumpScale: pattern === 'waffle' ? 0.018 : 0.008,
        roughness: pattern === 'linen' ? 0.88 : 0.82,
        metalness: 0.0,
        sheen: 0.42,
        sheenRoughness: 0.72,
        sheenColor: new THREE.Color('#fffaf2'),
        side: THREE.DoubleSide,
      }),
    [map, bumpMap, pattern]
  );

  useEffect(() => {
    return () => fabricMat.dispose();
  }, [fabricMat]);

  const isBottom = type === 'trousers' || type === 'shorts';

  return (
    <group>
      {/* Brushed brass hook + sculpted oak hanger */}
      <mesh geometry={hookGeo} castShadow>
        <meshStandardMaterial color="#C8A96E" metalness={0.85} roughness={0.28} />
      </mesh>
      <mesh geometry={hangerGeo} castShadow>
        <meshStandardMaterial map={woodTex} roughness={0.52} metalness={0.05} />
      </mesh>
      {/* Hanger trouser bar for bottoms */}
      {isBottom && (
        <mesh position={[0, -0.095, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.009, 0.009, 0.46, 10]} />
          <meshStandardMaterial map={woodTex} roughness={0.55} />
        </mesh>
      )}

      {/* Garment body */}
      <group position={[0, isBottom ? -0.105 : -0.06, 0]}>
        {type === 'dress' && geos.body && geos.sleeve && (
          <>
            <mesh ref={bodyRef} geometry={geos.body} material={fabricMat} castShadow receiveShadow />
            {/* Puffed sleeves seamlessly anchored into shoulders */}
            <group position={[-0.17, -0.025, 0]} rotation={[0, 0, -0.44]}>
              <mesh geometry={geos.sleeve} material={fabricMat} castShadow />
              <mesh material={fabricMat} scale={[1.15, 0.9, 0.9]}>
                <sphereGeometry args={[0.088, 14, 12]} />
              </mesh>
            </group>
            <group position={[0.17, -0.025, 0]} rotation={[0, 0, 0.44]}>
              <mesh geometry={geos.sleeve} material={fabricMat} castShadow />
              <mesh material={fabricMat} scale={[1.15, 0.9, 0.9]}>
                <sphereGeometry args={[0.088, 14, 12]} />
              </mesh>
            </group>
            {/* Delicate waist smocked band */}
            <mesh position={[0, -0.33, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.195, 0.012, 8, 28]} />
              <meshStandardMaterial color={color} roughness={0.92} />
            </mesh>
            {/* Neck trim collar */}
            <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.115, 0.014, 8, 22, Math.PI * 1.1]} />
              <meshStandardMaterial color="#FAF6F0" roughness={0.85} />
            </mesh>
          </>
        )}

        {type === 'shirt' && geos.body && geos.sleeve && (
          <>
            <mesh ref={bodyRef} geometry={geos.body} material={fabricMat} castShadow receiveShadow />
            {/* Sleeves with shoulder caps & cuffs */}
            <group position={[-0.19, -0.04, 0]} rotation={[0, 0, -0.26]}>
              <mesh geometry={geos.sleeve} material={fabricMat} castShadow />
              <mesh material={fabricMat} scale={[1.1, 0.88, 0.85]}>
                <sphereGeometry args={[0.082, 14, 12]} />
              </mesh>
              <mesh position={[0, -0.56, 0]}>
                <cylinderGeometry args={[0.052, 0.05, 0.05, 16]} />
                <meshStandardMaterial color={color} roughness={0.78} />
              </mesh>
            </group>
            <group position={[0.19, -0.04, 0]} rotation={[0, 0, 0.26]}>
              <mesh geometry={geos.sleeve} material={fabricMat} castShadow />
              <mesh material={fabricMat} scale={[1.1, 0.88, 0.85]}>
                <sphereGeometry args={[0.082, 14, 12]} />
              </mesh>
              <mesh position={[0, -0.56, 0]}>
                <cylinderGeometry args={[0.052, 0.05, 0.05, 16]} />
                <meshStandardMaterial color={color} roughness={0.78} />
              </mesh>
            </group>
            {/* Collar stand + folded collar wings */}
            <mesh position={[0, 0.012, 0]} rotation={[0.08, 0, 0]}>
              <cylinderGeometry args={[0.095, 0.105, 0.045, 20, 1, true]} />
              <meshStandardMaterial color={color} roughness={0.8} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[-0.075, -0.025, 0.058]} rotation={[0.2, 0.35, -0.45]}>
              <boxGeometry args={[0.1, 0.065, 0.014]} />
              <meshStandardMaterial color={color} roughness={0.78} />
            </mesh>
            <mesh position={[0.075, -0.025, 0.058]} rotation={[0.2, -0.35, 0.45]}>
              <boxGeometry args={[0.1, 0.065, 0.014]} />
              <meshStandardMaterial color={color} roughness={0.78} />
            </mesh>
            {/* Pearl buttons along front placket */}
            {[0.14, 0.26, 0.38, 0.5, 0.62].map((d, i) => (
              <mesh key={i} position={[0, -d, 0.09]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.014, 0.014, 0.008, 12]} />
                <meshStandardMaterial color="#FAF5EC" roughness={0.35} />
              </mesh>
            ))}
            {/* Pocket */}
            <mesh position={[0.115, -0.25, 0.086]} rotation={[0, 0.25, 0]}>
              <boxGeometry args={[0.095, 0.105, 0.008]} />
              <meshStandardMaterial color={color} roughness={0.86} />
            </mesh>
          </>
        )}

        {type === 'tee' && geos.body && geos.sleeve && (
          <>
            <mesh ref={bodyRef} geometry={geos.body} material={fabricMat} castShadow receiveShadow />
            <group position={[-0.18, -0.035, 0]} rotation={[0, 0, -0.5]}>
              <mesh geometry={geos.sleeve} material={fabricMat} castShadow />
              <mesh material={fabricMat} scale={[1.1, 0.88, 0.84]}>
                <sphereGeometry args={[0.086, 14, 12]} />
              </mesh>
            </group>
            <group position={[0.18, -0.035, 0]} rotation={[0, 0, 0.5]}>
              <mesh geometry={geos.sleeve} material={fabricMat} castShadow />
              <mesh material={fabricMat} scale={[1.1, 0.88, 0.84]}>
                <sphereGeometry args={[0.086, 14, 12]} />
              </mesh>
            </group>
            {/* Ribbed crew neckline */}
            <mesh position={[0, -0.008, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.108, 0.018, 10, 24]} />
              <meshStandardMaterial color={color} roughness={0.9} />
            </mesh>
          </>
        )}

        {type === 'romper' && geos.body && geos.sleeve && geos.leg && (
          <>
            <mesh ref={bodyRef} geometry={geos.body} material={fabricMat} castShadow receiveShadow />
            <group position={[-0.165, -0.035, 0]} rotation={[0, 0, -0.45]}>
              <mesh geometry={geos.sleeve} material={fabricMat} castShadow />
              <mesh material={fabricMat} scale={[1.1, 0.88, 0.85]}>
                <sphereGeometry args={[0.075, 14, 12]} />
              </mesh>
            </group>
            <group position={[0.165, -0.035, 0]} rotation={[0, 0, 0.45]}>
              <mesh geometry={geos.sleeve} material={fabricMat} castShadow />
              <mesh material={fabricMat} scale={[1.1, 0.88, 0.85]}>
                <sphereGeometry args={[0.075, 14, 12]} />
              </mesh>
            </group>
            <mesh geometry={geos.leg} material={fabricMat} position={[-0.105, -0.59, 0]} castShadow />
            <mesh geometry={geos.leg} material={fabricMat} position={[0.105, -0.59, 0]} castShadow />
            {/* Wooden placket buttons */}
            {[0.12, 0.24, 0.36].map((d, i) => (
              <mesh key={i} position={[0, -d, 0.115]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.019, 0.019, 0.01, 14]} />
                <meshStandardMaterial color="#B08960" roughness={0.55} />
              </mesh>
            ))}
          </>
        )}

        {(type === 'trousers' || type === 'shorts') && geos.leg && (
          <>
            {/* Structured waistband */}
            <mesh position={[0, -0.045, 0]} castShadow>
              <boxGeometry args={[0.45, 0.09, 0.145]} />
              <meshStandardMaterial color={color} roughness={0.86} />
            </mesh>
            {/* Waist button */}
            <mesh position={[0, -0.045, 0.078]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.018, 0.018, 0.01, 14]} />
              <meshStandardMaterial color="#B08960" roughness={0.55} />
            </mesh>
            {/* Brass hanger clips */}
            {[-0.18, 0.18].map((x) => (
              <mesh key={x} position={[x, 0.005, 0]}>
                <boxGeometry args={[0.022, 0.048, 0.026]} />
                <meshStandardMaterial color="#C8A96E" metalness={0.85} roughness={0.28} />
              </mesh>
            ))}
            <mesh geometry={geos.leg} material={fabricMat} position={[-0.115, -0.085, 0]} rotation={[0, 0, -0.035]} castShadow />
            <mesh geometry={geos.leg} material={fabricMat} position={[0.115, -0.085, 0]} rotation={[0, 0, 0.035]} castShadow />
          </>
        )}
      </group>
    </group>
  );
};

export const Garment3D: React.FC<Garment3DProps> = ({
  type,
  color,
  pattern = 'linen',
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  swayOffset = 0,
  swayStrength = 1,
  isFocused = false,
  isHovered = false,
  onClick,
  onHoverChange,
  modelUrl,
  modelScale = 1,
  modelOffsetY = 0,
  autoSpin = false,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const [internalHover, setInternalHover] = useState(false);
  const hovered = isHovered || internalHover;

  const targetVec = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const t = clock.getElapsedTime();

    // Pendulum breeze sway from hook pivot
    const breezeZ = Math.sin(t * 0.92 + swayOffset) * 0.028 * swayStrength;
    const breezeX = Math.cos(t * 0.68 + swayOffset * 1.4) * 0.012 * swayStrength;

    const pullForward = isFocused ? 0.55 : hovered ? 0.16 : 0;
    const liftY = isFocused ? -0.06 : hovered ? 0.02 : 0;
    targetVec.set(position[0], position[1] + liftY, position[2] + pullForward);
    g.position.lerp(targetVec, Math.min(1, delta * 5.2));

    const targetScale = scale * (isFocused ? 1.12 : hovered ? 1.045 : 1);
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, targetScale, Math.min(1, delta * 6)));

    if (autoSpin) {
      g.rotation.y += delta * 0.35;
      g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, breezeZ * 0.5, delta * 4);
    } else if (isFocused) {
      const gentleInspect = rotation[1] + Math.sin(t * 0.65) * 0.38;
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, gentleInspect, Math.min(1, delta * 4));
      g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, breezeZ * 0.4, Math.min(1, delta * 4));
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, breezeX * 0.5, Math.min(1, delta * 4));
    } else {
      const hoverYaw = hovered ? 0.22 : 0;
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, rotation[1] + hoverYaw + Math.sin(t * 0.42 + swayOffset) * 0.035, Math.min(1, delta * 4.5));
      g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, rotation[2] + breezeZ, Math.min(1, delta * 5));
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, rotation[0] + breezeX, Math.min(1, delta * 5));
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      scale={scale}
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={(e) => {
        if (!onClick && !onHoverChange) return;
        e.stopPropagation();
        setInternalHover(true);
        onHoverChange?.(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setInternalHover(false);
        onHoverChange?.(false);
        document.body.style.cursor = '';
      }}
    >
      {modelUrl ? (
        <React.Suspense
          fallback={
            <ParametricGarment
              type={type}
              color={color}
              pattern={pattern}
              swayOffset={swayOffset}
              swayStrength={swayStrength}
            />
          }
        >
          <GLBModel url={modelUrl} scale={modelScale} offsetY={modelOffsetY} />
        </React.Suspense>
      ) : (
        <ParametricGarment
          type={type}
          color={color}
          pattern={pattern}
          swayOffset={swayOffset}
          swayStrength={swayStrength}
        />
      )}
    </group>
  );
};
