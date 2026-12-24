import * as THREE from 'three';

/**
 * Generates high-craft sculpted 3D garment BufferGeometries with natural front/back
 * drape volume, shoulder curvature, pleated folds, and tapered hems.
 * Every geometry stores base positions in userData.basePositions for lightweight
 * vertex-level breeze animation.
 */
function buildSculptedTube(
  rows: number,
  cols: number,
  sampleFn: (u: number, v: number) => [number, number, number]
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r <= rows; r++) {
    const v = r / rows; // 0 = top (shoulder/waist), 1 = bottom (hem)
    for (let c = 0; c <= cols; c++) {
      const u = c / cols; // 0..1 around circumference
      const [x, y, z] = sampleFn(u, v);
      positions.push(x, y, z);
      uvs.push(u * 2, v * 2);
    }
  }

  const stride = cols + 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * stride + c;
      const b = a + 1;
      const d = (r + 1) * stride + c;
      const e = d + 1;
      indices.push(a, d, b, b, d, e);
    }
  }

  const geo = new THREE.BufferGeometry();
  const posArr = new Float32Array(positions);
  geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uvs), 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.userData.basePositions = new Float32Array(posArr);
  return geo;
}

export function createDressBodyGeometry(): THREE.BufferGeometry {
  return buildSculptedTube(28, 36, (u, v) => {
    const angle = u * Math.PI * 2;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    // Bodice (v: 0..0.32) -> waist cinch -> full pleated skirt (v: 0.32..1)
    let halfWidth: number;
    let halfDepth: number;
    let pleats = 0;

    if (v < 0.28) {
      const t = v / 0.28;
      halfWidth = 0.21 + t * 0.015 - Math.sin(t * Math.PI) * 0.015;
      halfDepth = 0.075 + Math.sin(t * Math.PI) * 0.018;
    } else {
      const t = (v - 0.28) / 0.72;
      const flare = Math.pow(t, 0.85);
      halfWidth = 0.20 + flare * 0.26;
      halfDepth = 0.072 + flare * 0.145;
      pleats = Math.sin(angle * 10) * 0.022 * t + Math.cos(angle * 5) * 0.012 * t;
    }

    // Gentle neckline dip in front
    const neckDip = v < 0.09 ? Math.max(0, sinA) * 0.045 * (1 - v / 0.09) : 0;
    const hemWave = v > 0.8 ? Math.sin(angle * 8) * 0.018 * ((v - 0.8) / 0.2) : 0;
    const x = cosA * (halfWidth + pleats);
    const z = sinA * (halfDepth + pleats * 0.85);
    const y = -v * 1.18 - neckDip + hemWave;
    return [x, y, z];
  });
}

export function createShirtBodyGeometry(): THREE.BufferGeometry {
  return buildSculptedTube(22, 32, (u, v) => {
    const angle = u * Math.PI * 2;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    // Structured shoulders tapering softly to relaxed curved hem
    const shoulder = v < 0.12 ? 0.21 + (v / 0.12) * 0.06 : 0.27;
    const halfWidth = shoulder + v * 0.022 + Math.sin(v * Math.PI * 1.2) * 0.008;
    const halfDepth = 0.062 + Math.sin(v * Math.PI) * 0.032 + v * 0.018;
    const softDrape = Math.sin(angle * 6) * 0.008 * v;

    // Classic shirt-tail curved hem
    const tailCurve = v > 0.88 ? Math.abs(cosA) * 0.032 * ((v - 0.88) / 0.12) : 0;
    const neckDip = v < 0.08 ? Math.max(0, sinA) * 0.032 * (1 - v / 0.08) : 0;

    return [
      cosA * (halfWidth + softDrape),
      -v * 0.84 - neckDip + tailCurve,
      sinA * (halfDepth + softDrape * 0.7),
    ];
  });
}

export function createTeeBodyGeometry(): THREE.BufferGeometry {
  return buildSculptedTube(20, 32, (u, v) => {
    const angle = u * Math.PI * 2;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    const halfWidth = 0.245 + v * 0.015;
    const halfDepth = 0.065 + Math.sin(v * Math.PI * 0.9) * 0.025 + v * 0.014;
    const fold = Math.sin(angle * 5) * 0.01 * v;
    const neckDip = v < 0.1 ? Math.max(0, sinA) * 0.042 * (1 - v / 0.1) : 0;

    return [cosA * (halfWidth + fold), -v * 0.74 - neckDip, sinA * (halfDepth + fold * 0.6)];
  });
}

export function createRomperTorsoGeometry(): THREE.BufferGeometry {
  return buildSculptedTube(22, 32, (u, v) => {
    const angle = u * Math.PI * 2;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    // Rounded cozy baby silhouette
    const belly = Math.sin(v * Math.PI * 0.95) * 0.05;
    const halfWidth = 0.22 + belly * 0.65;
    const halfDepth = 0.075 + belly * 0.8;
    const fold = Math.sin(angle * 6) * 0.006 * v;
    const neckDip = v < 0.12 ? Math.max(0, sinA) * 0.045 * (1 - v / 0.12) : 0;

    return [cosA * (halfWidth + fold), -v * 0.68 - neckDip, sinA * (halfDepth + fold * 0.6)];
  });
}

export function createLegGeometry(topRadiusX: number, topRadiusZ: number, length: number, taper = 0.82): THREE.BufferGeometry {
  return buildSculptedTube(16, 20, (u, v) => {
    const angle = u * Math.PI * 2;
    const scale = 1 - (1 - taper) * v;
    const fold = Math.sin(angle * 4) * 0.006 * v;
    return [
      Math.cos(angle) * (topRadiusX * scale + fold),
      -v * length,
      Math.sin(angle) * (topRadiusZ * scale + fold),
    ];
  });
}

export function createSleeveGeometry(
  length: number,
  topR: number,
  endR: number,
  puff = 0
): THREE.BufferGeometry {
  return buildSculptedTube(12, 18, (u, v) => {
    const angle = u * Math.PI * 2;
    const puffAmt = puff > 0 ? Math.sin(v * Math.PI) * puff : 0;
    const r = topR * (1 - v) + endR * v + puffAmt;
    return [Math.cos(angle) * r, -v * length, Math.sin(angle) * r * 0.82];
  });
}

export function createHangerGeometry(): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.27, -0.085, 0),
    new THREE.Vector3(-0.18, -0.04, 0),
    new THREE.Vector3(-0.07, 0.015, 0),
    new THREE.Vector3(0, 0.042, 0),
    new THREE.Vector3(0.07, 0.015, 0),
    new THREE.Vector3(0.18, -0.04, 0),
    new THREE.Vector3(0.27, -0.085, 0),
  ]);
  return new THREE.TubeGeometry(curve, 24, 0.015, 10, false);
}

export function createHookGeometry(): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.045, 0),
    new THREE.Vector3(0, 0.115, 0),
    new THREE.Vector3(0.025, 0.165, 0),
    new THREE.Vector3(0.005, 0.215, 0),
    new THREE.Vector3(-0.032, 0.21, 0),
    new THREE.Vector3(-0.04, 0.175, 0),
  ]);
  return new THREE.TubeGeometry(curve, 20, 0.0065, 8, false);
}
