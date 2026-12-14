import * as THREE from 'three';

/**
 * Landmark 04 (WIP): Manifold of State — Ancient Mikoshi Sanctuary & Cyber-Mesh Manifold
 * A refined two-tier octagonal stone-and-slate shrine pavilion (inspired by classical mikoshi /
 * Enkanomiya temple architecture and weathered Rain World monoliths) with a wide open colonnade
 * sanctuary housing the luminous holographic triangulated wireframe double-well saddle manifold
 * and orbiting state-trajectory particles.
 */
export function createManifoldShrineLandmark({
  concreteMaps,
  limestoneTexture,
  metalTexture,
}) {
  const root = new THREE.Group();

  const fineStoneTex = limestoneTexture.clone();
  fineStoneTex.wrapS = THREE.RepeatWrapping;
  fineStoneTex.wrapT = THREE.RepeatWrapping;
  fineStoneTex.repeat.set(5, 5);
  fineStoneTex.needsUpdate = true;

  const paleStoneMat = new THREE.MeshStandardMaterial({
    map: fineStoneTex,
    bumpMap: concreteMaps.bumpMap,
    bumpScale: 0.04,
    color: '#cfc9bc',
    roughness: 0.74,
    metalness: 0.06,
  });

  const recessStoneMat = new THREE.MeshStandardMaterial({
    map: fineStoneTex,
    color: '#8a867c',
    roughness: 0.84,
    metalness: 0.06,
  });

  const darkStoneMat = new THREE.MeshStandardMaterial({
    map: concreteMaps.map,
    bumpMap: concreteMaps.bumpMap,
    bumpScale: 0.08,
    color: '#555c5f',
    roughness: 0.86,
    metalness: 0.1,
  });

  const slateRoofMat = new THREE.MeshStandardMaterial({
    map: metalTexture,
    bumpMap: concreteMaps.bumpMap,
    bumpScale: 0.035,
    color: '#354047',
    roughness: 0.56,
    metalness: 0.36,
  });

  const bronzeMat = new THREE.MeshStandardMaterial({
    map: metalTexture,
    color: '#a8844e',
    roughness: 0.36,
    metalness: 0.76,
  });

  const darkSlateMirrorMat = new THREE.MeshStandardMaterial({
    color: '#182024',
    roughness: 0.22,
    metalness: 0.45,
  });

  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: '#3a2414',
    emissive: new THREE.Color('#ff9d5c'),
    emissiveIntensity: 1.25,
    roughness: 0.32,
  });

  const dummy = new THREE.Object3D();

  // Monumental battered stone temple pedestal elevating the entire shrine cleanly above foreground sightlines
  const PEDESTAL_LIFT = 1.95;
  const lowerPedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(6.15, 6.85, 3.2, 8),
    darkStoneMat
  );
  lowerPedestal.position.y = -0.35;
  lowerPedestal.rotation.y = Math.PI * 0.125;
  lowerPedestal.castShadow = true;
  lowerPedestal.receiveShadow = true;
  root.add(lowerPedestal);

  const midPedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(5.65, 6.08, 1.55, 8),
    darkStoneMat
  );
  midPedestal.position.y = 1.85;
  midPedestal.rotation.y = Math.PI * 0.125;
  midPedestal.castShadow = true;
  midPedestal.receiveShadow = true;
  root.add(midPedestal);

  const pedestalTrim = new THREE.Mesh(
    new THREE.CylinderGeometry(5.82, 5.86, 0.22, 8),
    paleStoneMat
  );
  pedestalTrim.position.y = 2.64;
  pedestalTrim.rotation.y = Math.PI * 0.125;
  pedestalTrim.castShadow = true;
  root.add(pedestalTrim);

  // Elevated shrine group perched atop the stone pedestal
  const shrine = new THREE.Group();
  shrine.position.y = PEDESTAL_LIFT;
  root.add(shrine);

  const lowerDais = new THREE.Mesh(new THREE.CylinderGeometry(5.05, 5.25, 0.42, 8), paleStoneMat);
  lowerDais.position.y = 0.98;
  lowerDais.rotation.y = Math.PI * 0.125;
  lowerDais.castShadow = true;
  lowerDais.receiveShadow = true;
  shrine.add(lowerDais);

  const upperDais = new THREE.Mesh(new THREE.CylinderGeometry(4.38, 4.56, 0.36, 8), paleStoneMat);
  upperDais.position.y = 1.34;
  upperDais.rotation.y = Math.PI * 0.125;
  upperDais.castShadow = true;
  upperDais.receiveShadow = true;
  shrine.add(upperDais);

  // Low dark-slate octagonal scrying plinth beneath the floating holographic manifold
  const scryingCurb = new THREE.Mesh(
    new THREE.CylinderGeometry(2.55, 2.75, 0.36, 8),
    darkStoneMat
  );
  scryingCurb.position.y = 1.68;
  scryingCurb.rotation.y = Math.PI * 0.125;
  scryingCurb.receiveShadow = true;
  shrine.add(scryingCurb);

  const scryingMirror = new THREE.Mesh(
    new THREE.CylinderGeometry(2.32, 2.32, 0.08, 8),
    darkSlateMirrorMat
  );
  scryingMirror.position.y = 1.85;
  scryingMirror.rotation.y = Math.PI * 0.125;
  shrine.add(scryingMirror);

  const bronzeInlay = new THREE.Mesh(new THREE.RingGeometry(2.3, 2.44, 8), bronzeMat);
  bronzeInlay.rotation.x = -Math.PI * 0.5;
  bronzeInlay.rotation.z = Math.PI * 0.125;
  bronzeInlay.position.y = 1.9;
  shrine.add(bronzeInlay);

  // 4 Cardinal stepped stone approaches descending down the elevated pedestal + stone lanterns
  for (let d = 0; d < 4; d++) {
    const angle = (d / 4) * Math.PI * 2;
    const stairGroup = new THREE.Group();
    stairGroup.rotation.y = angle;
    shrine.add(stairGroup);

    for (let s = 0; s < 9; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(2.1 + s * 0.1, 0.24, 0.34), paleStoneMat);
      step.position.set(0, 1.32 - s * 0.28, 4.22 + s * 0.26);
      step.receiveShadow = true;
      stairGroup.add(step);
    }

    [-1.32, 1.32].forEach((cx) => {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.36, 2.45, 2.55), darkStoneMat);
      cheek.position.set(cx, 0.2, 5.18);
      cheek.castShadow = true;
      stairGroup.add(cheek);

      // Traditional carved stone tōrō pedestal lantern at upper sanctuary threshold
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.42, 6), paleStoneMat);
      post.position.set(cx, 1.68, 4.45);
      stairGroup.add(post);

      const fireBox = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 0.2), lanternGlowMat);
      fireBox.position.set(cx, 1.98, 4.45);
      stairGroup.add(fireBox);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.18, 6), slateRoofMat);
      cap.position.set(cx, 2.18, 4.45);
      stairGroup.add(cap);
    });
  }

  // --- 2. Open 8-Column Sanctuary Pavilion (Wide Open Sightlines on All 4 Cardinal Faces) ---
  const colPositions = [];
  for (let c = 0; c < 4; c++) {
    const cornerAngle = (c / 4) * Math.PI * 2 + Math.PI * 0.25;
    [-0.13, 0.13].forEach((offsetA) => {
      const a = cornerAngle + offsetA;
      colPositions.push([Math.cos(a) * 3.72, Math.sin(a) * 3.72]);
    });
  }

  const colH = 4.75;
  const colsMesh = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.155, 0.21, colH, 12),
    paleStoneMat,
    colPositions.length
  );
  const collarsMesh = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.26, 0.3, 0.28, 8),
    bronzeMat,
    colPositions.length * 2
  );

  colPositions.forEach(([cx, cz], idx) => {
    dummy.position.set(cx, 1.52 + colH * 0.5, cz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    colsMesh.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(cx, 1.64, cz);
    dummy.updateMatrix();
    collarsMesh.setMatrixAt(idx * 2, dummy.matrix);

    dummy.position.set(cx, 1.52 + colH - 0.1, cz);
    dummy.updateMatrix();
    collarsMesh.setMatrixAt(idx * 2 + 1, dummy.matrix);
  });
  colsMesh.castShadow = true;
  shrine.add(colsMesh, collarsMesh);

  // Octagonal stone architrave, bracket frieze, and subtle Rain World catenary cables
  const cableMat = new THREE.LineBasicMaterial({ color: '#252d32' });
  for (let side = 0; side < 8; side++) {
    const a = (side / 8) * Math.PI * 2;
    const beamR = 3.64;
    const segW = 2 * beamR * Math.tan(Math.PI / 8) + 0.24;

    const beam = new THREE.Mesh(new THREE.BoxGeometry(segW, 0.48, 0.56), paleStoneMat);
    beam.position.set(Math.cos(a) * beamR, 6.46, Math.sin(a) * beamR);
    beam.rotation.y = -a + Math.PI * 0.5;
    beam.castShadow = true;
    shrine.add(beam);

    const frieze = new THREE.Mesh(new THREE.BoxGeometry(segW * 0.94, 0.16, 0.62), bronzeMat);
    frieze.position.set(Math.cos(a) * beamR, 6.78, Math.sin(a) * beamR);
    frieze.rotation.y = -a + Math.PI * 0.5;
    shrine.add(frieze);

    // Subtle draped umbilical cable under each architrave span
    const a0 = a - Math.PI / 8;
    const a1 = a + Math.PI / 8;
    const pts = [];
    for (let s = 0; s <= 10; s++) {
      const t = s / 10;
      pts.push(
        new THREE.Vector3(
          THREE.MathUtils.lerp(Math.cos(a0) * 3.6, Math.cos(a1) * 3.6, t),
          6.18 - Math.sin(t * Math.PI) * 0.36,
          THREE.MathUtils.lerp(Math.sin(a0) * 3.6, Math.sin(a1) * 3.6, t)
        )
      );
    }
    shrine.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), cableMat));
  }

  // --- 3. Two-Tiered Octagonal Mikoshi / Pagoda Sanctuary Roof & Bronze Sōrin Spire ---
  // Tier 1 Lower Sanctuary Eave Cornice + Pitched Octagonal Slate Roof
  const lowerEave = new THREE.Mesh(new THREE.CylinderGeometry(4.45, 4.72, 0.26, 8), darkStoneMat);
  lowerEave.position.y = 7.0;
  lowerEave.rotation.y = Math.PI * 0.125;
  lowerEave.castShadow = true;
  shrine.add(lowerEave);

  const lowerRoof = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 4.65, 1.35, 8), slateRoofMat);
  lowerRoof.position.y = 7.78;
  lowerRoof.rotation.y = Math.PI * 0.125;
  lowerRoof.castShadow = true;
  lowerRoof.receiveShadow = true;
  shrine.add(lowerRoof);

  // 8 Bronze hip-ridge ribs + corner eave bells on Tier 1 roof
  for (let r = 0; r < 8; r++) {
    const a = (r / 8) * Math.PI * 2 + Math.PI * 0.125;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 2.55), bronzeMat);
    rib.position.set(Math.cos(a) * 3.52, 7.82, Math.sin(a) * 3.52);
    rib.rotation.y = a;
    rib.rotation.x = 0.54;
    // Align radially outward & downward along roof pitch
    const dir = new THREE.Vector3(Math.cos(a) * 2.2, -1.35, Math.sin(a) * 2.2).normalize();
    rib.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
    shrine.add(rib);

    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 6), bronzeMat);
    bell.rotation.x = Math.PI;
    bell.position.set(Math.cos(a) * 4.58, 6.72, Math.sin(a) * 4.58);
    shrine.add(bell);
  }

  // Tier 2 Upper Octagonal Clerestory Drum + Colonnettes + Narrow Warm Slits
  const upperDrum = new THREE.Mesh(new THREE.CylinderGeometry(2.18, 2.32, 1.45, 8), recessStoneMat);
  upperDrum.position.y = 9.12;
  upperDrum.rotation.y = Math.PI * 0.125;
  upperDrum.castShadow = true;
  shrine.add(upperDrum);

  const upperBaseCornice = new THREE.Mesh(
    new THREE.CylinderGeometry(2.48, 2.52, 0.22, 8),
    paleStoneMat
  );
  upperBaseCornice.position.y = 8.48;
  upperBaseCornice.rotation.y = Math.PI * 0.125;
  shrine.add(upperBaseCornice);

  for (let i = 0; i < 8; i++) {
    const aCorner = (i / 8) * Math.PI * 2 + Math.PI * 0.125;
    const pilaster = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, 1.42, 8), paleStoneMat);
    pilaster.position.set(Math.cos(aCorner) * 2.28, 9.12, Math.sin(aCorner) * 2.28);
    shrine.add(pilaster);

    const aFace = (i / 8) * Math.PI * 2;
    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.66, 0.08), lanternGlowMat);
    slit.position.set(Math.cos(aFace) * 2.12, 9.12, Math.sin(aFace) * 2.12);
    slit.rotation.y = -aFace + Math.PI * 0.5;
    shrine.add(slit);
  }

  // Tier 2 Upper Pitched Pagoda Roof
  const upperEave = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.96, 0.2, 8), darkStoneMat);
  upperEave.position.y = 9.92;
  upperEave.rotation.y = Math.PI * 0.125;
  upperEave.castShadow = true;
  shrine.add(upperEave);

  const upperRoof = new THREE.Mesh(new THREE.ConeGeometry(2.92, 1.48, 8), slateRoofMat);
  upperRoof.position.y = 10.74;
  upperRoof.rotation.y = Math.PI * 0.125;
  upperRoof.castShadow = true;
  shrine.add(upperRoof);

  for (let r = 0; r < 8; r++) {
    const a = (r / 8) * Math.PI * 2 + Math.PI * 0.125;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 3.22), bronzeMat);
    const dir = new THREE.Vector3(Math.cos(a) * 2.92, -1.48, Math.sin(a) * 2.92).normalize();
    rib.position.set(Math.cos(a) * 1.46, 10.74, Math.sin(a) * 1.46);
    rib.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
    shrine.add(rib);
  }

  // Crown Sōrin Bronze Pagoda Spire (stacked sacred rings on a tapered bronze mast — no astrolabe!)
  const sorinBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.46, 0.34, 8), paleStoneMat);
  sorinBase.position.y = 11.55;
  sorinBase.rotation.y = Math.PI * 0.125;
  shrine.add(sorinBase);

  const sorinMast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.095, 2.2, 8), bronzeMat);
  sorinMast.position.y = 12.75;
  shrine.add(sorinMast);

  for (let k = 0; k < 5; k++) {
    const ringR = 0.24 - k * 0.028;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(ringR, 0.026, 6, 18), bronzeMat);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = 11.95 + k * 0.28;
    shrine.add(ring);
  }

  // --- 4. Holographic Cyber-Wireframe Dynamical State Manifold + Orbiting State Trajectories ---
  const manifoldGroup = new THREE.Group();
  manifoldGroup.position.set(0, 3.95, 0);
  shrine.add(manifoldGroup);

  const surfSegs = 24;
  const surfSpan = 4.75;
  const halfSpan = surfSpan * 0.5;
  const surfGeo = new THREE.PlaneGeometry(surfSpan, surfSpan, surfSegs, surfSegs);
  surfGeo.rotateX(-Math.PI * 0.5);
  const sPos = surfGeo.attributes.position;

  function manifoldY(sx, sz, tilt) {
    // Double-well attractor basins at sx ≈ ±0.91 separated by central historical transition saddle
    return 0.62 * (sx * sx * sx * sx - 1.68 * sx * sx + 0.68 * sz * sz) + tilt * sx;
  }

  for (let i = 0; i < sPos.count; i++) {
    const sx = sPos.getX(i) / halfSpan;
    const sz = sPos.getZ(i) / halfSpan;
    sPos.setY(i, manifoldY(sx, sz, 0));
  }

  const cyberMeshMat = new THREE.MeshBasicMaterial({
    color: '#ff905c',
    wireframe: true,
    transparent: true,
    opacity: 0.34,
  });
  const cyberMesh = new THREE.Mesh(surfGeo, cyberMeshMat);
  manifoldGroup.add(cyberMesh);

  // Subtle glowing under-fill surface so the double-well curvature reads with crisp depth
  const fillSurfaceMat = new THREE.MeshBasicMaterial({
    color: '#ef7642',
    transparent: true,
    opacity: 0.06,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const fillSurface = new THREE.Mesh(surfGeo, fillSurfaceMat);
  manifoldGroup.add(fillSurface);

  // Crisp glowing state-trajectory particles orbiting the two attractor wells & crossing the saddle
  const STATE_COUNT = 22;
  const statePos = new Float32Array(STATE_COUNT * 3);
  const stateGeo = new THREE.BufferGeometry();
  stateGeo.setAttribute('position', new THREE.BufferAttribute(statePos, 3));
  const statePoints = new THREE.Points(
    stateGeo,
    new THREE.PointsMaterial({
      color: '#ffd7a3',
      size: 0.19,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  manifoldGroup.add(statePoints);

  const sanctuaryLight = new THREE.PointLight('#ff9658', 1.6, 16, 1.4);
  sanctuaryLight.position.set(0, 4.4, 0);
  shrine.add(sanctuaryLight);

  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 16.5, 11.6),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.y = 8.0;
  root.add(hitMesh);

  return {
    root,
    hitMesh,
    setMode() {},
    update(time, dt, { hovered, focused }) {
      const clampedDt = Math.min(dt, 0.05);
      const emphasis = focused ? 1.0 : hovered ? 0.65 : 0.32;

      cyberMeshMat.opacity = THREE.MathUtils.lerp(
        cyberMeshMat.opacity,
        0.26 + emphasis * 0.36,
        clampedDt * 5
      );
      fillSurfaceMat.opacity = THREE.MathUtils.lerp(
        fillSurfaceMat.opacity,
        0.04 + emphasis * 0.06,
        clampedDt * 5
      );
      sanctuaryLight.intensity = THREE.MathUtils.lerp(
        sanctuaryLight.intensity,
        1.15 + emphasis * 2.1,
        clampedDt * 5
      );

      // Gentle cliodynamic basin-tilt oscillation + slow majestic rotation inside the stone shrine
      const tilt = Math.sin(time * 0.52) * 0.18;
      for (let i = 0; i < sPos.count; i++) {
        const sx = sPos.getX(i) / halfSpan;
        const sz = sPos.getZ(i) / halfSpan;
        sPos.setY(i, manifoldY(sx, sz, tilt));
      }
      sPos.needsUpdate = true;

      manifoldGroup.rotation.y = time * 0.2;
      manifoldGroup.rotation.z = Math.sin(time * 0.38) * 0.09;

      for (let i = 0; i < STATE_COUNT; i++) {
        const phase = time * (0.65 + (i % 4) * 0.11) + i * 1.05;
        const denom = 1 + Math.sin(phase) * Math.sin(phase);
        const sx = (1.26 * Math.cos(phase)) / denom;
        const sz = (1.12 * Math.sin(phase) * Math.cos(phase)) / denom;
        statePos[i * 3] = sx * halfSpan;
        statePos[i * 3 + 1] = manifoldY(sx, sz, tilt) + 0.08;
        statePos[i * 3 + 2] = sz * halfSpan;
      }
      stateGeo.attributes.position.needsUpdate = true;
    },
  };
}
