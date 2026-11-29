import * as THREE from 'three';

/**
 * Landmark 03 (WIP): Relay Spire
 * Brutalist concrete bunker base, engineered X-braced open steel lattice mast,
 * cantilevered construction crane jib, outward-facing parabolic dish + volumetric sweep beam,
 * and floating holographic blueprint wireframe.
 */
export function createRelaySpireLandmark({ concreteMaps, metalTexture }) {
  const root = new THREE.Group();

  const concreteMat = new THREE.MeshStandardMaterial({
    map: concreteMaps.map,
    bumpMap: concreteMaps.bumpMap,
    bumpScale: 0.09,
    color: '#848b8e',
    roughness: 0.86,
    metalness: 0.1,
  });

  const steelMat = new THREE.MeshStandardMaterial({
    map: metalTexture,
    color: '#465058',
    roughness: 0.62,
    metalness: 0.56,
  });

  const amberSlitMat = new THREE.MeshStandardMaterial({
    color: '#342218',
    emissive: new THREE.Color('#ff8b54'),
    emissiveIntensity: 1.4,
  });

  const dummy = new THREE.Object3D();

  // --- 1. Stepped Brutalist Bunker Pedestal ---
  const baseSlab = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.35, 5.8), concreteMat);
  baseSlab.position.y = 0.45;
  baseSlab.castShadow = true;
  baseSlab.receiveShadow = true;
  root.add(baseSlab);

  const bunker = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.35, 2.3, 8), concreteMat);
  bunker.position.y = 2.2;
  bunker.rotation.y = Math.PI * 0.125;
  bunker.castShadow = true;
  bunker.receiveShadow = true;
  root.add(bunker);

  // Glowing bunker telemetry slit windows
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.14, 0.12), amberSlitMat);
    slit.position.set(Math.cos(a) * 1.98, 2.35, Math.sin(a) * 1.98);
    slit.rotation.y = -a + Math.PI * 0.5;
    root.add(slit);
  }

  // --- 2. Open Steel X-Braced Lattice Tower (Instanced struts) ---
  const TIERS = 5;
  const tierH = 1.65;
  const baseY = 3.35;

  // 4 tapered corner legs
  for (let c = 0; c < 4; c++) {
    const a = (c / 4) * Math.PI * 2 + Math.PI * 0.25;
    const legPts = [
      new THREE.Vector3(Math.cos(a) * 1.15, baseY, Math.sin(a) * 1.15),
      new THREE.Vector3(Math.cos(a) * 0.42, baseY + TIERS * tierH, Math.sin(a) * 0.42),
    ];
    const dir = legPts[1].clone().sub(legPts[0]);
    const len = dir.length();
    const mid = legPts[0].clone().add(legPts[1]).multiplyScalar(0.5);

    const legMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, len, 6), steelMat);
    legMesh.position.copy(mid);
    legMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    legMesh.castShadow = true;
    root.add(legMesh);
  }

  // Horizontal frames & diagonal cross-braces per tier
  const braceGeo = new THREE.BoxGeometry(1, 0.045, 0.045);
  const braceMatrices = [];
  for (let t = 0; t < TIERS; t++) {
    const y0 = baseY + t * tierH;
    const y1 = y0 + tierH;
    const r0 = THREE.MathUtils.lerp(1.15, 0.42, t / TIERS) * Math.SQRT1_2;
    const r1 = THREE.MathUtils.lerp(1.15, 0.42, (t + 1) / TIERS) * Math.SQRT1_2;

    for (let f = 0; f < 4; f++) {
      const a = (f / 4) * Math.PI * 2;
      // Horizontal girder at top of tier
      dummy.position.set(Math.cos(a) * r1, y1, Math.sin(a) * r1);
      dummy.rotation.set(0, -a + Math.PI * 0.5, 0);
      dummy.scale.set(r1 * 2, 1.3, 1.3);
      dummy.updateMatrix();
      braceMatrices.push(dummy.matrix.clone());

      // Diagonal brace across face
      const rm = (r0 + r1) * 0.5;
      const diagLen = Math.hypot(rm * 2, tierH);
      dummy.position.set(Math.cos(a) * rm, (y0 + y1) * 0.5, Math.sin(a) * rm);
      dummy.rotation.set(0, -a + Math.PI * 0.5, (t % 2 === 0 ? 1 : -1) * Math.atan2(tierH, rm * 2));
      dummy.scale.set(diagLen, 1, 1);
      dummy.updateMatrix();
      braceMatrices.push(dummy.matrix.clone());
    }
  }
  const bracesMesh = new THREE.InstancedMesh(braceGeo, steelMat, braceMatrices.length);
  braceMatrices.forEach((m, idx) => bracesMesh.setMatrixAt(idx, m));
  root.add(bracesMesh);

  // Cantilevered WIP construction crane boom near top
  const craneBoom = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.16, 0.22), steelMat);
  craneBoom.position.set(-1.1, 10.7, 0);
  craneBoom.rotation.z = -0.18;
  root.add(craneBoom);

  // Central pinnacle lightning rod + pulsing strobe
  const lightningRod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.09, 2.4, 6), steelMat);
  lightningRod.position.y = 12.6;
  root.add(lightningRod);

  const beaconMat = new THREE.MeshBasicMaterial({ color: '#ff8552' });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), beaconMat);
  beacon.position.y = 13.85;
  root.add(beacon);

  // --- 3. Properly Mounted Outward-Facing Parabolic Dish + Soft Radar Sweep Cone ---
  const dishPivot = new THREE.Group();
  dishPivot.position.set(0, 9.5, 0);
  root.add(dishPivot);

  const dishArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.92), steelMat);
  dishArm.position.set(0, 0, 0.46);
  dishPivot.add(dishArm);

  const dishGeo = new THREE.SphereGeometry(1.32, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.34);
  dishGeo.translate(0, -1.32, 0);
  const dishMat = new THREE.MeshStandardMaterial({
    map: metalTexture,
    color: '#6d7780',
    roughness: 0.58,
    metalness: 0.48,
    side: THREE.DoubleSide,
  });
  const dish = new THREE.Mesh(dishGeo, dishMat);
  dish.rotation.x = -Math.PI * 0.65;
  dish.position.set(0, 0, 0.9);
  dishPivot.add(dish);

  const feedhorn = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.66, 6), steelMat);
  feedhorn.position.set(0, -0.33, 0);
  dish.add(feedhorn);

  const feedTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 8, 8),
    new THREE.MeshBasicMaterial({ color: '#ff9666' })
  );
  feedTip.position.set(0, -0.68, 0);
  dish.add(feedTip);

  // Soft Fresnel-faded radar beam sweeping out from the dish (no sharp cone edges)
  const sweepGeo = new THREE.ConeGeometry(1.65, 5.4, 24, 1, true);
  sweepGeo.translate(0, -2.7, 0);
  const sweepUniforms = { uOpacity: { value: 0.06 } };
  const sweepCone = new THREE.Mesh(
    sweepGeo,
    new THREE.ShaderMaterial({
      uniforms: sweepUniforms,
      transparent: true,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * normal);
          vViewDir = normalize(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uOpacity;
        varying vec2 vUv;
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        void main() {
          float fresnel = pow(max(abs(dot(normalize(vNormalW), normalize(vViewDir))), 0.0001), 2.6);
          // ConeGeometry vUv.y = 1 at apex, 0 at open base
          float distFade = smoothstep(0.0, 0.65, vUv.y) * smoothstep(1.0, 0.88, vUv.y);
          gl_FragColor = vec4(1.0, 0.58, 0.36, max(fresnel * distFade * uOpacity, 0.0));
        }
      `,
    })
  );
  dish.add(sweepCone);

  // --- 4. Holographic Dynamical State Manifold (Saddle Point & Basins of Attraction) ---
  const manifoldGroup = new THREE.Group();
  manifoldGroup.position.set(0, 6.4, 0);
  root.add(manifoldGroup);

  const surfSegs = 20;
  const surfGeo = new THREE.PlaneGeometry(4.4, 4.4, surfSegs, surfSegs);
  surfGeo.rotateX(-Math.PI * 0.5);
  const sPos = surfGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const sx = sPos.getX(i) / 2.2;
    const sz = sPos.getZ(i) / 2.2;
    // Double-well basin + central historical transition saddle surface
    const sy = 0.55 * (sx * sx * sx * sx - 1.65 * sx * sx + 0.65 * sz * sz);
    sPos.setY(i, sy);
  }
  surfGeo.computeVertexNormals();

  const blueprintMat = new THREE.MeshBasicMaterial({
    color: '#ff905c',
    wireframe: true,
    transparent: true,
    opacity: 0.24,
  });
  const blueprint = new THREE.Mesh(surfGeo, blueprintMat);
  manifoldGroup.add(blueprint);

  // Glowing state-trajectory particles orbiting the two attractor basins & crossing the saddle
  const STATE_COUNT = 18;
  const statePos = new Float32Array(STATE_COUNT * 3);
  const stateGeo = new THREE.BufferGeometry();
  stateGeo.setAttribute('position', new THREE.BufferAttribute(statePos, 3));
  const statePoints = new THREE.Points(
    stateGeo,
    new THREE.PointsMaterial({
      color: '#ffd29d',
      size: 0.18,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  manifoldGroup.add(statePoints);

  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 14.2, 6.8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.y = 7.0;
  root.add(hitMesh);

  return {
    root,
    hitMesh,
    setMode() {},
    update(time, dt, { hovered, focused }) {
      const clampedDt = Math.min(dt, 0.05);
      const emphasis = focused ? 1.0 : hovered ? 0.6 : 0.26;

      dishPivot.rotation.y += clampedDt * 0.48;

      const pulse = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(time * 2.8), 3.0);
      beaconMat.color.set('#ff8552').multiplyScalar(0.65 + pulse * 1.15);

      blueprintMat.opacity = THREE.MathUtils.lerp(
        blueprintMat.opacity,
        0.16 + emphasis * 0.38,
        clampedDt * 5
      );
      manifoldGroup.rotation.y = time * 0.22;
      manifoldGroup.rotation.z = Math.sin(time * 0.4) * 0.12;

      // Animate state trajectories cycling between stable attractor wells & across the central saddle
      for (let i = 0; i < STATE_COUNT; i++) {
        const phase = time * (0.65 + (i % 4) * 0.12) + i * 1.1;
        // Figure-eight lemniscate path passing through the (0,0) saddle between the +/-0.91 wells
        const denom = 1 + Math.sin(phase) * Math.sin(phase);
        const sx = (1.28 * Math.cos(phase)) / denom;
        const sz = (1.15 * Math.sin(phase) * Math.cos(phase)) / denom;
        const sy = 0.55 * (sx * sx * sx * sx - 1.65 * sx * sx + 0.65 * sz * sz) + 0.08;
        statePos[i * 3] = sx * 2.2;
        statePos[i * 3 + 1] = sy;
        statePos[i * 3 + 2] = sz * 2.2;
      }
      stateGeo.attributes.position.needsUpdate = true;

      sweepUniforms.uOpacity.value = 0.045 + emphasis * 0.08;
    },
  };
}
