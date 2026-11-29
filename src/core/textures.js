import * as THREE from 'three';

function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * High-detail weathered brutalist concrete + matching bump map (512x512).
 */
export function createConcreteMaps({
  baseColor = '#7d8386',
  streakColor = '#32383b',
  seamColor = '#272c2f',
  repeat = [2, 2],
} = {}) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Multi-scale aggregate grain
  for (let i = 0; i < 11000; i++) {
    const x = hash2(i, 1.3) * size;
    const y = hash2(i, 7.9) * size;
    const sz = 1 + hash2(i, 4.2) * 2.5;
    const a = 0.04 + hash2(i, 3.7) * 0.1;
    const bright = hash2(i, 11.1) > 0.48;
    ctx.fillStyle = bright ? `rgba(235,232,222,${a})` : `rgba(22,26,29,${a})`;
    ctx.fillRect(x, y, sz, sz);

    bCtx.fillStyle = bright ? `rgba(215,215,215,${a * 1.4})` : `rgba(40,40,40,${a * 1.4})`;
    bCtx.fillRect(x, y, sz, sz);
  }

  // Formwork panel seams
  ctx.strokeStyle = seamColor;
  bCtx.strokeStyle = '#262626';
  ctx.lineWidth = 2;
  bCtx.lineWidth = 3;
  ctx.globalAlpha = 0.36;
  bCtx.globalAlpha = 0.7;

  for (let y = 0; y < size; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(size, y + 0.5);
    ctx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(0, y + 0.5);
    bCtx.lineTo(size, y + 0.5);
    bCtx.stroke();
  }
  for (let x = 0; x < size; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, size);
    ctx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(x + 0.5, 0);
    bCtx.lineTo(x + 0.5, size);
    bCtx.stroke();
  }

  // Recessed tie-rod holes
  ctx.fillStyle = seamColor;
  bCtx.fillStyle = '#181818';
  ctx.globalAlpha = 0.5;
  bCtx.globalAlpha = 0.85;
  for (let y = 32; y < size; y += 64) {
    for (let x = 24; x < size; x += 64) {
      ctx.beginPath();
      ctx.arc(x, y, 2.6, 0, Math.PI * 2);
      ctx.fill();
      bCtx.beginPath();
      bCtx.arc(x, y, 3.0, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  // Vertical rain-weathering & mineral runoff streaks
  ctx.globalAlpha = 1.0;
  for (let i = 0; i < 75; i++) {
    const x = hash2(i, 19.4) * size;
    const y0 = hash2(i, 14.2) * size * 0.5;
    const w = 2 + hash2(i, 23.1) * 8;
    const len = 60 + hash2(i, 29.7) * 260;
    const grad = ctx.createLinearGradient(0, y0, 0, y0 + len);
    grad.addColorStop(0, streakColor + '5c');
    grad.addColorStop(1, streakColor + '00');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y0, w, len);
  }

  // Subtle lichen/moss tint near lower edge
  const mossGrad = ctx.createLinearGradient(0, size * 0.68, 0, size);
  mossGrad.addColorStop(0, 'rgba(68, 88, 56, 0)');
  mossGrad.addColorStop(1, 'rgba(62, 82, 50, 0.36)');
  ctx.fillStyle = mossGrad;
  ctx.fillRect(0, size * 0.68, size, size * 0.32);

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat[0], repeat[1]);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeat[0], repeat[1]);

  return { map, bumpMap };
}

/**
 * Pale weathered travertine/limestone ashlar texture for the US Capitol.
 */
export function createLimestoneTexture(repeat = [3, 3]) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#cfCEC4';
  ctx.fillRect(0, 0, size, size);

  // Subtle warm/cool ashlar stone blocks
  const rowH = 32;
  const colW = 64;
  for (let row = 0; row < size / rowH; row++) {
    const offset = (row % 2) * (colW * 0.5);
    for (let col = -1; col <= size / colW; col++) {
      const v = (hash2(row * 17 + col, 5.1) - 0.5) * 18;
      const r = Math.round(205 + v);
      const g = Math.round(203 + v);
      const b = Math.round(192 + v * 0.9);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(col * colW + offset + 1, row * rowH + 1, colW - 2, rowH - 2);
    }
  }

  // Fine mineral grain & weathered rain streaks
  for (let i = 0; i < 6000; i++) {
    const x = hash2(i, 2.7) * size;
    const y = hash2(i, 8.3) * size;
    ctx.fillStyle = hash2(i, 4.9) > 0.5 ? 'rgba(255,255,248,0.08)' : 'rgba(40,44,42,0.08)';
    ctx.fillRect(x, y, 2, 2);
  }
  for (let i = 0; i < 45; i++) {
    const x = hash2(i, 31.4) * size;
    const w = 3 + hash2(i, 37.2) * 9;
    const len = 70 + hash2(i, 43.8) * 220;
    const grad = ctx.createLinearGradient(0, 0, 0, len);
    grad.addColorStop(0, 'rgba(64, 70, 66, 0.26)');
    grad.addColorStop(1, 'rgba(64, 70, 66, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, w, len);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Heavy riveted industrial steel & rust plating for Iterator & megastructures.
 */
export function createIndustrialMetalTexture({
  baseColor = '#566068',
  rustColor = '#7d4a32',
  repeat = [3, 2],
} = {}) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, size, size);

  // Louvered horizontal ribs
  for (let y = 0; y < size; y += 16) {
    ctx.fillStyle = 'rgba(12,16,20,0.28)';
    ctx.fillRect(0, y, size, 3);
    ctx.fillStyle = 'rgba(230,240,245,0.09)';
    ctx.fillRect(0, y + 3, size, 2);
  }

  // Heavy armor panel seams + rivets
  ctx.strokeStyle = 'rgba(14,18,22,0.58)';
  ctx.lineWidth = 2.5;
  for (let x = 0; x < size; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, size);
    ctx.stroke();

    ctx.fillStyle = 'rgba(200,210,215,0.18)';
    for (let ry = 12; ry < size; ry += 24) {
      ctx.fillRect(x + 5, ry, 2.5, 2.5);
      ctx.fillRect(x + 121, ry, 2.5, 2.5);
    }
  }

  // Warm rust & oil streaks
  for (let i = 0; i < 55; i++) {
    const x = hash2(i, 41.2) * size;
    const y = hash2(i, 53.6) * size;
    const r = 12 + hash2(i, 61.9) * 44;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, rustColor + '68');
    grad.addColorStop(1, rustColor + '00');
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Emissive micro-grid texture for distant Iterator underbellies & megastructure trenches
 * (gives colossal background monoliths faint glowing maintenance lights in the mist).
 */
export function createMegastructureLightsTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, size, size);

  for (let y = 8; y < size; y += 12) {
    const rowActive = hash2(y, 9.2) > 0.35;
    if (!rowActive) continue;
    for (let x = 6; x < size; x += 8) {
      const p = hash2(x * 3.1, y * 7.7);
      if (p > 0.76) {
        ctx.fillStyle = p > 0.93 ? '#5eead4' : '#e8a85a';
        ctx.globalAlpha = 0.35 + hash2(x, y) * 0.65;
        ctx.fillRect(x, y, 4, 2);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Intricate Rain World circular Karma / Semantic Axis glyph emblem.
 */
export function createIteratorGlyphTexture(glowHex = '#5eead4') {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);
  const cx = size / 2;
  const cy = size / 2;

  ctx.strokeStyle = glowHex;
  ctx.shadowColor = glowHex;
  ctx.shadowBlur = 18;
  ctx.lineWidth = 7;

  // Outer Karma double ring with tick marks
  ctx.beginPath();
  ctx.arc(cx, cy, 196, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 174, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 174, cy + Math.sin(a) * 174);
    ctx.lineTo(cx + Math.cos(a) * 196, cy + Math.sin(a) * 196);
    ctx.stroke();
  }

  // Inner concentric ring & Rain World geometric circuit motifs
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 114, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx, cy - 196);
  ctx.lineTo(cx, cy + 196);
  ctx.moveTo(cx - 196, cy);
  ctx.lineTo(cx + 196, cy);
  ctx.stroke();

  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 114);
  ctx.lineTo(cx + 114, cy);
  ctx.lineTo(cx, cy + 114);
  ctx.lineTo(cx - 114, cy);
  ctx.closePath();
  ctx.stroke();

  // Four satellite nodes + center core
  ctx.fillStyle = glowHex;
  [
    [0, 0, 16],
    [0, -114, 9],
    [114, 0, 9],
    [0, 114, 9],
    [-114, 0, 9],
  ].forEach(([ox, oy, rad]) => {
    ctx.beginPath();
    ctx.arc(cx + ox, cy + oy, rad, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Soft radial glow sprite for bloom-friendly halos, mist, and spores.
 */
export function createSoftGlowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;

  const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
  grad.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  grad.addColorStop(0.22, 'rgba(255,255,255,0.68)');
  grad.addColorStop(0.55, 'rgba(255,255,255,0.18)');
  grad.addColorStop(1.0, 'rgba(255,255,255,0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
