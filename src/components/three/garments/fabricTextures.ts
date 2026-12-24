import * as THREE from 'three';
import type { FabricPattern } from '../../../types';

const textureCache = new Map<string, { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture }>();
let woodCache: THREE.CanvasTexture | null = null;
let floorCache: { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } | null = null;
let plasterCache: THREE.CanvasTexture | null = null;

function hexToRgb(hex: string) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function clamp(v: number) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

export function getFabricTextures(colorHex: string, pattern: FabricPattern = 'linen') {
  const key = `${colorHex}_${pattern}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const { r, g, b } = hexToRgb(colorHex);
  ctx.fillStyle = colorHex;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  if (pattern === 'waffle') {
    const step = 16;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        ctx.fillStyle = `rgb(${clamp(r - 18)}, ${clamp(g - 18)}, ${clamp(b - 18)})`;
        ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
        ctx.fillStyle = `rgb(${clamp(r + 12)}, ${clamp(g + 12)}, ${clamp(b + 12)})`;
        ctx.fillRect(x + 4, y + 4, step - 8, step - 8);
        bCtx.fillStyle = '#404040';
        bCtx.fillRect(x + 2, y + 2, step - 4, step - 4);
        bCtx.fillStyle = '#b8b8b8';
        bCtx.fillRect(x + 4, y + 4, step - 8, step - 8);
      }
    }
  } else if (pattern === 'stripe') {
    for (let x = 0; x < size; x += 24) {
      ctx.fillStyle = `rgba(255,255,255,0.48)`;
      ctx.fillRect(x, 0, 8, size);
      ctx.fillStyle = `rgba(${clamp(r - 22)}, ${clamp(g - 22)}, ${clamp(b - 18)}, 0.16)`;
      ctx.fillRect(x + 10, 0, 2, size);
    }
    // Fine cotton weave grain
    for (let y = 0; y < size; y += 3) {
      bCtx.fillStyle = y % 6 === 0 ? '#909090' : '#707070';
      bCtx.fillRect(0, y, size, 1);
    }
  } else if (pattern === 'floral') {
    // Base linen weave
    for (let i = 0; i < size; i += 4) {
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(i, 0, 1, size);
      ctx.fillRect(0, i, size, 1);
      bCtx.fillStyle = '#8f8f8f';
      bCtx.fillRect(i, 0, 1, size);
    }
    // Delicate mini botanical dots
    const blossoms = [
      [36, 40], [116, 28], [202, 54], [74, 118], [164, 108],
      [230, 148], [32, 194], [122, 186], [198, 224], [88, 240],
    ];
    for (const [cx, cy] of blossoms) {
      for (let a = 0; a < 5; a++) {
        const ang = (a / 5) * Math.PI * 2;
        ctx.fillStyle = 'rgba(255,252,247,0.72)';
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * 5, cy + Math.sin(ang) * 5, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(186,144,98,0.65)';
      ctx.beginPath();
      ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
      ctx.fill();
      // Tiny sage leaf
      ctx.fillStyle = 'rgba(130,162,140,0.48)';
      ctx.beginPath();
      ctx.ellipse(cx + 8, cy + 6, 4.5, 2.1, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Linen / soft jersey cross-weave
    const density = pattern === 'linen' ? 3 : 4;
    for (let i = 0; i < size; i += density) {
      const vary = Math.sin(i * 0.7) * 6;
      ctx.fillStyle = `rgb(${clamp(r + vary)}, ${clamp(g + vary)}, ${clamp(b + vary)})`;
      ctx.globalAlpha = pattern === 'linen' ? 0.25 : 0.14;
      ctx.fillRect(i, 0, 1, size);
      ctx.fillRect(0, i, size, 1);

      bCtx.fillStyle = i % (density * 2) === 0 ? '#969696' : '#6c6c6c';
      bCtx.fillRect(i, 0, 1, size);
      bCtx.fillRect(0, i, size, 1);
    }
    ctx.globalAlpha = 1;
  }

  // Add subtle tactile organic fiber micro-specks
  for (let i = 0; i < 420; i++) {
    const px = (i * 73) % size;
    const py = (i * 137) % size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(44,38,33,0.04)';
    ctx.fillRect(px, py, 2, 1);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2.2, 2.2);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2.2, 2.2);

  const pair = { map, bumpMap };
  textureCache.set(key, pair);
  return pair;
}

export function getWoodTexture() {
  if (woodCache) return woodCache;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#CEB18B';
  ctx.fillRect(0, 0, 256, 128);
  for (let y = 0; y < 128; y += 2) {
    const wave = Math.sin(y * 0.19) * 10;
    ctx.strokeStyle = `rgba(${clamp(155 + wave)}, ${clamp(124 + wave)}, ${clamp(88 + wave)}, 0.35)`;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + Math.sin(y * 0.08) * 5, 170, y - Math.cos(y * 0.1) * 5, 256, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  woodCache = tex;
  return tex;
}

export function getTravertineTextures() {
  if (floorCache) return floorCache;
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const rc = document.createElement('canvas');
  rc.width = size;
  rc.height = size;
  const rCtx = rc.getContext('2d')!;

  ctx.fillStyle = '#EFE9DF';
  ctx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#999999';
  rCtx.fillRect(0, 0, size, size);

  // Subtle tile grid
  const tile = 256;
  ctx.strokeStyle = 'rgba(130, 118, 102, 0.22)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= size; i += tile) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Warm travertine veins
  for (let y = 0; y < size; y += 3) {
    const alpha = 0.02 + Math.abs(Math.sin(y * 0.045)) * 0.05;
    ctx.fillStyle = `rgba(182, 166, 144, ${alpha})`;
    ctx.fillRect(0, y, size, 2);
    rCtx.fillStyle = `rgba(210, 210, 210, ${alpha * 2.2})`;
    rCtx.fillRect(0, y, size, 2);
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(6, 6);
  map.colorSpace = THREE.SRGBColorSpace;

  const roughnessMap = new THREE.CanvasTexture(rc);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(6, 6);

  floorCache = { map, roughnessMap };
  return floorCache;
}

export function getPlasterTexture() {
  if (plasterCache) return plasterCache;
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#F6F1E9';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 90; i++) {
    const x = (i * 59) % size;
    const y = (i * 97) % size;
    const rad = 24 + (i % 38);
    const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, i % 2 === 0 ? 'rgba(255,253,249,0.22)' : 'rgba(212,199,182,0.14)');
    g.addColorStop(1, 'rgba(246,241,233,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  plasterCache = tex;
  return tex;
}
