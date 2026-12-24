import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getPlasterTexture, getTravertineTextures } from './garments/fabricTextures';

export const BrassClothingRail: React.FC<{
  position: [number, number, number];
  width?: number;
  height?: number;
  rotationY?: number;
}> = ({ position, width = 3.8, height = 2.15, rotationY = 0 }) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Top crossbar */}
      <mesh position={[0, height, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.022, 0.022, width, 16]} />
        <meshStandardMaterial color="#C8A96E" metalness={0.88} roughness={0.24} />
      </mesh>
      {/* Left & Right uprights */}
      {[-width / 2, width / 2].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, height / 2, 0]} castShadow>
            <cylinderGeometry args={[0.02, 0.02, height, 14]} />
            <meshStandardMaterial color="#C8A96E" metalness={0.88} roughness={0.26} />
          </mesh>
          {/* Marble/travertine weighted base foot */}
          <mesh position={[0, 0.035, 0]} receiveShadow castShadow>
            <boxGeometry args={[0.18, 0.07, 0.56]} />
            <meshStandardMaterial color="#DFD5C6" roughness={0.62} />
          </mesh>
          {/* Collar ring at top corner */}
          <mesh position={[0, height, 0]}>
            <sphereGeometry args={[0.032, 12, 12]} />
            <meshStandardMaterial color="#D6BA82" metalness={0.9} roughness={0.22} />
          </mesh>
        </group>
      ))}
      {/* Subtle lower travertine shoe/display plinth */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[width - 0.1, 0.04, 0.42]} />
        <meshStandardMaterial color="#ECE4D8" roughness={0.78} />
      </mesh>
    </group>
  );
};

const DrapedCurtain: React.FC<{ position: [number, number, number]; width?: number; height?: number }> = ({
  position,
  width = 2.4,
  height = 4.6,
}) => {
  const ref = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(width, height, 24, 14);
    const pos = g.getAttribute('position');
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      pos.setZ(i, Math.sin(x * 6.5) * 0.12);
    }
    g.computeVertexNormals();
    g.userData.base = new Float32Array(pos.array as Float32Array);
    return g;
  }, [width, height]);

  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    const base = mesh.geometry.userData.base as Float32Array;
    const attr = mesh.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const t = clock.getElapsedTime();
    for (let i = 0; i < arr.length; i += 3) {
      const yNorm = Math.max(0, (height / 2 - base[i + 1]) / height);
      arr[i + 2] = base[i + 2] + Math.sin(t * 0.75 + base[i] * 2.1 + yNorm * 2.5) * 0.045 * yNorm;
    }
    attr.needsUpdate = true;
  });

  return (
    <mesh ref={ref} geometry={geo} position={position}>
      <meshStandardMaterial
        color="#FAF5EC"
        roughness={0.92}
        transparent
        opacity={0.78}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

export const ShowroomArchitecture: React.FC = () => {
  const floorTex = useMemo(() => getTravertineTextures(), []);
  const plasterTex = useMemo(() => getPlasterTexture(), []);

  return (
    <group>
      {/* Honed Travertine Stone Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]} receiveShadow>
        <planeGeometry args={[32, 34]} />
        <meshStandardMaterial
          map={floorTex.map}
          roughnessMap={floorTex.roughnessMap}
          roughness={0.72}
          metalness={0.04}
        />
      </mesh>

      {/* Back Architectural Wall with Plaster Finish */}
      <mesh position={[0, 3.2, -10.5]} receiveShadow>
        <planeGeometry args={[28, 7.2]} />
        <meshStandardMaterial map={plasterTex} roughness={0.92} />
      </mesh>

      {/* Recessed Pastel Arch Alcoves along back wall */}
      {[
        { x: -5.2, color: '#EFE5DA' },
        { x: 0, color: '#EAE1D6' },
        { x: 5.2, color: '#E4ECE8' },
      ].map((alcove, i) => (
        <group key={i} position={[alcove.x, 0, -10.35]}>
          {/* Arch backing */}
          <mesh position={[0, 1.85, 0]}>
            <planeGeometry args={[3.4, 3.7]} />
            <meshStandardMaterial color={alcove.color} roughness={0.95} />
          </mesh>
          <mesh position={[0, 3.7, 0]}>
            <circleGeometry args={[1.7, 32, 0, Math.PI]} />
            <meshStandardMaterial color={alcove.color} roughness={0.95} />
          </mesh>
          {/* Brass slim arch trim */}
          <mesh position={[0, 3.7, 0.02]}>
            <torusGeometry args={[1.7, 0.018, 8, 40, Math.PI]} />
            <meshStandardMaterial color="#C8A96E" metalness={0.8} roughness={0.32} />
          </mesh>
        </group>
      ))}

      {/* Side Gallery Walls */}
      <mesh position={[-10.5, 3.2, -2]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[26, 7.2]} />
        <meshStandardMaterial map={plasterTex} roughness={0.92} />
      </mesh>
      <mesh position={[10.5, 3.2, -2]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[26, 7.2]} />
        <meshStandardMaterial map={plasterTex} roughness={0.92} />
      </mesh>

      {/* Soft sheer drapes flanking back wall */}
      <DrapedCurtain position={[-8.2, 2.5, -9.8]} width={2.3} height={5.2} />
      <DrapedCurtain position={[8.2, 2.5, -9.8]} width={2.3} height={5.2} />

      {/* Minimalist Architectural Ceiling Skylight Beams */}
      <group position={[0, 5.4, -2.5]}>
        {[-6, -2, 2, 6].map((z) => (
          <mesh key={z} position={[0, 0, z]}>
            <boxGeometry args={[22, 0.16, 0.4]} />
            <meshStandardMaterial color="#F4EEE5" roughness={0.9} />
          </mesh>
        ))}
        {/* Soft skylight diffuser glow strips */}
        {[-4, 0, 4].map((z) => (
          <mesh key={z} position={[0, 0.08, z]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[16, 1.8]} />
            <meshBasicMaterial color="#FFFBF4" transparent opacity={0.55} />
          </mesh>
        ))}
      </group>

      {/* Sculptural Travertine Display Plinths */}
      {[
        { x: -6.8, z: -5.4, h: 0.9 },
        { x: 6.8, z: -5.2, h: 0.75 },
      ].map((p, i) => (
        <group key={i} position={[p.x, 0, p.z]}>
          <mesh position={[0, p.h / 2, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.38, 0.42, p.h, 24]} />
            <meshStandardMaterial color="#E7DED1" roughness={0.78} />
          </mesh>
          {/* Minimalist ceramic vessel */}
          <mesh position={[0, p.h + 0.24, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.18, 0.48, 18]} />
            <meshStandardMaterial color="#F4EFE6" roughness={0.55} />
          </mesh>
          {/* Sculptural pale olive branch cue */}
          <mesh position={[0.04, p.h + 0.78, 0]} rotation={[0.08, 0, -0.18]}>
            <cylinderGeometry args={[0.008, 0.012, 0.85, 8]} />
            <meshStandardMaterial color="#8A7B64" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Subtle baseboard trim */}
      <mesh position={[0, 0.08, -10.42]}>
        <boxGeometry args={[28, 0.16, 0.08]} />
        <meshStandardMaterial color="#E4DACE" roughness={0.82} />
      </mesh>
    </group>
  );
};
