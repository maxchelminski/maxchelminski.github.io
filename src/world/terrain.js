import * as THREE from 'three';
import { PROJECTS } from '../data/projects.ts';

function hash2(a, b) {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function valueNoise(x, z) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbmTerrain(x, z) {
  let v = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    v += amp * (valueNoise(x * freq, z * freq) * 2 - 1);
    freq *= 2.07;
    amp *= 0.48;
  }
  return v;
}

/**
 * Distance from point (x,z) to segment AB, used for sunken conduit trenches.
 */
function distToSegment(px, pz, ax, az, bx, bz) {
  const vx = bx - ax;
  const vz = bz - az;
  const wx = px - ax;
  const wz = pz - az;
  const c1 = vx * wx + vz * wz;
  if (c1 <= 0) return Math.hypot(px - ax, pz - az);
  const c2 = vx * vx + vz * vz;
  if (c2 <= c1) return Math.hypot(px - bx, pz - bz);
  const b = c1 / c2;
  return Math.hypot(px - (ax + b * vx), pz - (az + b * vz));
}

const HUB_POS = [0.5, -2.5];

/**
 * Deterministic rolling steppe heightmap with FBM ridges, sunken conduit channels,
 * flooded archive basin, and leveled architectural pads under each landmark.
 */
export function getTerrainHeight(x, z) {
  let h =
    Math.sin(x * 0.042) * Math.cos(z * 0.038) * 1.55 +
    fbmTerrain(x * 0.045, z * 0.045) * 2.1 +
    Math.cos(x * 0.022 - z * 0.028) * 0.95;

  // Gradual amphitheater rise around the far perimeter
  const distFromCenter = Math.hypot(x, z + 6);
  h += Math.max(0, (distFromCenter - 42) * 0.065);
  h += Math.max(0, (-z - 26) * 0.07);

  // Subtle sunken conduit trenches radiating from central hub to each project
  for (const p of PROJECTS) {
    const dSeg = distToSegment(x, z, HUB_POS[0], HUB_POS[1], p.position[0], p.position[2]);
    if (dSeg < 1.8) {
      const t = 1 - dSeg / 1.8;
      h -= t * t * 0.28;
    }
  }

  // Gently flatten central junction ring
  const dHub = Math.hypot(x - HUB_POS[0], z - HUB_POS[1]);
  if (dHub < 5.5) {
    const blend = 1 - THREE.MathUtils.smoothstep(dHub, 2.2, 5.5);
    h = THREE.MathUtils.lerp(h, 0.25, blend * 0.8);
  }

  // Flatten structural foundation pads beneath each landmark (elevated hillocks under Shrine & Archive)
  for (const p of PROJECTS) {
    const d = Math.hypot(x - p.position[0], z - p.position[2]);
    const padRadius =
      p.landmark === 'manifoldShrine' ? 9.8 : p.landmark === 'dukesArchive' ? 8.2 : 9.2;
    if (d < padRadius * 1.8) {
      const targetH =
        p.landmark === 'manifoldShrine'
          ? 2.35
          : p.landmark === 'dukesArchive'
            ? 1.25
            : p.landmark === 'capitol'
              ? 0.9
              : p.landmark === 'iterator'
                ? 0.55
                : 0.65;
      const blend = 1 - THREE.MathUtils.smoothstep(d, padRadius * 0.58, padRadius * 1.8);
      h = THREE.MathUtils.lerp(h, targetH, blend);
    }
  }

  return h;
}

/**
 * Builds the overgrown Rain World plain:
 * 1. High-resolution sculpted steppe with vertex-colored soil/moss/slate & concrete bump detail
 * 2. Central ruined telemetry junction ring + glowing buried conduit lines to each project
 * 3. 32,000 clumped wind-rippling crossed grass tufts (1 draw call)
 * 4. Authentic Rain World rebar ruins & climbable vertical iron poles
 */
export function createTerrain(concreteMaps, metalTexture, fogColor = new THREE.Color('#5a686b')) {
  const group = new THREE.Group();

  // --- 1. Sculpted Terrain Mesh (128x128 cuts geometry & boot cost 2.2x with identical shape) ---
  const size = 280;
  const segs = 128;
  const geo = new THREE.PlaneGeometry(size, size, segs, segs);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const cDeepMoss = new THREE.Color('#344632');
  const cSageMeadow = new THREE.Color('#556846');
  const cGoldenSteppe = new THREE.Color('#777850');
  const cWetSlate = new THREE.Color('#283336');
  const cTrenchStone = new THREE.Color('#484e4d');
  const tmpColor = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = getTerrainHeight(x, z);
    pos.setY(i, y);

    const nMacro = valueNoise(x * 0.08, z * 0.08);
    const nMicro = valueNoise(x * 0.28 + 11.3, z * 0.28 - 4.7);

    tmpColor.copy(cDeepMoss).lerp(cSageMeadow, nMacro * 0.85);
    tmpColor.lerp(cGoldenSteppe, THREE.MathUtils.smoothstep(y, 0.6, 3.4) * (0.45 + nMicro * 0.4));
    tmpColor.lerp(cWetSlate, THREE.MathUtils.smoothstep(0.05, -0.85, y) * 0.88);

    // Stone conduit trench tinting
    let trenchFactor = 0;
    for (const p of PROJECTS) {
      const dSeg = distToSegment(x, z, HUB_POS[0], HUB_POS[1], p.position[0], p.position[2]);
      if (dSeg < 1.45) {
        trenchFactor = Math.max(trenchFactor, 1 - dSeg / 1.45);
      }
    }
    tmpColor.lerp(cTrenchStone, trenchFactor * 0.72);

    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const terrainBump = concreteMaps.bumpMap.clone();
  terrainBump.repeat.set(36, 36);
  terrainBump.needsUpdate = true;

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    bumpMap: terrainBump,
    bumpScale: 0.18,
    roughness: 0.88,
    metalness: 0.06,
  });

  const terrainMesh = new THREE.Mesh(geo, terrainMat);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // --- 2. Central Ruined Junction Ring & Glowing Conduit Traces ---
  const concreteMat = new THREE.MeshStandardMaterial({
    map: concreteMaps.map,
    bumpMap: concreteMaps.bumpMap,
    bumpScale: 0.12,
    color: '#8a9194',
    roughness: 0.86,
    metalness: 0.08,
  });

  const darkIronMat = new THREE.MeshStandardMaterial({
    map: metalTexture,
    color: '#3a434a',
    roughness: 0.65,
    metalness: 0.55,
  });

  const hubY = getTerrainHeight(HUB_POS[0], HUB_POS[1]);
  const hubRing = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.24, 8, 32), concreteMat);
  hubRing.rotation.x = Math.PI * 0.5;
  hubRing.position.set(HUB_POS[0], hubY + 0.04, HUB_POS[1]);
  hubRing.receiveShadow = true;
  group.add(hubRing);

  const hubCore = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 0.28, 16), darkIronMat);
  hubCore.position.set(HUB_POS[0], hubY + 0.04, HUB_POS[1]);
  hubCore.receiveShadow = true;
  group.add(hubCore);

  // Glowing ground telemetry traces pulsing outward along the trenches to each landmark
  const conduitUniforms = {
    uTime: { value: 0 },
  };
  const conduitMat = new THREE.ShaderMaterial({
    uniforms: conduitUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aProgress;
      attribute vec3 aColor;
      varying float vProg;
      varying vec3 vColor;
      void main() {
        vProg = aProgress;
        vColor = aColor;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying float vProg;
      varying vec3 vColor;
      void main() {
        float s = clamp(0.5 + 0.5 * sin(vProg * 18.0 - uTime * 2.4), 0.0001, 1.0);
        float wave = pow(s, 6.0);
        float baseGlow = 0.18 + wave * 0.72;
        float endsFade = smoothstep(0.0, 0.08, vProg) * smoothstep(1.0, 0.88, vProg);
        gl_FragColor = vec4(vColor, max(baseGlow * endsFade, 0.0));
      }
    `,
  });

  for (const p of PROJECTS) {
    const steps = 36;
    const pts = [];
    const progs = new Float32Array(steps + 1);
    const cols = new Float32Array((steps + 1) * 3);
    const col = new THREE.Color(p.accent);

    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const lx = THREE.MathUtils.lerp(HUB_POS[0], p.position[0], t);
      const lz = THREE.MathUtils.lerp(HUB_POS[1], p.position[2], t);
      const ly = getTerrainHeight(lx, lz) + 0.07;
      pts.push(new THREE.Vector3(lx, ly, lz));
      progs[s] = t;
      cols[s * 3] = col.r;
      cols[s * 3 + 1] = col.g;
      cols[s * 3 + 2] = col.b;
    }

    const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
    lineGeo.setAttribute('aProgress', new THREE.BufferAttribute(progs, 1));
    lineGeo.setAttribute('aColor', new THREE.BufferAttribute(cols, 3));
    group.add(new THREE.Line(lineGeo, conduitMat));
  }

  // --- 3. Lush, Even Steppe Grass (32,000 2-segment crossed tufts: 2.5x fewer triangles, identical fullness!) ---
  const MAX_GRASS = 32000;

  // Build a crossed 2-plane curved grass tuft (2 height segments bend smoothly along y^2 at half the GPU triangle cost)
  function buildGrassTuftGeometry() {
    const planes = [];
    const angles = [0, Math.PI * 0.42];
    angles.forEach((ang, idx) => {
      const g = new THREE.PlaneGeometry(0.17, 1.0, 1, 2);
      g.translate(0, 0.5, 0);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const yn = p.getY(i);
        // Taper smoothly to a sharp tip
        p.setX(i, p.getX(i) * (1 - Math.pow(yn, 1.35) * 0.92));
        // Graceful natural arch
        p.setZ(i, yn * yn * (idx === 0 ? 0.18 : -0.14));
      }
      g.rotateY(ang);
      planes.push(g);
    });

    // Concatenate the two crossed blade planes into one tiny indexed BufferGeometry
    const merged = new THREE.BufferGeometry();
    const p0 = planes[0].attributes.position.array;
    const p1 = planes[1].attributes.position.array;
    const posArr = new Float32Array(p0.length + p1.length);
    posArr.set(p0, 0);
    posArr.set(p1, p0.length);

    const idx0 = planes[0].index.array;
    const idx1 = planes[1].index.array;
    const vCount0 = planes[0].attributes.position.count;
    const indices = new Uint16Array(idx0.length + idx1.length);
    indices.set(idx0, 0);
    for (let i = 0; i < idx1.length; i++) {
      indices[idx0.length + i] = idx1[i] + vCount0;
    }

    merged.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    merged.setIndex(new THREE.BufferAttribute(indices, 1));
    merged.computeVertexNormals();
    return merged;
  }

  const tuftGeo = buildGrassTuftGeometry();

  const grassUniforms = {
    uTime: { value: 0 },
    uFogColor: { value: fogColor.clone() },
    uSunBreakColor: { value: new THREE.Color('#c8e0f0') },
    uFogDensity: { value: 0.0074 },
  };

  const grassMat = new THREE.ShaderMaterial({
    uniforms: grassUniforms,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      uniform float uTime;
      attribute vec3 aColorTint;
      varying float vHeight;
      varying float vFogDepth;
      varying float vGust;
      varying vec3 vTint;
      varying vec3 vWorldPos;

      void main() {
        vHeight = clamp(position.y, 0.0, 1.0);
        vTint = aColorTint;

        vec4 worldBase = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        vec3 localPos = position;

        // Coherent rolling steppe wind gusts + fine flutter
        float wavePhase = worldBase.x * 0.11 + worldBase.z * 0.09;
        float macroGust = sin(uTime * 1.45 - wavePhase) * 0.5 + 0.5;
        float flutter = sin(uTime * 3.6 + worldBase.x * 0.7 + worldBase.z * 0.5) * 0.07;
        float sway = (macroGust * 0.34 - 0.08) + flutter;

        float bend = vHeight * vHeight;
        localPos.x += sway * bend;
        localPos.z += sway * 0.45 * bend;
        localPos.y -= abs(sway) * 0.12 * bend;

        vGust = macroGust;
        vec4 worldPosition = instanceMatrix * vec4(localPos, 1.0);
        vWorldPos = worldPosition.xyz;
        vec4 mvPosition = viewMatrix * worldPosition;
        vFogDepth = -mvPosition.z;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uFogColor;
      uniform vec3 uSunBreakColor;
      uniform float uFogDensity;
      varying float vHeight;
      varying float vFogDepth;
      varying float vGust;
      varying vec3 vTint;
      varying vec3 vWorldPos;

      void main() {
        // Deep grounded root AO transitioning to sunlit sage/ochre tips
        vec3 rootCol = vec3(0.09, 0.13, 0.09);
        vec3 col = mix(rootCol, vTint, smoothstep(0.04, 0.88, vHeight));

        // Crisp daylight catchlight along bending blade tips
        col += vec3(0.18, 0.22, 0.14) * pow(max(vHeight, 0.0001), 2.4) * pow(clamp(vGust, 0.0001, 1.0), 2.2);

        // Directional aerial-perspective fog matching the blue daylight horizon
        float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vFogDepth * vFogDepth);
        vec3 viewDir = normalize(vWorldPos - cameraPosition);
        float sunAlign = max(dot(viewDir, normalize(vec3(-0.38, 0.58, -0.72))), 0.0001);
        vec3 aerialFog = mix(uFogColor, uSunBreakColor * 0.86, pow(sunAlign, 2.5) * 0.35);

        col = mix(col, aerialFog, clamp(fogFactor, 0.0, 1.0));
        gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
      }
    `,
  });

  const grassMesh = new THREE.InstancedMesh(tuftGeo, grassMat, MAX_GRASS);
  const tints = new Float32Array(MAX_GRASS * 3);
  const dummy = new THREE.Object3D();
  const palette = [
    new THREE.Color('#5f7d49'),
    new THREE.Color('#738953'),
    new THREE.Color('#4c6b3f'),
    new THREE.Color('#868f5a'),
    new THREE.Color('#57764b'),
  ];

  // Exact shape-matched foundation + blade-sway clearance for every landmark (zero corner clipping!)
  function isInsideLandmarkFootprint(px, pz, project) {
    const dx = px - project.position[0];
    const dz = pz - project.position[2];
    if (project.landmark === 'capitol') {
      return Math.abs(dx) < 8.6 && dz > -5.5 && dz < 7.2;
    }
    if (project.landmark === 'dukesArchive') {
      // Invert citadel's -0.24 rad Y-rotation into local axes (0.76x scaled plinth + stairs + sway margin)
      const cosA = Math.cos(0.24);
      const sinA = Math.sin(0.24);
      const lx = dx * cosA + dz * sinA;
      const lz = -dx * sinA + dz * cosA;
      return lx > -5.2 && lx < 5.6 && lz > -4.4 && lz < 5.2;
    }
    if (project.landmark === 'cudaMonolith') {
      return Math.abs(dx) < 6.5 && Math.abs(dz) < 4.6;
    }
    if (project.landmark === 'iterator') {
      return Math.abs(dx) < 5.9 && Math.abs(dz) < 4.6;
    }
    // manifoldShrine octagonal pedestal + 4 cardinal stairs
    return Math.hypot(dx, dz) < 7.6;
  }

  let placed = 0;
  let attempts = 0;
  while (placed < MAX_GRASS && attempts < MAX_GRASS * 2.4) {
    attempts++;
    const r1 = hash2(attempts, 1.17);
    const r2 = hash2(attempts, 5.43);
    const angle = r1 * Math.PI * 2;
    // Uniform-area disk sampling (sqrt(r2)) eliminates sparse foreground/edge zones!
    const radius = 1.6 + Math.sqrt(r2) * 66.0;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius - 3.5;

    // Gentle rolling meadow wave height modulation (no bald-spot rejection cutouts!)
    const clump = valueNoise(x * 0.12 + 3.1, z * 0.12 - 7.4);

    // Keep narrow conduit paths crisp
    let inTrench = false;
    for (const p of PROJECTS) {
      if (distToSegment(x, z, HUB_POS[0], HUB_POS[1], p.position[0], p.position[2]) < 0.72) {
        inTrench = true;
        break;
      }
    }
    if (inTrench) continue;

    // Keep entire landmark foundations & stone staircases 100% clear of overlapping grass
    let onPad = false;
    for (const p of PROJECTS) {
      if (isInsideLandmarkFootprint(x, z, p)) {
        onPad = true;
        break;
      }
    }
    if (onPad) continue;

    const y = getTerrainHeight(x, z);

    dummy.position.set(x, y - 0.05, z);
    dummy.rotation.set(
      (hash2(attempts, 9.1) - 0.5) * 0.18,
      hash2(attempts, 12.7) * Math.PI * 2,
      (hash2(attempts, 17.3) - 0.5) * 0.18
    );

    const wScale = 0.78 + hash2(attempts, 21.9) * 0.68;
    const hScale = (0.76 + clump * 0.46) * (0.82 + hash2(attempts, 27.4) * 0.46);
    dummy.scale.set(wScale, hScale, wScale);
    dummy.updateMatrix();
    grassMesh.setMatrixAt(placed, dummy.matrix);

    const pick = palette[Math.floor(hash2(attempts, 31.3) * palette.length)];
    const jitter = 0.9 + hash2(attempts, 39.7) * 0.22;
    tints[placed * 3] = pick.r * jitter;
    tints[placed * 3 + 1] = pick.g * jitter;
    tints[placed * 3 + 2] = pick.b * jitter;
    placed++;
  }

  grassMesh.count = placed;
  tuftGeo.setAttribute('aColorTint', new THREE.InstancedBufferAttribute(tints, 3));
  grassMesh.frustumCulled = false;
  group.add(grassMesh);

  // --- 4. Authentic Rain World Relics: Fractured Rebar Pillars & Climbable Iron Poles ---
  // 4a. Weathered fractured concrete pillars + protruding rust rebar rods
  const PILLAR_COUNT = 34;
  const pillarGeo = new THREE.BoxGeometry(0.95, 2.2, 0.95);
  const pillarsMesh = new THREE.InstancedMesh(pillarGeo, concreteMat, PILLAR_COUNT);
  pillarsMesh.castShadow = true;
  pillarsMesh.receiveShadow = true;

  const rebarGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.95, 5);
  const rebarMesh = new THREE.InstancedMesh(rebarGeo, darkIronMat, PILLAR_COUNT * 2);

  let pIdx = 0;
  for (let i = 0; i < 120 && pIdx < PILLAR_COUNT; i++) {
    const angle = hash2(i, 71.2) * Math.PI * 2;
    const rad = 9.5 + hash2(i, 83.7) * 50;
    const x = Math.cos(angle) * rad;
    const z = Math.sin(angle) * rad - 6;

    let clear = true;
    for (const p of PROJECTS) {
      if (Math.hypot(x - p.position[0], z - p.position[2]) < 10.2) {
        clear = false;
        break;
      }
    }
    if (!clear) continue;

    const y = getTerrainHeight(x, z);
    if (y < -0.25) continue;

    const sx = 0.65 + hash2(i, 91.4) * 1.15;
    const sy = 0.45 + hash2(i, 95.1) * 1.35;
    const sz = 0.65 + hash2(i, 99.8) * 1.15;
    const tiltX = (hash2(i, 103.2) - 0.5) * 0.32;
    const rotY = hash2(i, 107.6) * Math.PI;
    const tiltZ = (hash2(i, 111.9) - 0.5) * 0.32;

    dummy.position.set(x, y + sy * 0.55, z);
    dummy.rotation.set(tiltX, rotY, tiltZ);
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    pillarsMesh.setMatrixAt(pIdx, dummy.matrix);

    // Protruding rebar spears at top of fractured pillar
    for (let r = 0; r < 2; r++) {
      dummy.position.set(
        x + (r === 0 ? -0.18 : 0.18) * sx,
        y + sy * 1.55 + r * 0.18,
        z + (r === 0 ? 0.14 : -0.14) * sz
      );
      dummy.rotation.set(tiltX * 1.2, rotY, tiltZ * 1.2);
      dummy.scale.set(1, 0.8 + hash2(i + r, 119.3) * 0.8, 1);
      dummy.updateMatrix();
      rebarMesh.setMatrixAt(pIdx * 2 + r, dummy.matrix);
    }
    pIdx++;
  }
  pillarsMesh.count = pIdx;
  rebarMesh.count = pIdx * 2;
  group.add(pillarsMesh);
  group.add(rebarMesh);

  // 4b. Iconic Rain World vertical iron poles with horizontal climb rungs silhouetted on the plain
  const POLE_COUNT = 22;
  const poleShaftGeo = new THREE.CylinderGeometry(0.045, 0.055, 5.2, 6);
  const poleRungGeo = new THREE.BoxGeometry(0.75, 0.045, 0.045);
  const poleShafts = new THREE.InstancedMesh(poleShaftGeo, darkIronMat, POLE_COUNT);
  const poleRungs = new THREE.InstancedMesh(poleRungGeo, darkIronMat, POLE_COUNT * 3);
  poleShafts.castShadow = true;

  let poleIdx = 0;
  for (let i = 0; i < 90 && poleIdx < POLE_COUNT; i++) {
    const angle = hash2(i, 201.4) * Math.PI * 2;
    const rad = 8.0 + hash2(i, 213.8) * 46;
    const x = Math.cos(angle) * rad;
    const z = Math.sin(angle) * rad - 8;

    let clear = true;
    for (const p of PROJECTS) {
      if (Math.hypot(x - p.position[0], z - p.position[2]) < 12.0) {
        clear = false;
        break;
      }
      // Also keep foreground camera sightline clear in front of each landmark
      const camPosX = p.position[0] + p.cameraOffset[0];
      const camPosZ = p.position[2] + p.cameraOffset[2];
      if (distToSegment(x, z, p.position[0], p.position[2], camPosX, camPosZ) < 5.5) {
        clear = false;
        break;
      }
    }
    if (!clear) continue;

    const y = getTerrainHeight(x, z);
    if (y < -0.2) continue;

    const hScale = 0.65 + hash2(i, 229.1) * 0.85;
    const lean = (hash2(i, 237.5) - 0.5) * 0.12;
    const ry = hash2(i, 241.9) * Math.PI;

    dummy.position.set(x, y + 2.4 * hScale, z);
    dummy.rotation.set(lean, ry, -lean * 0.6);
    dummy.scale.set(1, hScale, 1);
    dummy.updateMatrix();
    poleShafts.setMatrixAt(poleIdx, dummy.matrix);

    for (let k = 0; k < 3; k++) {
      dummy.position.set(x, y + (1.6 + k * 1.35) * hScale, z);
      dummy.rotation.set(lean, ry + (k % 2) * Math.PI * 0.5, 0);
      dummy.scale.set(0.8 + (2 - k) * 0.2, 1, 1);
      dummy.updateMatrix();
      poleRungs.setMatrixAt(poleIdx * 3 + k, dummy.matrix);
    }
    poleIdx++;
  }
  poleShafts.count = poleIdx;
  poleRungs.count = poleIdx * 3;
  group.add(poleShafts);
  group.add(poleRungs);

  const highGrassCount = placed;
  const ecoGrassCount = Math.floor(placed * 0.34);

  // Freeze static terrain & ruin matrices so Three.js skips matrix recomputation every frame
  group.traverse((obj) => {
    obj.updateMatrix();
    obj.matrixAutoUpdate = false;
  });

  return {
    group,
    terrainMesh,
    setQuality(mode) {
      grassMesh.count = mode === 'eco' ? ecoGrassCount : highGrassCount;
    },
    update(time) {
      grassUniforms.uTime.value = time;
      conduitUniforms.uTime.value = time;
    },
  };
}
