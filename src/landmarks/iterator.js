import * as THREE from 'three';

/**
 * Landmark 02: Gemma Semantic Axes
 * Imposing Rain World Iterator superstructure ("Can") hoisted on splayed hydraulic/concrete pylons,
 * with a deep cutaway zero-gravity puppet chamber (umbilical arm + orbiting Neuron Flies) and a
 * custom Fresnel/grid shader separating hyperplane slicing a 220-crystal latent manifold.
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

    // Steel hydraulic joint collar mid-leg
    const collar = new THREE.Mesh(collarGeo, darkSteelMat);
    collar.position.set(lx * 1.03, 3.6, lz * 1.03);
    collar.rotation.set(rx, 0, rz);
    collar.castShadow = true;
    root.add(collar);

    // Octagonal blast footing anchored in the steppe
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.55, 0.72, 8), darkSteelMat);
    pad.position.set(lx * 1.09, 0.15, lz * 1.09);
    pad.receiveShadow = true;
    root.add(pad);
  });

  // Structural X-bracing trusses between front & rear legs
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

  // Underbelly reactor/cooling pods + swaying catenary umbilical conduits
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

  // --- 2. Multi-Tiered Brutalist Superstructure ("Can") ---
  // --- 2. Multi-Tiered Brutalist Superstructure ("Can") with True Cutaway Chamber Opening ---
  const lowerSkirt = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.78, 6.8), darkSteelMat);
  lowerSkirt.position.set(0, 8.05, 0);
  lowerSkirt.castShadow = true;
  root.add(lowerSkirt);

  // Build hull cleanly around the cutaway window (x: 0.28..3.82, y: 8.88..11.52, front z: 1.85..3.25)
  // so there is a real physical 3D opening into the zero-G puppet chamber!
  const hullLeft = new THREE.Mesh(new THREE.BoxGeometry(4.98, 3.85, 6.5), hullMat);
  hullLeft.position.set(-2.21, 10.25, 0);
  hullLeft.castShadow = true;
  hullLeft.receiveShadow = true;
  root.add(hullLeft);

  const hullRear = new THREE.Mesh(new THREE.BoxGeometry(4.42, 3.85, 5.1), hullMat);
  hullRear.position.set(2.49, 10.25, -0.7);
  hullRear.castShadow = true;
  hullRear.receiveShadow = true;
  root.add(hullRear);

  const hullRightPillar = new THREE.Mesh(new THREE.BoxGeometry(0.88, 3.85, 1.4), hullMat);
  hullRightPillar.position.set(4.26, 10.25, 2.55);
  hullRightPillar.castShadow = true;
  root.add(hullRightPillar);

  const hullTopLintel = new THREE.Mesh(new THREE.BoxGeometry(3.54, 0.66, 1.4), hullMat);
  hullTopLintel.position.set(2.05, 11.85, 2.55);
  hullTopLintel.castShadow = true;
  root.add(hullTopLintel);

  const hullBotSill = new THREE.Mesh(new THREE.BoxGeometry(3.54, 0.56, 1.4), hullMat);
  hullBotSill.position.set(2.05, 8.6, 2.55);
  hullBotSill.castShadow = true;
  root.add(hullBotSill);

  // Upper beveled concrete parapet slab
  const upperCrown = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.65, 6.9), armorPlateMat);
  upperCrown.position.set(0, 12.42, 0);
  upperCrown.castShadow = true;
  upperCrown.receiveShadow = true;
  root.add(upperCrown);

  // Flanking radiator louver banks (1 InstancedMesh for 16 heavy cooling fins)
  const FIN_COUNT = 16;
  const finGeo = new THREE.BoxGeometry(0.18, 3.3, 6.95);
  const finsMesh = new THREE.InstancedMesh(finGeo, darkSteelMat, FIN_COUNT);
  for (let i = 0; i < FIN_COUNT; i++) {
    const side = i < 8 ? -1 : 1;
    const localIdx = i % 8;
    // Leave front facade center clear for glyph & puppet chamber; concentrate fins on flanks & ribs
    const fx = side * (4.72 - (localIdx < 3 ? localIdx * 0.24 : 0));
    if (localIdx < 4) {
      dummy.position.set(side * 4.74, 10.25, -2.4 + localIdx * 1.6);
      dummy.scale.set(1.4, 1, 0.16);
    } else {
      dummy.position.set(-4.35 + (i - 4) * 0.78, 10.25, -3.32);
      dummy.scale.set(1, 1, 0.08);
    }
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    finsMesh.setMatrixAt(i, dummy.matrix);
  }
  root.add(finsMesh);

  // Glowing diagnostic telemetry strips along the superstructure brow
  const browStrip = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.09, 0.12), cyanStripMat);
  browStrip.position.set(0, 11.92, 3.28);
  root.add(browStrip);

  const lowerStrip = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 0.12), amberStripMat);
  lowerStrip.position.set(-2.3, 8.52, 3.28);
  root.add(lowerStrip);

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

  // Layered holographic Karma / Semantic Axis sigil mounted proud of the left front hull
  const glyphBacking = new THREE.Mesh(
    new THREE.CylinderGeometry(1.42, 1.48, 0.16, 28),
    darkSteelMat
  );
  glyphBacking.rotation.x = Math.PI * 0.5;
  glyphBacking.position.set(-2.35, 10.2, 3.28);
  root.add(glyphBacking);

  const glyphPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(2.75, 2.75),
    new THREE.MeshBasicMaterial({
      map: glyphTexture,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  glyphPlate.position.set(-2.35, 10.2, 3.42);
  root.add(glyphPlate);

  // --- 3. Deep Cutaway Zero-G Iterator Chamber, Umbilical Arm & Orbiting Neuron Flies ---
  const chamberCenter = new THREE.Vector3(2.05, 10.2, 2.55);

  // Illuminated chamber backplate with glowing Rain World memory-grid lines
  const chamberBack = new THREE.Mesh(
    new THREE.PlaneGeometry(3.48, 2.62),
    new THREE.ShaderMaterial({
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vec2 g = abs(fract(vUv * vec2(10.0, 8.0) - 0.5) - 0.5) / 0.04;
          float line = 1.0 - min(min(g.x, g.y), 1.0);
          float radial = 1.0 - length((vUv - 0.5) * 1.35);
          vec3 bg = mix(vec3(0.04, 0.12, 0.15), vec3(0.09, 0.28, 0.33), clamp(radial, 0.0, 1.0));
          vec3 col = bg + vec3(0.18, 0.62, 0.64) * line * 0.42;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  chamberBack.position.set(chamberCenter.x, chamberCenter.y, 1.9);
  root.add(chamberBack);

  // Heavy armored viewport bezel framing the cutaway chamber
  [
    [0, 1.36, 3.75, 0.22],
    [0, -1.36, 3.75, 0.22],
  ].forEach(([ox, oy, w, h]) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.42), darkSteelMat);
    bar.position.set(chamberCenter.x + ox, chamberCenter.y + oy, 3.28);
    root.add(bar);
  });
  [-1.82, 1.82].forEach((ox) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.94, 0.42), darkSteelMat);
    col.position.set(chamberCenter.x + ox, chamberCenter.y, 3.28);
    root.add(col);
  });

  // Curved mechanical umbilical crane descending from chamber ceiling to the puppet
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(chamberCenter.x - 0.65, chamberCenter.y + 1.28, chamberCenter.z - 0.35),
    new THREE.Vector3(chamberCenter.x - 0.45, chamberCenter.y + 0.65, chamberCenter.z - 0.15),
    new THREE.Vector3(chamberCenter.x - 0.08, chamberCenter.y + 0.25, chamberCenter.z + 0.18),
  ]);
  const umbilicalArm = new THREE.Mesh(
    new THREE.TubeGeometry(armCurve, 12, 0.055, 6, false),
    darkSteelMat
  );
  root.add(umbilicalArm);

  // Iterator puppet suspended in zero-G
  const puppetGroup = new THREE.Group();
  puppetGroup.position.set(chamberCenter.x, chamberCenter.y - 0.18, chamberCenter.z + 0.28);
  root.add(puppetGroup);

  const puppetCloak = new THREE.Mesh(
    new THREE.ConeGeometry(0.31, 0.82, 10),
    new THREE.MeshStandardMaterial({
      color: '#df7859',
      emissive: new THREE.Color('#8f3822'),
      emissiveIntensity: 0.65,
      roughness: 0.55,
    })
  );
  puppetGroup.add(puppetCloak);

  const puppetHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.175, 12, 12),
    new THREE.MeshBasicMaterial({ color: '#f2fffc' })
  );
  puppetHead.position.y = 0.52;
  puppetGroup.add(puppetHead);

  // Delicate Iterator antennae
  [-0.09, 0.09].forEach((ax, idx) => {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.26, 5), darkSteelMat);
    ant.position.set(ax, 0.72, 0);
    ant.rotation.z = idx === 0 ? 0.28 : -0.28;
    puppetGroup.add(ant);
  });

  const puppetHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.52, 0.018, 8, 36),
    new THREE.MeshBasicMaterial({ color: '#7af7e4' })
  );
  puppetHalo.position.y = 0.42;
  puppetGroup.add(puppetHalo);

  // Orbiting glowing Neuron Flies inside the chamber (1 Points draw call)
  const NEURON_COUNT = 10;
  const neuronPos = new Float32Array(NEURON_COUNT * 3);
  const neuronGeo = new THREE.BufferGeometry();
  neuronGeo.setAttribute('position', new THREE.BufferAttribute(neuronPos, 3));
  const neuronFlies = new THREE.Points(
    neuronGeo,
    new THREE.PointsMaterial({
      map: glowTexture,
      color: '#b8fff4',
      size: 0.34,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  root.add(neuronFlies);

  const chamberLight = new THREE.PointLight('#5eead4', 1.8, 18, 1.4);
  chamberLight.position.set(1.2, 11.4, 4.2);
  root.add(chamberLight);

  // --- 4. Interactive 3D Semantic Axis Manifold & Custom Shader Separating Hyperplane ---
  const manifoldGroup = new THREE.Group();
  manifoldGroup.position.set(-0.15, 16.55, 0.35);
  root.add(manifoldGroup);

  // Delicate spherical coordinate reticle framing the latent cloud
  const reticleRing1 = new THREE.Mesh(
    new THREE.TorusGeometry(3.25, 0.012, 8, 64),
    new THREE.MeshBasicMaterial({ color: '#5eead4', transparent: true, opacity: 0.22 })
  );
  manifoldGroup.add(reticleRing1);
  const reticleRing2 = reticleRing1.clone();
  reticleRing2.rotation.x = Math.PI * 0.5;
  manifoldGroup.add(reticleRing2);

  // Three orthogonal semantic axis spears + conical tips
  function makeAxisSpear(dir, colorHex) {
    const g = new THREE.Group();
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        dir.clone().multiplyScalar(-3.35),
        dir.clone().multiplyScalar(3.35),
      ]),
      new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.78 })
    );
    g.add(line);

    const tipMat = new THREE.MeshBasicMaterial({ color: colorHex });
    const tipPos = new THREE.ConeGeometry(0.075, 0.24, 8);
    const coneA = new THREE.Mesh(tipPos, tipMat);
    coneA.position.copy(dir).multiplyScalar(3.35);
    coneA.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    g.add(coneA);

    const coneB = new THREE.Mesh(tipPos, tipMat);
    coneB.position.copy(dir).multiplyScalar(-3.35);
    coneB.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().negate());
    g.add(coneB);
    return g;
  }
  manifoldGroup.add(makeAxisSpear(new THREE.Vector3(1, 0, 0), '#5eead4'));
  manifoldGroup.add(makeAxisSpear(new THREE.Vector3(0, 1, 0), '#f5b864'));
  manifoldGroup.add(makeAxisSpear(new THREE.Vector3(0, 0, 1), '#a7b8c9'));

  // Custom GLSL grid + edge-glow separating hyperplane
  const planeGroup = new THREE.Group();
  manifoldGroup.add(planeGroup);

  const hyperUniforms = {
    uTime: { value: 0 },
    uEmphasis: { value: 0.3 },
  };
  const hyperPlaneMat = new THREE.ShaderMaterial({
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
        // Fine coordinate grid lines
        vec2 grid = abs(fract(vUv * 8.0 - 0.5) - 0.5) / 0.035;
        float line = 1.0 - min(min(grid.x, grid.y), 1.0);

        // Crisp luminous outer border + sweeping telemetry scan
        float border = smoothstep(0.45, 0.495, max(abs(p.x), abs(p.y)));
        float scanWave = clamp(0.5 + 0.5 * sin(vUv.y * 12.0 - uTime * 2.2), 0.0001, 1.0);
        float scan = pow(scanWave, 5.0) * 0.14;

        float alpha = (0.06 + line * 0.16 + border * 0.55 + scan) * (0.55 + uEmphasis * 0.65);
        vec3 col = mix(vec3(0.32, 0.92, 0.84), vec3(0.85, 1.0, 0.97), border + line * 0.5);
        gl_FragColor = vec4(max(col, vec3(0.0)), max(alpha, 0.0));
      }
    `,
  });

  const hyperPlane = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 4.3), hyperPlaneMat);
  planeGroup.add(hyperPlane);

  // 220 crystalline latent concept tokens partitioned dynamically by signed hyperplane distance
  const TOKEN_COUNT = 220;
  const tokenGeo = new THREE.OctahedronGeometry(0.082, 0);
  const tokenMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const tokenMesh = new THREE.InstancedMesh(tokenGeo, tokenMat, TOKEN_COUNT);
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

  // Orthogonal projection drop-beams onto the separating hyperplane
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

  // --- 5. Batched Roof Exhaust Steam Plumes (1 Points draw call) ---
  const STEAM_COUNT = 32;
  const steamPos = new Float32Array(STEAM_COUNT * 3);
  const steamParticles = [];
  for (let i = 0; i < STEAM_COUNT; i++) {
    const ventX = i % 2 === 0 ? -3.5 : -2.4;
    const ventZ = i % 2 === 0 ? -1.8 : -2.1;
    steamParticles.push({
      ventX,
      ventZ,
      life: i / STEAM_COUNT,
      speed: 0.14 + (i % 5) * 0.024,
    });
  }
  const steamGeo = new THREE.BufferGeometry();
  steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3));
  const steamPoints = new THREE.Points(
    steamGeo,
    new THREE.PointsMaterial({
      map: glowTexture,
      color: '#cedbd8',
      size: 2.5,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    })
  );
  root.add(steamPoints);

  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 19.5, 9.0),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.set(0, 9.6, 0);
  root.add(hitMesh);

  const MODE_NORMALS = {
    'formal-narrative': new THREE.Vector3(1, 0.15, 0.08).normalize(),
    'objective-subjective': new THREE.Vector3(0.18, 0.96, 0.22).normalize(),
    'systematic-experiential': new THREE.Vector3(-0.62, 0.38, 0.68).normalize(),
  };

  const MODE_LABELS = {
    'formal-narrative': ['FORMAL', 'NARRATIVE'],
    'objective-subjective': ['OBJECTIVE', 'SUBJECTIVE'],
    'systematic-experiential': ['SYSTEMATIC', 'EXPERIENTIAL'],
  };

  let activeMode = 'formal-narrative';
  const currentNormal = MODE_NORMALS[activeMode].clone();
  const targetQuat = new THREE.Quaternion();
  const zAxis = new THREE.Vector3(0, 0, 1);
  const posVec = new THREE.Vector3();
  const tmpColor = new THREE.Color();

  const cPoleA = new THREE.Color('#64ffea');
  const cPoleB = new THREE.Color('#ffb062');
  const cNeutral = new THREE.Color('#e2ece9');

  const poleAAnchor = new THREE.Object3D();
  const poleBAnchor = new THREE.Object3D();
  manifoldGroup.add(poleAAnchor);
  manifoldGroup.add(poleBAnchor);

  return {
    root,
    hitMesh,
    setMode(modeId) {
      if (MODE_NORMALS[modeId]) activeMode = modeId;
    },
    getAxisAnchors() {
      const [labelA, labelB] = MODE_LABELS[activeMode];
      const worldA = new THREE.Vector3();
      const worldB = new THREE.Vector3();
      poleAAnchor.getWorldPosition(worldA);
      poleBAnchor.getWorldPosition(worldB);
      return [
        { label: labelA, worldPos: worldA, color: '#5eead4' },
        { label: labelB, worldPos: worldB, color: '#f5a35a' },
      ];
    },
    update(time, dt, { hovered, focused }) {
      const clampedDt = Math.min(dt, 0.05);
      const emphasis = focused ? 1.0 : hovered ? 0.65 : 0.3;

      // Zero-G puppet & orbiting Neuron Flies
      puppetGroup.position.y = chamberCenter.y - 0.18 + Math.sin(time * 1.45) * 0.1;
      puppetGroup.rotation.z = Math.sin(time * 0.9) * 0.06;
      puppetHalo.rotation.z = time * 0.6;
      puppetHalo.rotation.y = Math.sin(time * 0.8) * 0.38;

      for (let i = 0; i < NEURON_COUNT; i++) {
        const a = time * (0.9 + (i % 3) * 0.25) + i * 1.25;
        const r = 0.68 + Math.sin(time * 1.4 + i) * 0.32;
        neuronPos[i * 3] = chamberCenter.x + Math.cos(a) * r * 1.35;
        neuronPos[i * 3 + 1] = chamberCenter.y + Math.sin(a * 1.3 + i) * 0.85;
        neuronPos[i * 3 + 2] = chamberCenter.z + 0.18 + Math.sin(a) * 0.35;
      }
      neuronGeo.attributes.position.needsUpdate = true;

      chamberLight.intensity = THREE.MathUtils.lerp(
        chamberLight.intensity,
        1.2 + emphasis * 2.6,
        clampedDt * 5
      );
      glyphPlate.material.opacity = 0.65 + emphasis * 0.35 + Math.sin(time * 2.1) * 0.06;

      // Smoothly slerp active semantic normal & hyperplane
      const goalNormal = MODE_NORMALS[activeMode];
      currentNormal.lerp(goalNormal, 1 - Math.exp(-clampedDt * 3.8)).normalize();

      targetQuat.setFromUnitVectors(zAxis, currentNormal);
      planeGroup.quaternion.slerp(targetQuat, 1 - Math.exp(-clampedDt * 5.0));
      hyperUniforms.uTime.value = time;
      hyperUniforms.uEmphasis.value = emphasis;

      poleAAnchor.position.copy(currentNormal).multiplyScalar(3.35);
      poleBAnchor.position.copy(currentNormal).multiplyScalar(-3.35);

      manifoldGroup.rotation.y = Math.sin(time * 0.22) * 0.26 + (focused ? time * 0.08 : 0);

      let projIdx = 0;
      for (let i = 0; i < TOKEN_COUNT; i++) {
        const tk = tokens[i];
        posVec.copy(tk.base);
        posVec.x += Math.sin(time * 0.75 + tk.phase) * 0.12;
        posVec.y += Math.cos(time * 0.9 + tk.phase * 1.2) * 0.12;

        const signedDist = posVec.dot(currentNormal);
        posVec.addScaledVector(currentNormal, Math.sign(signedDist) * (0.3 * emphasis));

        const s = (0.76 + Math.min(Math.abs(signedDist) * 0.28, 0.65)) * (0.86 + emphasis * 0.32);
        dummy.position.copy(posVec);
        dummy.rotation.set(time * 0.6 + tk.phase, time * 0.4, 0);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        tokenMesh.setMatrixAt(i, dummy.matrix);

        if (signedDist >= 0) {
          tmpColor.copy(cNeutral).lerp(cPoleA, Math.min(signedDist * 0.75 + 0.22, 1));
        } else {
          tmpColor.copy(cNeutral).lerp(cPoleB, Math.min(-signedDist * 0.75 + 0.22, 1));
        }
        tmpColor.multiplyScalar(1.25); // gentle bloom lift
        tokenMesh.setColorAt(i, tmpColor);

        if (i % 6 === 0 && projIdx < PROJ_COUNT) {
          const o = projIdx * 6;
          projPositions[o] = posVec.x;
          projPositions[o + 1] = posVec.y;
          projPositions[o + 2] = posVec.z;

          projPositions[o + 3] = posVec.x - currentNormal.x * signedDist;
          projPositions[o + 4] = posVec.y - currentNormal.y * signedDist;
          projPositions[o + 5] = posVec.z - currentNormal.z * signedDist;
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
