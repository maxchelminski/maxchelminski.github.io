import * as THREE from 'three';
import { getTerrainHeight } from './terrain.js';

function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Procedural sun-bleached concrete skyscraper / apartment facade texture with dark hollow
 * window grids, floor spandrel bands, weathered rain streaks, and subtle mossy stains
 * (evoking NieR: Automata's daylight City Ruins).
 */
function createRuinedFacadeTexture(baseHex = '#a6aeb0', windowCols = 6, windowRows = 12) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle weathered concrete panel streaks & mossy patches
  for (let i = 0; i < 140; i++) {
    const x = hash(i * 3.1) * 512;
    const y = hash(i * 7.3) * 512;
    const w = 12 + hash(i * 11.7) * 44;
    const h = 24 + hash(i * 17.9) * 110;
    ctx.fillStyle =
      i % 5 === 0
        ? 'rgba(74, 102, 62, 0.14)'
        : i % 2 === 0
          ? 'rgba(255, 255, 255, 0.06)'
          : 'rgba(30, 38, 42, 0.08)';
    ctx.fillRect(x, y, w, h);
  }

  const cellW = 512 / windowCols;
  const cellH = 512 / windowRows;

  // Floor spandrel shadow lines
  ctx.fillStyle = 'rgba(36, 44, 48, 0.22)';
  for (let r = 0; r < windowRows; r++) {
    ctx.fillRect(0, r * cellH, 512, 3);
  }

  // Hollow dark ruined window apertures (with occasional intact dusty glass or mossy sill)
  for (let r = 0; r < windowRows; r++) {
    for (let c = 0; c < windowCols; c++) {
      const seed = r * 31 + c * 17;
      const padX = cellW * 0.2;
      const padY = cellH * 0.22;
      const wx = c * cellW + padX;
      const wy = r * cellH + padY;
      const ww = cellW - padX * 2;
      const wh = cellH - padY * 1.8;

      const variant = hash(seed * 4.7);
      if (variant < 0.12) {
        // Blown-out double-wide dark cavity
        ctx.fillStyle = '#1f282d';
        ctx.fillRect(wx - padX * 0.4, wy, ww + padX * 0.8, wh * 1.06);
      } else if (variant < 0.84) {
        // Standard hollow ruined window bay
        ctx.fillStyle = '#273238';
        ctx.fillRect(wx, wy, ww, wh);
        ctx.fillStyle = 'rgba(15, 20, 24, 0.55)';
        ctx.fillRect(wx, wy, ww, wh * 0.28);
      } else {
        // Dusty pale sky-reflecting remaining pane
        ctx.fillStyle = '#5c727e';
        ctx.fillRect(wx, wy, ww, wh);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

/**
 * NieR: Automata–inspired Overgrown City Ruins + subtle distant Rain World horizon lore:
 * 1. Seamless Overgrown Perimeter Treeline & Low-Rise Ruins (r ~ 55..70): dense woodland groves,
 *    bush thickets, mossy terrace slabs, and low-rise storefronts overlapping the outer grass belt
 *    so zero bare terrain edge ever peeks through.
 * 2. Varied Multi-Archetype City Ruins Skyline (r ~ 68..116):
 *    - Sun-bleached pale concrete high-rise & mid-rise office/apartment towers with hollow window grids
 *    - Signature tilted / leaning collapsed skyscrapers & exposed floor-slab ruins
 *    - Podium + setback residential complexes, twin skybridge-linked towers, cylindrical modernist
 *      rotundas, and delicate open-frame steel radio towers
 *    - Rooftop trees and cascading green foliage shelves draping down broken facades
 * 3. Broken Elevated Urban Expressway Overpass with collapsed tilted ramp slabs & overgrown moss.
 */
export function createMegastructures(concreteMaps, metalTexture) {
  const group = new THREE.Group();

  const paleFacadeTex = createRuinedFacadeTexture('#aeb5b4', 6, 12);
  const midFacadeTex = createRuinedFacadeTexture('#889295', 8, 11);
  const lowRiseFacadeTex = createRuinedFacadeTexture('#9ea7a6', 6, 4);

  const paleBuildingMat = new THREE.MeshStandardMaterial({
    map: paleFacadeTex,
    bumpMap: concreteMaps.bumpMap,
    bumpScale: 0.05,
    color: '#d4dad8',
    roughness: 0.82,
    metalness: 0.06,
  });

  const midBuildingMat = new THREE.MeshStandardMaterial({
    map: midFacadeTex,
    bumpMap: concreteMaps.bumpMap,
    bumpScale: 0.06,
    color: '#b6c0c2',
    roughness: 0.85,
    metalness: 0.08,
  });

  const lowRiseMat = new THREE.MeshStandardMaterial({
    map: lowRiseFacadeTex,
    bumpMap: concreteMaps.bumpMap,
    bumpScale: 0.05,
    color: '#c6cecc',
    roughness: 0.84,
    metalness: 0.06,
  });

  const weatheredConcreteMat = new THREE.MeshStandardMaterial({
    map: concreteMaps.map,
    bumpMap: concreteMaps.bumpMap,
    bumpScale: 0.08,
    color: '#9aa3a4',
    roughness: 0.88,
    metalness: 0.08,
  });

  const darkSteelMat = new THREE.MeshStandardMaterial({
    map: metalTexture,
    color: '#3d4951',
    roughness: 0.72,
    metalness: 0.45,
  });

  const trunkMat = new THREE.MeshStandardMaterial({
    color: '#4b443b',
    roughness: 0.92,
    metalness: 0.02,
  });

  const foliageMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.84,
    metalness: 0.02,
    flatShading: true,
  });

  const cableMat = new THREE.LineBasicMaterial({
    color: '#2f3b42',
    transparent: true,
    opacity: 0.55,
  });

  const dummy = new THREE.Object3D();

  // Instanced batch buckets
  const paleBoxes = [];
  const midBoxes = [];
  const lowRiseBoxes = [];
  const concreteBoxes = [];
  const cylBuildings = [];
  const steelBoxes = [];
  const trunks = [];
  const canopies = []; // { matrix, color }

  const foliagePalette = [
    new THREE.Color('#4f7341'),
    new THREE.Color('#63864d'),
    new THREE.Color('#3f6137'),
    new THREE.Color('#759356'),
    new THREE.Color('#486a40'),
  ];

  function pushMat(bucket, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
    dummy.position.set(x, y, z);
    dummy.rotation.set(rx, ry, rz);
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    bucket.push(dummy.matrix.clone());
  }

  function pushFoliage(x, y, z, rxScale, ryScale, rzScale, seed) {
    dummy.position.set(x, y, z);
    dummy.rotation.set(hash(seed * 1.7) * 0.5, hash(seed * 3.1) * Math.PI * 2, hash(seed * 5.3) * 0.5);
    dummy.scale.set(rxScale, ryScale, rzScale);
    dummy.updateMatrix();
    const base = foliagePalette[Math.floor(hash(seed * 11.3) * foliagePalette.length)];
    const tint = base.clone().multiplyScalar(0.9 + hash(seed * 17.7) * 0.22);
    canopies.push({ matrix: dummy.matrix.clone(), color: tint });
  }

  function addTree(x, y, z, scale, seed) {
    const trunkH = 2.4 * scale;
    pushMat(trunks, x, y + trunkH * 0.45, z, 0.22 * scale, trunkH, 0.22 * scale);
    // Multi-lobe organic tree crown (3 overlapping faceted foliage puffs)
    pushFoliage(x, y + trunkH + 0.85 * scale, z, 1.55 * scale, 1.25 * scale, 1.5 * scale, seed);
    pushFoliage(
      x + 0.65 * scale,
      y + trunkH + 0.45 * scale,
      z + 0.4 * scale,
      1.15 * scale,
      0.95 * scale,
      1.15 * scale,
      seed + 7.1
    );
    pushFoliage(
      x - 0.55 * scale,
      y + trunkH + 0.55 * scale,
      z - 0.35 * scale,
      1.1 * scale,
      1.0 * scale,
      1.1 * scale,
      seed + 13.7
    );
  }

  function addCatenary(p1, p2, sag = 3.6) {
    const pts = [];
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const v = new THREE.Vector3().lerpVectors(p1, p2, t);
      v.y -= Math.sin(t * Math.PI) * sag;
      pts.push(v);
    }
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), cableMat));
  }

  // ============================================================================
  // 1. SEAMLESS OVERGROWN TREELINE & LOW-RISE RUINS HIDING THE PLAIN EDGE (r ~ 55..71)
  //    Spans 245° around the meadow (-0.48 to PI + 0.48) so zero bare grass boundary peeks through!
  // ============================================================================
  const CENTER_Z = -3.5;
  const ARC_MIN = -0.48;
  const ARC_SPAN = Math.PI + 0.96;

  // 1A. 115 Perimeter Woodland Trees & Low Shrub Thickets rooted inside the outer grass belt
  const TREE_COUNT = 115;
  for (let i = 0; i < TREE_COUNT; i++) {
    const t = (i + hash(i * 2.3) * 0.8) / TREE_COUNT;
    const theta = ARC_MIN + t * ARC_SPAN;
    const r = 55.5 + hash(i * 9.1) * 14.5;
    const tx = Math.cos(theta) * r;
    const tz = -Math.sin(theta) * r + CENTER_Z;
    const gy = getTerrainHeight(tx, tz);
    const s = 0.85 + hash(i * 14.7) * 1.15;
    addTree(tx, gy - 0.15, tz, s, i * 19.3);

    // Low undergrowth bush mound at the base to seal ground silhouette gaps
    if (i % 2 === 0) {
      pushFoliage(
        tx + (hash(i * 4.1) - 0.5) * 2.6,
        gy + 0.65 * s,
        tz + (hash(i * 6.7) - 0.5) * 2.6,
        1.7 * s,
        0.95 * s,
        1.6 * s,
        i * 29.1
      );
    }
  }

  // 1B. 56 Overlapping Low-Rise Ruined Storefronts, Retaining Terraces & Toppled Slabs (r ~ 61..71)
  const EDGE_BUILDINGS = 56;
  for (let i = 0; i < EDGE_BUILDINGS; i++) {
    const t = i / (EDGE_BUILDINGS - 1);
    const theta = ARC_MIN + t * ARC_SPAN;
    const r = 62.0 + (i % 2) * 3.8 + (hash(i * 5.7) - 0.5) * 2.6;
    const bx = Math.cos(theta) * r;
    const bz = -Math.sin(theta) * r + CENTER_Z;
    const gy = getTerrainHeight(bx, bz);
    const faceY = theta - Math.PI * 0.5 + (hash(i * 8.3) - 0.5) * 0.35;

    const w = 6.2 + hash(i * 12.1) * 4.8;
    const d = 4.6 + hash(i * 15.9) * 3.6;
    const h = 4.8 + hash(i * 21.4) * 7.2;
    const lean = i % 6 === 2 ? (hash(i * 27.3) - 0.5) * 0.18 : 0;

    const bucket = i % 3 === 2 ? concreteBoxes : lowRiseBoxes;
    pushMat(bucket, bx, gy + h * 0.42 - 0.4, bz, w, h, d, 0, faceY, lean);

    // Exposed concrete roof slab / parapet overhang + cascading greenery on most edge ruins
    pushMat(concreteBoxes, bx, gy + h * 0.85 - 0.3, bz, w * 1.05, 0.38, d * 1.05, 0, faceY, lean);
    if (i % 2 === 0) {
      pushFoliage(
        bx * 0.985,
        gy + h * 0.86,
        bz * 0.985,
        w * 0.34,
        1.15,
        d * 0.34,
        i * 41.7
      );
    }
  }

  // ============================================================================
  // 2. DENSE NIER: AUTOMATA MULTI-ARCHETYPE CITY RUINS SKYLINE (r ~ 73..118)
  //    2 Staggered Urban Rings: Mid-City District (r ~ 74..92) & High-Rise Skyline (r ~ 94..118)
  // ============================================================================
  const CITY_TOWERS = 68;
  for (let i = 0; i < CITY_TOWERS; i++) {
    const isOuterRing = i >= 34;
    const localIdx = isOuterRing ? i - 34 : i;
    const ringCount = 34;
    const t = (localIdx + (isOuterRing ? 0.5 : 0)) / ringCount;
    const theta = -0.4 + t * (Math.PI + 0.8);
    const r = (isOuterRing ? 96 : 76) + hash(i * 7.9) * 16;
    const cx = Math.cos(theta) * r;
    const cz = -Math.sin(theta) * r + CENTER_Z;
    const gy = getTerrainHeight(cx, cz);
    // Align roughly to an orthogonal city street grid with slight organic variance
    const gridYaw = (Math.floor(hash(i * 11.1) * 4) * Math.PI) / 4 + (hash(i * 3.7) - 0.5) * 0.14;

    const archetype = i % 6;
    const w = 7.2 + hash(i * 17.3) * 6.8;
    const d = 6.2 + hash(i * 23.9) * 5.8;
    const h = (isOuterRing ? 18.0 : 12.5) + hash(i * 29.7) * (isOuterRing ? 20.0 : 14.0);
    const matBucket = i % 2 === 0 ? paleBoxes : midBoxes;

    if (archetype === 0) {
      // Archetype A: Classic Curtain-Wall Office High-Rise + Penthouse Core + Rooftop Tree
      pushMat(matBucket, cx, gy + h * 0.45 - 1.0, cz, w, h, d, 0, gridYaw, 0);
      pushMat(concreteBoxes, cx, gy + h * 0.92 - 0.8, cz, w * 0.55, 2.6, d * 0.55, 0, gridYaw, 0);
      addTree(cx + 0.8, gy + h * 0.9 - 1.0, cz, 1.05, i * 53.1);
      // Hanging moss / ivy shelf cascading partway down the front facade
      pushFoliage(cx * 0.97, gy + h * 0.62, cz * 0.97, w * 0.36, 1.8, 1.4, i * 61.3);
    } else if (archetype === 1) {
      // Archetype B: Signature NieR Leaning / Propped Collapsed Skyscraper!
      const tiltDir = i % 4 === 1 ? 1 : -1;
      const tiltAngle = tiltDir * (0.11 + hash(i * 31.1) * 0.09);
      pushMat(matBucket, cx, gy + h * 0.42 - 1.2, cz, w * 0.92, h, d * 0.92, 0.04, gridYaw, tiltAngle);
      // Exposed broken upper floor slabs jutting out of the sheared top
      for (let f = 0; f < 3; f++) {
        pushMat(
          concreteBoxes,
          cx + tiltDir * (1.2 + f * 0.35),
          gy + h * (0.78 + f * 0.06) - 1.2,
          cz,
          w * (0.88 - f * 0.14),
          0.32,
          d * 0.85,
          0.04,
          gridYaw,
          tiltAngle
        );
      }
      pushFoliage(cx, gy + h * 0.84 - 1.0, cz, w * 0.4, 1.3, d * 0.4, i * 67.9);
    } else if (archetype === 2) {
      // Archetype C: Wide Commercial Podium + Offset Slender Residential Setback Tower
      const podH = h * 0.42;
      pushMat(lowRiseBoxes, cx, gy + podH * 0.45 - 0.8, cz, w * 1.45, podH, d * 1.25, 0, gridYaw, 0);
      // Greenery terrace garden over the podium roof
      pushFoliage(cx - w * 0.32, gy + podH * 0.92 - 0.6, cz, w * 0.42, 1.25, d * 0.45, i * 71.3);
      pushMat(
        paleBoxes,
        cx + w * 0.25,
        gy + h * 0.52 - 0.8,
        cz,
        w * 0.78,
        h * 1.05,
        d * 0.78,
        0,
        gridYaw,
        0
      );
    } else if (archetype === 3) {
      // Archetype D: Twin Skybridge-Linked Office Towers
      const sep = w * 0.68;
      const dx = Math.cos(gridYaw) * sep;
      const dz = -Math.sin(gridYaw) * sep;
      pushMat(paleBoxes, cx - dx, gy + h * 0.45 - 1.0, cz - dz, w * 0.72, h, d * 0.82, 0, gridYaw, 0);
      pushMat(
        midBoxes,
        cx + dx,
        gy + h * 0.41 - 1.0,
        cz + dz,
        w * 0.72,
        h * 0.88,
        d * 0.82,
        0,
        gridYaw,
        0
      );
      // Enclosed pedestrian skybridge spanning between the twin towers + hanging moss
      pushMat(concreteBoxes, cx, gy + h * 0.58, cz, sep * 2.0, 1.35, 2.2, 0, gridYaw, -0.04);
      pushFoliage(cx, gy + h * 0.58 + 0.7, cz, 1.8, 0.95, 1.4, i * 79.1);
    } else if (archetype === 4) {
      // Archetype E: Modernist Cylindrical / Faceted Hotel & Observatory Rotunda Tower
      const rad = Math.min(w, d) * 0.48;
      pushMat(cylBuildings, cx, gy + h * 0.45 - 1.0, cz, rad, h * 0.94, rad, 0, gridYaw, 0);
      pushMat(
        cylBuildings,
        cx,
        gy + h * 0.94 - 0.8,
        cz,
        rad * 0.68,
        2.4,
        rad * 0.68,
        0,
        gridYaw,
        0
      );
      addTree(cx, gy + h * 0.98 - 0.6, cz, 0.95, i * 83.7);
    } else {
      // Archetype F: Stepped Brutalist Civic / Archive Megablock with Cascading Terrace Trees
      pushMat(concreteBoxes, cx, gy + h * 0.32 - 0.8, cz, w * 1.3, h * 0.64, d * 1.15, 0, gridYaw, 0);
      pushMat(paleBoxes, cx, gy + h * 0.62 - 0.8, cz, w * 0.92, h * 0.52, d * 0.85, 0, gridYaw, 0);
      pushMat(steelBoxes, cx, gy + h * 0.94, cz, 0.18, 6.5, 0.18, 0, 0, 0);
      addTree(cx - w * 0.35, gy + h * 0.62 - 0.8, cz + 0.8, 1.1, i * 89.3);
    }
  }

  // 2B. Two Delicate Open-Lattice Radio / Communications Towers (NieR / Tokyo-Tower filigree!)
  [
    [-64, -76, 36],
    [72, -72, 33],
  ].forEach(([rx, rz, towerH]) => {
    const gy = getTerrainHeight(rx, rz);
    const tiers = 7;
    const tierH = towerH / tiers;
    for (let t = 0; t < tiers; t++) {
      const y0 = gy + t * tierH;
      const spread = THREE.MathUtils.lerp(4.2, 0.7, t / tiers);
      // 4 open perimeter horizontal girders (not a solid plate)
      for (let e = 0; e < 4; e++) {
        const ea = (e / 4) * Math.PI * 2;
        pushMat(
          steelBoxes,
          rx + Math.cos(ea) * spread * Math.SQRT1_2,
          y0 + tierH,
          rz + Math.sin(ea) * spread * Math.SQRT1_2,
          spread * Math.SQRT2,
          0.2,
          0.2,
          0,
          -ea + Math.PI * 0.5,
          0
        );
      }
      // 4 corner lattice legs
      for (let c = 0; c < 4; c++) {
        const a = (c / 4) * Math.PI * 2 + Math.PI * 0.25;
        pushMat(
          steelBoxes,
          rx + Math.cos(a) * spread,
          y0 + tierH * 0.5,
          rz + Math.sin(a) * spread,
          0.26,
          tierH * 1.04,
          0.26,
          -Math.sin(a) * 0.08,
          0,
          Math.cos(a) * 0.08
        );
      }
    }
    pushMat(steelBoxes, rx, gy + towerH + 4.5, rz, 0.16, 9.0, 0.16);
  });

  // ============================================================================
  // 3. BROKEN ELEVATED URBAN EXPRESSWAY OVERPASS (With Tilted Collapsed Ramp & Overgrowth!)
  // ============================================================================
  const pierPositions = [
    [-86, -20],
    [-72, -34],
    [-56, -45],
    [-39, -48],
    [-22, -49],
    [14, -50],
    [32, -48],
    [50, -44],
    [68, -34],
    [84, -19],
  ];

  pierPositions.forEach(([px, pz], idx) => {
    const gy = getTerrainHeight(px, pz);
    const deckY = 13.6 + (idx % 2) * 0.5;
    const pierH = deckY - gy + 2.0;

    // Concrete T-head highway overpass pier + crash-barrier hammerhead
    pushMat(concreteBoxes, px, gy + pierH * 0.5 - 1.5, pz, 1.9, pierH, 2.8);
    pushMat(concreteBoxes, px, deckY - 0.65, pz, 4.8, 1.2, 4.4);

    // Highway light poles along the deck
    pushMat(steelBoxes, px - 1.5, deckY + 2.2, pz + 1.6, 0.11, 4.4, 0.11);

    if (idx < pierPositions.length - 1 && idx !== 4) {
      const [nx, nz] = pierPositions[idx + 1];
      const nextDeckY = 13.6 + ((idx + 1) % 2) * 0.5;
      const midY = (deckY + nextDeckY) * 0.5;
      const spanLen = Math.hypot(nx - px, nz - pz);
      const angle = -Math.atan2(nz - pz, nx - px);
      const mx = (px + nx) * 0.5;
      const mz = (pz + nz) * 0.5;

      // Wide multi-lane concrete highway box-girder deck + side concrete jersey barriers
      pushMat(concreteBoxes, mx, midY, mz, spanLen, 1.05, 3.8, 0, angle, 0);
      pushMat(paleBoxes, mx, midY + 0.68, mz + 1.65 * Math.cos(angle), spanLen, 0.42, 0.28, 0, angle, 0);

      // Clumps of greenery & vines reclaiming the abandoned expressway deck!
      if (idx % 2 === 1) {
        pushFoliage(mx, midY + 0.95, mz, 2.4, 1.05, 1.8, idx * 97.3);
      }
    }

    // Iconic NieR collapsed highway ramp slabs pitching diagonally down into the grass chasm!
    if (idx === 4 || idx === 5) {
      const dir = idx === 4 ? 1 : -1;
      pushMat(
        concreteBoxes,
        px + dir * 4.8,
        deckY - 2.3,
        pz,
        10.2,
        0.95,
        3.7,
        0,
        0,
        -dir * 0.42
      );
      pushFoliage(px + dir * 2.2, deckY + 0.6, pz, 2.1, 1.1, 1.8, idx * 113.1);
    }
  });

  // Sweeping powerlines / overgrown transmission cables linking highway piers & radio towers
  addCatenary(new THREE.Vector3(-64, 30, -76), new THREE.Vector3(-39, 14.5, -48), 4.8);
  addCatenary(new THREE.Vector3(-22, 14.2, -49), new THREE.Vector3(14, 14.4, -50), 4.2);
  addCatenary(new THREE.Vector3(32, 14.5, -48), new THREE.Vector3(72, 28, -72), 4.6);

  // Mount all instanced batches in ~7 draw calls!
  function mountBatch(matrices, geo, mat) {
    if (matrices.length === 0) return;
    const mesh = new THREE.InstancedMesh(geo, mat, matrices.length);
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  mountBatch(paleBoxes, new THREE.BoxGeometry(1, 1, 1), paleBuildingMat);
  mountBatch(midBoxes, new THREE.BoxGeometry(1, 1, 1), midBuildingMat);
  mountBatch(lowRiseBoxes, new THREE.BoxGeometry(1, 1, 1), lowRiseMat);
  mountBatch(concreteBoxes, new THREE.BoxGeometry(1, 1, 1), weatheredConcreteMat);
  mountBatch(cylBuildings, new THREE.CylinderGeometry(1, 1, 1, 14), paleBuildingMat);
  mountBatch(steelBoxes, new THREE.BoxGeometry(1, 1, 1), darkSteelMat);
  mountBatch(trunks, new THREE.CylinderGeometry(0.7, 1.0, 1, 6), trunkMat);

  if (canopies.length > 0) {
    const canopyMesh = new THREE.InstancedMesh(
      new THREE.DodecahedronGeometry(1, 1),
      foliageMat,
      canopies.length
    );
    canopies.forEach((item, idx) => {
      canopyMesh.setMatrixAt(idx, item.matrix);
      canopyMesh.setColorAt(idx, item.color);
    });
    canopyMesh.instanceMatrix.needsUpdate = true;
    canopyMesh.instanceColor.needsUpdate = true;
    canopyMesh.receiveShadow = true;
    group.add(canopyMesh);
  }

  // Freeze all static city-ruin matrices once so Three.js skips per-frame matrix updates
  group.traverse((obj) => {
    obj.updateMatrix();
    obj.matrixAutoUpdate = false;
  });

  return { group };
}
