import * as THREE from 'three';

/**
 * Builds the static high-DPI phosphor schematic backdrop for the Iterator's panoramic
 * Transformer forward-pass screen (drawn once at startup; zero per-frame Canvas2D cost).
 */
function createTransformerSchematicTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');

  // Deep phosphor CRT slate backdrop
  const bg = ctx.createLinearGradient(0, 0, 1024, 420);
  bg.addColorStop(0, '#071317');
  bg.addColorStop(0.5, '#0a1c21');
  bg.addColorStop(1, '#071418');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 420);

  // Subtle diagnostic grid
  ctx.strokeStyle = 'rgba(94, 234, 212, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 32; x < 1024; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 420);
    ctx.stroke();
  }
  for (let y = 30; y < 420; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Stage container boxes
  const stages = [
    { x: 34, y: 58, w: 120, h: 300, label: 'EMBED', sub: 'TOKENS', col: '#5eead4' },
    { x: 184, y: 58, w: 256, h: 300, label: 'SELF-ATTN', sub: 'CAUSAL Q·Kᵀ', col: '#5eead4' },
    { x: 470, y: 58, w: 204, h: 300, label: 'MLP / FFN', sub: 'RESIDUAL ×20', col: '#7cc7d8' },
    { x: 704, y: 46, w: 132, h: 312, label: 'L20 SAE', sub: '16K FEATURES ↑', col: '#f5b864' },
    { x: 864, y: 58, w: 126, h: 300, label: 'LOGITS', sub: 'SOFTMAX', col: '#5eead4' },
  ];

  ctx.font = '600 18px "IBM Plex Mono", monospace';
  stages.forEach((s) => {
    ctx.strokeStyle = s.col === '#f5b864' ? 'rgba(245, 184, 100, 0.45)' : 'rgba(94, 234, 212, 0.32)';
    ctx.lineWidth = 2;
    ctx.strokeRect(s.x, s.y, s.w, s.h);

    ctx.fillStyle = s.col;
    ctx.fillText(s.label, s.x + 8, s.y - 12);

    ctx.font = '500 13px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(216, 232, 228, 0.65)';
    ctx.fillText(s.sub, s.x + 10, s.y + s.h + 20);
    ctx.font = '600 18px "IBM Plex Mono", monospace';
  });

  // Residual stream backbone bus along bottom + inter-stage arrows
  ctx.strokeStyle = 'rgba(94, 234, 212, 0.36)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(94, 388);
  ctx.lineTo(918, 388);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.font = '500 13px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(94, 234, 212, 0.72)';
  ctx.fillText('RESIDUAL STREAM  x₀ ──► (+) ──► (+) ──► h₂₀', 270, 408);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Landmark 02: Gemma Semantic Axes
 * Rain World Iterator superstructure ("Can") hoisted on splayed hydraulic pylons,
 * featuring a large panoramic front Transformer forward-pass display (`TOKENS → CAUSAL ATTN →
 * MLP → L20 SAE → LOGITS`) that pipes sparse Layer-20 SAE activations straight up into the
 * floating 3D Formal ↔ Narrative separating hyperplane crystal manifold above the roof.
 */
export function createIteratorLandmark({ concreteMaps, metalTexture, glyphTexture, glowTexture }) {
  const root = new THREE.Group();

  const hullMat = new THREE.MeshStandardMaterial({
    map: metalTexture,
    color: '#6b7982',
    roughness: 0.66,
    metalness: 0.44,
  });

  const armorPlateMat = new THREE.MeshStandardMaterial({
    map: concreteMaps.map,
    bumpMap: concreteMaps.bumpMap,
    bumpScale: 0.08,
    color: '#8c9498',
    roughness: 0.8,
    metalness: 0.16,
  });

  const darkSteelMat = new THREE.MeshStandardMaterial({
    map: metalTexture,
    color: '#2e3840',
    roughness: 0.58,
    metalness: 0.58,
  });

  const cyanStripMat = new THREE.MeshStandardMaterial({
    color: '#183838',
    emissive: new THREE.Color('#5eead4'),
    emissiveIntensity: 1.45,
    roughness: 0.3,
  });

  const amberStripMat = new THREE.MeshStandardMaterial({
    color: '#382918',
    emissive: new THREE.Color('#f5a855'),
    emissiveIntensity: 1.35,
    roughness: 0.3,
  });

  const dummy = new THREE.Object3D();

  // --- 1. Heavy Splayed Pylon Legs, Hydraulic Collars & X-Braced Understructure ---
  const legHeight = 8.6;
  const legGeo = new THREE.BoxGeometry(1.18, legHeight, 1.28);
  const collarGeo = new THREE.BoxGeometry(1.48, 0.9, 1.58);
  const legCoords = [
    [-3.6, -2.35, 0.075, -0.05],
    [3.6, -2.35, -0.075, -0.05],
    [-3.6, 2.35, 0.075, 0.05],
    [3.6, 2.35, -0.075, 0.05],
  ];

  legCoords.forEach(([lx, lz, rz, rx]) => {
    const leg = new THREE.Mesh(legGeo, armorPlateMat);
    leg.position.set(lx, legHeight * 0.5 - 0.25, lz);
    leg.rotation.set(rx, 0, rz);
    leg.castShadow = true;
    leg.receiveShadow = true;
    root.add(leg);

    const collar = new THREE.Mesh(collarGeo, darkSteelMat);
    collar.position.set(lx * 1.03, 3.6, lz * 1.03);
    collar.rotation.set(rx, 0, rz);
    collar.castShadow = true;
    root.add(collar);

    const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.55, 0.72, 8), darkSteelMat);
    pad.position.set(lx * 1.09, 0.15, lz * 1.09);
    pad.receiveShadow = true;
    root.add(pad);
  });

  [-2.35, 2.35].forEach((tz) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.45, 0.48), darkSteelMat);
    beam.position.set(0, 5.2, tz);
    root.add(beam);

    [-1, 1].forEach((dir) => {
      const diag = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.24, 0.28), darkSteelMat);
      diag.position.set(0, 3.8, tz);
      diag.rotation.z = dir * 0.34;
      root.add(diag);
    });
  });

  for (let i = -1; i <= 1; i++) {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.48, 1.9, 10), darkSteelMat);
    pod.position.set(i * 1.9, 7.25, 0);
    root.add(pod);
  }

  const cableMat = new THREE.LineBasicMaterial({ color: '#1b242a' });
  for (let i = 0; i < 8; i++) {
    const x1 = -2.9 + i * 0.84;
    const pts = [];
    for (let s = 0; s <= 12; s++) {
      const t = s / 12;
      const y = 7.75 - t * 5.6 - Math.sin(t * Math.PI) * 1.25;
      const z = -1.8 + t * 3.6 + Math.sin(i * 1.9) * 0.65;
      pts.push(new THREE.Vector3(x1 + Math.sin(t * Math.PI) * 0.35, y, z));
    }
    root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), cableMat));
  }

  // --- 2. Brutalist Iterator Superstructure ("Can") Framing Large Front Viewport ---
  const lowerSkirt = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.78, 6.8), darkSteelMat);
  lowerSkirt.position.set(0, 8.05, 0);
  lowerSkirt.castShadow = true;
  root.add(lowerSkirt);

  const mainHull = new THREE.Mesh(new THREE.BoxGeometry(9.4, 3.85, 6.3), hullMat);
  mainHull.position.set(0, 10.25, -0.15);
  mainHull.castShadow = true;
  mainHull.receiveShadow = true;
  root.add(mainHull);

  const upperCrown = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.65, 6.9), armorPlateMat);
  upperCrown.position.set(0, 12.42, 0);
  upperCrown.castShadow = true;
  upperCrown.receiveShadow = true;
  root.add(upperCrown);

  // Flanking radiator cooling fins on left & right hull sides
  const FIN_COUNT = 12;
  const finGeo = new THREE.BoxGeometry(0.24, 3.3, 0.92);
  const finsMesh = new THREE.InstancedMesh(finGeo, darkSteelMat, FIN_COUNT);
  for (let i = 0; i < FIN_COUNT; i++) {
    const side = i < 6 ? -1 : 1;
    const localIdx = i % 6;
    dummy.position.set(side * 4.78, 10.25, -2.55 + localIdx * 0.96);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    finsMesh.setMatrixAt(i, dummy.matrix);
  }
  root.add(finsMesh);

  // Move Iterator Karma sigil cleanly onto the left armored flank so front face hosts the panoramic screen
  const glyphPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 2.5),
    new THREE.MeshBasicMaterial({
      map: glyphTexture,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  glyphPlate.rotation.y = -Math.PI * 0.5;
  glyphPlate.position.set(-4.95, 10.25, 0.1);
  root.add(glyphPlate);

  // Rooftop exhaust stacks & comms antennae
  [
    [-3.5, -1.8, 1.35, 0.48],
    [-2.4, -2.1, 1.05, 0.38],
  ].forEach(([sx, sz, sh, sr]) => {
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(sr * 0.85, sr, sh, 12), darkSteelMat);
    stack.position.set(sx, 12.75 + sh * 0.5, sz);
    stack.castShadow = true;
    root.add(stack);
  });

  [
    [-3.9, -2.3, 4.4],
    [4.1, -2.3, 4.8],
    [3.8, 1.8, 2.6],
  ].forEach(([ax, az, ah]) => {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.11, ah, 6), darkSteelMat);
    mast.position.set(ax, 12.7 + ah * 0.5, az);
    root.add(mast);
  });

  // --- 3. Large Panoramic Front Transformer Architecture Screen (7.6 × 3.16) ---
  const screenCenter = new THREE.Vector3(0, 10.25, 3.06);
  const screenW = 7.45;
  const screenH = 3.06;

  // Armored bezel framing the wide front screen
  [
    [0, screenH * 0.5 + 0.13, screenW + 0.52, 0.26],
    [0, -screenH * 0.5 - 0.13, screenW + 0.52, 0.26],
  ].forEach(([ox, oy, w, h]) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.36), darkSteelMat);
    bar.position.set(screenCenter.x + ox, screenCenter.y + oy, 3.16);
    root.add(bar);
  });
  [-screenW * 0.5 - 0.13, screenW * 0.5 + 0.13].forEach((ox) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.26, screenH + 0.52, 0.36), darkSteelMat);
    col.position.set(screenCenter.x + ox, screenCenter.y, 3.16);
    root.add(col);
  });

  const browStrip = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.08, 0.1), cyanStripMat);
  browStrip.position.set(0, 12.02, 3.35);
  root.add(browStrip);

  const sillStrip = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.07, 0.1), amberStripMat);
  sillStrip.position.set(0, 8.48, 3.35);
  root.add(sillStrip);

  // Static high-DPI schematic screen plane
  const schematicTex = createTransformerSchematicTexture();
  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(screenW, screenH),
    new THREE.MeshBasicMaterial({ map: schematicTex })
  );
  screenMesh.position.copy(screenCenter);
  root.add(screenMesh);

  // Screen-local group for 60fps 3D animated Transformer architecture blocks (z slightly proud of screen)
  const tfGroup = new THREE.Group();
  tfGroup.position.set(screenCenter.x, screenCenter.y, screenCenter.z + 0.055);
  root.add(tfGroup);

  // Sweeping vertical forward-pass wave cursor across the screen
  const scanBarMat = new THREE.MeshBasicMaterial({
    color: '#7efce8',
    transparent: true,
    opacity: 0.26,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const scanBar = new THREE.Mesh(new THREE.PlaneGeometry(0.22, screenH - 0.25), scanBarMat);
  tfGroup.add(scanBar);

  // 3A. Input Token Embedding blocks (5 tokens stacked on left: x = -3.02)
  const NUM_TOKENS = 5;
  const tokenY = (idx) => 0.78 - idx * 0.39;

  // 3B. Lower-triangular 5×5 Causal Self-Attention Matrix (x = -1.95..-1.05) + 4 Head nodes (x = -0.82)
  // 3C. Stacked MLP / Residual activation nodes (2 columns at x = -0.05 (d_ff=7) and x = +0.62 (d_model=5))
  // 3D. Layer 20 Sparse Autoencoder Dictionary (10 sparse feature slots at x = +1.76)
  // 3E. Output Logit Softmax Bars (6 horizontal probability bars anchored at x = +2.68)
  const blockNodes = [];
  // Stage 0: 5 Token embeddings
  for (let t = 0; t < NUM_TOKENS; t++) {
    blockNodes.push({ kind: 'embed', idx: t, x: -3.02, y: tokenY(t), w: 0.56, h: 0.24 });
  }
  // Stage 1: 5×5 Causal Attention Triangle (15 lower-triangular cells: row >= col)
  for (let r = 0; r < NUM_TOKENS; r++) {
    for (let c = 0; c <= r; c++) {
      blockNodes.push({
        kind: 'attnCell',
        row: r,
        col: c,
        x: -2.02 + c * 0.24,
        y: 0.72 - r * 0.28,
        w: 0.2,
        h: 0.22,
      });
    }
  }
  // Stage 1b: 4 Multi-Head Attention output projections
  for (let h = 0; h < 4; h++) {
    blockNodes.push({ kind: 'head', idx: h, x: -0.78, y: 0.66 - h * 0.44, w: 0.24, h: 0.28 });
  }
  // Stage 2: MLP hidden expansion (7 GeLU units) + residual projection (5 units)
  for (let m = 0; m < 7; m++) {
    blockNodes.push({ kind: 'mlpHidden', idx: m, x: -0.06, y: 0.82 - m * 0.27, w: 0.24, h: 0.18 });
  }
  for (let r = 0; r < NUM_TOKENS; r++) {
    blockNodes.push({ kind: 'mlpOut', idx: r, x: 0.62, y: tokenY(r), w: 0.26, h: 0.22 });
  }
  // Stage 3: Layer 20 SAE Sparse Feature Dictionary (10 slots — mostly dark, 2-3 sparse active!)
  for (let f = 0; f < 10; f++) {
    blockNodes.push({ kind: 'sae', idx: f, x: 1.75, y: 0.88 - f * 0.195, w: 0.54, h: 0.13 });
  }
  // Stage 4: 6 Next-Token Output Logit bars (left-aligned at x = 2.56)
  for (let l = 0; l < 6; l++) {
    blockNodes.push({ kind: 'logit', idx: l, x: 2.56, y: 0.78 - l * 0.31, w: 0.72, h: 0.19 });
  }

  const nodeGeo = new THREE.BoxGeometry(1, 1, 0.06);
  const nodeMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const nodesMesh = new THREE.InstancedMesh(nodeGeo, nodeMat, blockNodes.length);
  tfGroup.add(nodesMesh);

  // Attention & MLP forward wiring lines connecting Embed -> Causal Matrix -> Heads -> MLP -> SAE -> Logits
  const wirePoints = [];
  for (let t = 0; t < NUM_TOKENS; t++) {
    wirePoints.push(new THREE.Vector3(-2.72, tokenY(t), -0.01));
    wirePoints.push(new THREE.Vector3(-2.14, 0.72 - t * 0.28, -0.01));
  }
  for (let h = 0; h < 4; h++) {
    const hy = 0.66 - h * 0.44;
    for (let m = 0; m < 7; m += 2) {
      wirePoints.push(new THREE.Vector3(-0.65, hy, -0.01));
      wirePoints.push(new THREE.Vector3(-0.19, 0.82 - m * 0.27, -0.01));
    }
  }
  for (let r = 0; r < NUM_TOKENS; r++) {
    wirePoints.push(new THREE.Vector3(0.76, tokenY(r), -0.01));
    wirePoints.push(new THREE.Vector3(1.46, 0.7 - r * 0.34, -0.01));
    wirePoints.push(new THREE.Vector3(2.04, 0.7 - r * 0.34, -0.01));
    wirePoints.push(new THREE.Vector3(2.54, 0.78 - r * 0.31, -0.01));
  }
  const wireMat = new THREE.LineBasicMaterial({
    color: '#5eead4',
    transparent: true,
    opacity: 0.24,
  });
  tfGroup.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(wirePoints), wireMat));

  // Physical SAE tap conduit rising from the L20 SAE column on the screen straight up into the roof manifold!
  const tapX = 1.75;
  const tapPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.09, 2.35, 8),
    darkSteelMat
  );
  tapPipe.position.set(tapX, 13.05, 2.55);
  tapPipe.rotation.x = -0.36;
  root.add(tapPipe);

  const tapPulseMat = new THREE.MeshBasicMaterial({ color: '#ffcf7a' });
  const tapPulse = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), tapPulseMat);
  root.add(tapPulse);

  const screenLight = new THREE.PointLight('#5eead4', 1.8, 18, 1.4);
  screenLight.position.set(0, 10.6, 4.6);
  root.add(screenLight);

  // --- 4. 3D Formal ↔ Narrative Semantic Axis Manifold & Separating Hyperplane ---
  const manifoldGroup = new THREE.Group();
  manifoldGroup.position.set(-0.15, 16.55, 0.35);
  root.add(manifoldGroup);

  const reticleRing1 = new THREE.Mesh(
    new THREE.TorusGeometry(3.25, 0.012, 8, 64),
    new THREE.MeshBasicMaterial({ color: '#5eead4', transparent: true, opacity: 0.22 })
  );
  manifoldGroup.add(reticleRing1);
  const reticleRing2 = reticleRing1.clone();
  reticleRing2.rotation.x = Math.PI * 0.5;
  manifoldGroup.add(reticleRing2);

  function makeAxisSpear(dir, colorHex) {
    const g = new THREE.Group();
    g.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          dir.clone().multiplyScalar(-3.35),
          dir.clone().multiplyScalar(3.35),
        ]),
        new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.78 })
      )
    );
    const tipMat = new THREE.MeshBasicMaterial({ color: colorHex });
    const tipGeo = new THREE.ConeGeometry(0.075, 0.24, 8);
    const coneA = new THREE.Mesh(tipGeo, tipMat);
    coneA.position.copy(dir).multiplyScalar(3.35);
    coneA.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    g.add(coneA);

    const coneB = new THREE.Mesh(tipGeo, tipMat);
    coneB.position.copy(dir).multiplyScalar(-3.35);
    coneB.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().negate());
    g.add(coneB);
    return g;
  }
  manifoldGroup.add(makeAxisSpear(new THREE.Vector3(1, 0, 0), '#5eead4'));
  manifoldGroup.add(makeAxisSpear(new THREE.Vector3(0, 1, 0), '#f5b864'));
  manifoldGroup.add(makeAxisSpear(new THREE.Vector3(0, 0, 1), '#a7b8c9'));

  const axisNormal = new THREE.Vector3(1, 0.15, 0.08).normalize();
  const planeGroup = new THREE.Group();
  planeGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), axisNormal);
  manifoldGroup.add(planeGroup);

  const hyperUniforms = {
    uTime: { value: 0 },
    uEmphasis: { value: 0.3 },
  };
  const hyperPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 4.3),
    new THREE.ShaderMaterial({
      uniforms: hyperUniforms,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uEmphasis;
        varying vec2 vUv;
        void main() {
          vec2 p = vUv - 0.5;
          vec2 grid = abs(fract(vUv * 8.0 - 0.5) - 0.5) / 0.035;
          float line = 1.0 - min(min(grid.x, grid.y), 1.0);
          float border = smoothstep(0.45, 0.495, max(abs(p.x), abs(p.y)));
          float scanWave = clamp(0.5 + 0.5 * sin(vUv.y * 12.0 - uTime * 2.2), 0.0001, 1.0);
          float scan = pow(scanWave, 5.0) * 0.14;
          float alpha = (0.06 + line * 0.16 + border * 0.55 + scan) * (0.55 + uEmphasis * 0.65);
          vec3 col = mix(vec3(0.32, 0.92, 0.84), vec3(0.85, 1.0, 0.97), border + line * 0.5);
          gl_FragColor = vec4(max(col, vec3(0.0)), max(alpha, 0.0));
        }
      `,
    })
  );
  planeGroup.add(hyperPlane);

  const TOKEN_COUNT = 220;
  const tokenMesh = new THREE.InstancedMesh(
    new THREE.OctahedronGeometry(0.082, 0),
    new THREE.MeshBasicMaterial({ color: '#ffffff' }),
    TOKEN_COUNT
  );
  manifoldGroup.add(tokenMesh);

  const tokens = [];
  for (let i = 0; i < TOKEN_COUNT; i++) {
    const u = ((i * 73) % 1000) / 1000;
    const v = ((i * 197) % 1000) / 1000;
    const w = ((i * 353) % 1000) / 1000;
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const r = 0.55 + Math.pow(w, 0.55) * 2.45;
    tokens.push({
      base: new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta) * 1.15,
        r * Math.cos(phi) * 0.82,
        r * Math.sin(phi) * Math.sin(theta) * 0.98
      ),
      phase: i * 0.77,
    });
  }

  const PROJ_COUNT = 36;
  const projPositions = new Float32Array(PROJ_COUNT * 2 * 3);
  const projGeo = new THREE.BufferGeometry();
  projGeo.setAttribute('position', new THREE.BufferAttribute(projPositions, 3));
  const projLines = new THREE.LineSegments(
    projGeo,
    new THREE.LineBasicMaterial({
      color: '#c8fff5',
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  manifoldGroup.add(projLines);

  // --- 5. Batched Roof Exhaust Steam Plumes ---
  const STEAM_COUNT = 28;
  const steamPos = new Float32Array(STEAM_COUNT * 3);
  const steamParticles = [];
  for (let i = 0; i < STEAM_COUNT; i++) {
    steamParticles.push({
      ventX: i % 2 === 0 ? -3.5 : -2.4,
      ventZ: i % 2 === 0 ? -1.8 : -2.1,
      life: i / STEAM_COUNT,
      speed: 0.14 + (i % 5) * 0.024,
    });
  }
  const steamGeo = new THREE.BufferGeometry();
  steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3));
  root.add(
    new THREE.Points(
      steamGeo,
      new THREE.PointsMaterial({
        map: glowTexture,
        color: '#cedbd8',
        size: 2.5,
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
      })
    )
  );

  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 19.5, 9.0),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.set(0, 9.6, 0);
  root.add(hitMesh);

  const poleAAnchor = new THREE.Object3D();
  const poleBAnchor = new THREE.Object3D();
  poleAAnchor.position.copy(axisNormal).multiplyScalar(3.35);
  poleBAnchor.position.copy(axisNormal).multiplyScalar(-3.35);
  manifoldGroup.add(poleAAnchor, poleBAnchor);

  const worldA = new THREE.Vector3();
  const worldB = new THREE.Vector3();
  const axisAnchorsResult = [
    { label: 'FORMAL', worldPos: worldA, color: '#5eead4' },
    { label: 'NARRATIVE', worldPos: worldB, color: '#f5a35a' },
  ];

  const posVec = new THREE.Vector3();
  const tmpColor = new THREE.Color();
  const cDim = new THREE.Color('#132c33');
  const cCyan = new THREE.Color('#64ffea');
  const cAmber = new THREE.Color('#ffb062');
  const cNeutral = new THREE.Color('#e2ece9');

  return {
    root,
    hitMesh,
    setMode() {},
    getAxisAnchors() {
      poleAAnchor.getWorldPosition(worldA);
      poleBAnchor.getWorldPosition(worldB);
      return axisAnchorsResult;
    },
    update(time, dt, { hovered, focused }) {
      const clampedDt = Math.min(dt, 0.05);
      const emphasis = focused ? 1.0 : hovered ? 0.65 : 0.34;

      screenLight.intensity = THREE.MathUtils.lerp(
        screenLight.intensity,
        1.25 + emphasis * 2.4,
        clampedDt * 5
      );
      wireMat.opacity = 0.18 + emphasis * 0.24;

      // Forward-pass cycle across Transformer stages: phase in [0, 1) every 3.6s
      const passIndex = Math.floor(time / 3.6);
      const passPhase = (time / 3.6) % 1;
      const waveX = -3.45 + passPhase * 6.9;
      scanBar.position.set(waveX, -0.04, 0.04);
      scanBarMat.opacity = (0.14 + emphasis * 0.22) * Math.sin(passPhase * Math.PI);

      // Update every Transformer architecture block based on forward-pass wave & step semantics
      for (let i = 0; i < blockNodes.length; i++) {
        const n = blockNodes[i];
        const distWave = Math.max(0, 1 - Math.abs(waveX - n.x) * 0.95);
        let sx = n.w;
        let sy = n.h;
        let ox = n.x;

        if (n.kind === 'embed') {
          const pulse = Math.max(distWave, passPhase > 0.05 ? 0.45 : 0.15);
          tmpColor.copy(cDim).lerp(cCyan, pulse);
        } else if (n.kind === 'attnCell') {
          // Causal attention weight pattern shifting each token pass
          const rawW = 0.5 + 0.5 * Math.sin(passIndex * 1.9 + n.row * 1.7 - n.col * 2.3);
          const weight = n.row === n.col ? 0.55 + 0.45 * rawW : Math.pow(rawW, 1.8);
          const lit = passPhase >= 0.16 ? weight * (0.55 + distWave * 0.65) : 0.12;
          tmpColor.copy(cDim).lerp(n.row % 2 === 0 ? cCyan : cAmber, Math.min(lit, 1));
        } else if (n.kind === 'head') {
          const act = passPhase >= 0.3 ? 0.4 + distWave * 0.75 : 0.14;
          tmpColor.copy(cDim).lerp(n.idx % 2 === 0 ? cCyan : cAmber, Math.min(act, 1));
        } else if (n.kind === 'mlpHidden') {
          // Sparse GeLU activation pattern in FFN expansion
          const gate = Math.sin(passIndex * 2.4 + n.idx * 1.65) > -0.15 ? 1 : 0.12;
          const act = passPhase >= 0.44 ? gate * (0.48 + distWave * 0.65) : 0.1;
          tmpColor.copy(cDim).lerp(cCyan, Math.min(act, 1));
        } else if (n.kind === 'mlpOut') {
          const act = passPhase >= 0.54 ? 0.48 + distWave * 0.62 : 0.14;
          tmpColor.copy(cDim).lerp(cNeutral, Math.min(act * 0.85, 1));
        } else if (n.kind === 'sae') {
          // Layer 20 SAE: strictly sparse! Only 2-3 monosemantic features fire per forward pass
          const score = Math.sin(passIndex * 3.1 + n.idx * 2.17);
          const isActiveFeature = score > 0.58;
          const isFormalPole = n.idx < 5;
          if (isActiveFeature && passPhase >= 0.64) {
            tmpColor.copy(isFormalPole ? cCyan : cAmber).multiplyScalar(1.35);
            sx = n.w * (1.06 + distWave * 0.14);
          } else {
            tmpColor.copy(cDim).multiplyScalar(0.75);
          }
        } else {
          // Output softmax logit bars: left-aligned horizontal probability distribution
          const prevLogit = 0.16 + 0.84 * Math.pow(0.5 + 0.5 * Math.sin((passIndex - 1) * 2.3 + n.idx * 1.7), 2.6);
          const nextLogit = 0.16 + 0.84 * Math.pow(0.5 + 0.5 * Math.sin(passIndex * 2.3 + n.idx * 1.7), 2.6);
          const blend = THREE.MathUtils.smoothstep(passPhase, 0.78, 0.94);
          const prob = THREE.MathUtils.lerp(prevLogit, nextLogit, blend);
          sx = Math.max(0.08, n.w * prob);
          ox = n.x + sx * 0.5 - n.w * 0.36;
          tmpColor.copy(cDim).lerp(prob > 0.68 ? cCyan : cAmber, 0.35 + prob * 0.75);
        }

        dummy.position.set(ox, n.y, 0);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(sx, sy, 1);
        dummy.updateMatrix();
        nodesMesh.setMatrixAt(i, dummy.matrix);

        tmpColor.multiplyScalar(0.85 + emphasis * 0.38);
        nodesMesh.setColorAt(i, tmpColor);
      }
      nodesMesh.instanceMatrix.needsUpdate = true;
      nodesMesh.instanceColor.needsUpdate = true;

      // Animate SAE feature tap packet shooting up the conduit pipe into the roof manifold
      if (passPhase >= 0.68) {
        const tUp = (passPhase - 0.68) / 0.32;
        tapPulse.visible = true;
        tapPulse.position.set(
          THREE.MathUtils.lerp(tapX, -0.15, tUp),
          THREE.MathUtils.lerp(11.8, 15.6, tUp),
          THREE.MathUtils.lerp(3.02, 0.55, tUp)
        );
        tapPulse.scale.setScalar(0.75 + Math.sin(tUp * Math.PI) * 0.65);
        tapPulseMat.color.copy(passIndex % 2 === 0 ? cCyan : cAmber);
      } else {
        tapPulse.visible = false;
      }

      // Roof 3D Formal <-> Narrative separating hyperplane & 220 crystal features
      hyperUniforms.uTime.value = time;
      hyperUniforms.uEmphasis.value = emphasis;
      manifoldGroup.rotation.y = Math.sin(time * 0.22) * 0.26 + (focused ? time * 0.08 : 0);

      let projIdx = 0;
      for (let i = 0; i < TOKEN_COUNT; i++) {
        const tk = tokens[i];
        posVec.copy(tk.base);
        posVec.x += Math.sin(time * 0.75 + tk.phase) * 0.12;
        posVec.y += Math.cos(time * 0.9 + tk.phase * 1.2) * 0.12;

        const signedDist = posVec.dot(axisNormal);
        posVec.addScaledVector(axisNormal, Math.sign(signedDist) * (0.3 * emphasis));

        const s = (0.76 + Math.min(Math.abs(signedDist) * 0.28, 0.65)) * (0.86 + emphasis * 0.32);
        dummy.position.copy(posVec);
        dummy.rotation.set(time * 0.6 + tk.phase, time * 0.4, 0);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        tokenMesh.setMatrixAt(i, dummy.matrix);

        if (signedDist >= 0) {
          tmpColor.copy(cNeutral).lerp(cCyan, Math.min(signedDist * 0.75 + 0.22, 1));
        } else {
          tmpColor.copy(cNeutral).lerp(cAmber, Math.min(-signedDist * 0.75 + 0.22, 1));
        }
        tmpColor.multiplyScalar(1.25);
        tokenMesh.setColorAt(i, tmpColor);

        if (i % 6 === 0 && projIdx < PROJ_COUNT) {
          const o = projIdx * 6;
          projPositions[o] = posVec.x;
          projPositions[o + 1] = posVec.y;
          projPositions[o + 2] = posVec.z;
          projPositions[o + 3] = posVec.x - axisNormal.x * signedDist;
          projPositions[o + 4] = posVec.y - axisNormal.y * signedDist;
          projPositions[o + 5] = posVec.z - axisNormal.z * signedDist;
          projIdx++;
        }
      }
      tokenMesh.instanceMatrix.needsUpdate = true;
      tokenMesh.instanceColor.needsUpdate = true;
      projGeo.attributes.position.needsUpdate = true;
      projLines.material.opacity = focused ? 0.38 : 0.12;

      for (let i = 0; i < STEAM_COUNT; i++) {
        const st = steamParticles[i];
        st.life = (st.life + clampedDt * st.speed) % 1;
        const l = st.life;
        steamPos[i * 3] = st.ventX + l * 1.7 + Math.sin(time + l * 6) * 0.26;
        steamPos[i * 3 + 1] = 14.1 + l * 5.6;
        steamPos[i * 3 + 2] = st.ventZ + l * 0.48;
      }
      steamGeo.attributes.position.needsUpdate = true;
    },
  };
}
