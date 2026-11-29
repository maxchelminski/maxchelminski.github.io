import * as THREE from 'three';

/**
 * Landmark 05: CUDA Studio — The Parallel Tensor Monolith
 * A Rain World brutalist GPU compute shrine: twin stepped fin-stack cooling towers
 * linked by heavy copper heat-pipes and an overhead SM controller bridge, framing
 * a living 8×8×4 (256-core) parallel thread-block / matrix-multiply array.
 */
export function createCudaMonolithLandmark({ concreteMaps, metalTexture }) {
  const root = new THREE.Group();

  const concreteMat = new THREE.MeshStandardMaterial({
    map: concreteMaps.map,
    bumpMap: concreteMaps.bumpMap,
    bumpScale: 0.09,
    color: '#768084',
    roughness: 0.85,
    metalness: 0.12,
  });

  const darkArmorMat = new THREE.MeshStandardMaterial({
    map: metalTexture,
    color: '#2e383e',
    roughness: 0.56,
    metalness: 0.62,
  });

  const copperMat = new THREE.MeshStandardMaterial({
    color: '#b87648',
    roughness: 0.36,
    metalness: 0.78,
  });

  const phosphorStripMat = new THREE.MeshStandardMaterial({
    color: '#143022',
    emissive: new THREE.Color('#6be885'),
    emissiveIntensity: 1.4,
    roughness: 0.3,
  });

  const dummy = new THREE.Object3D();

  // --- 1. Deep-Rooted Cooling Plinth & HBM Bus-Bar Channels ---
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(11.4, 2.8, 7.6), concreteMat);
  plinth.position.set(0, -0.55, 0);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  root.add(plinth);

  const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.45, 6.2), darkArmorMat);
  upperDeck.position.set(0, 1.05, 0);
  upperDeck.castShadow = true;
  upperDeck.receiveShadow = true;
  root.add(upperDeck);

  // Glowing emerald HBM memory bus traces along front & rear deck ledges
  [-2.85, 2.85].forEach((bz) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.08, 0.12), phosphorStripMat);
    strip.position.set(0, 1.26, bz);
    root.add(strip);
  });

  // --- 2. Twin Flanking Heat-Sink Fin Towers & Overhead SM Bridge ---
  [-3.85, 3.85].forEach((tx) => {
    const towerCore = new THREE.Mesh(new THREE.BoxGeometry(1.85, 7.6, 4.4), concreteMat);
    towerCore.position.set(tx, 5.0, 0);
    towerCore.castShadow = true;
    towerCore.receiveShadow = true;
    root.add(towerCore);

    const innerPlate = new THREE.Mesh(new THREE.BoxGeometry(0.26, 7.2, 4.6), darkArmorMat);
    innerPlate.position.set(tx - Math.sign(tx) * 0.96, 5.0, 0);
    root.add(innerPlate);
  });

  // 28 Instanced horizontal cooling fins stacked up both heat-sink towers
  const FIN_ROWS = 14;
  const finGeo = new THREE.BoxGeometry(2.28, 0.09, 4.75);
  const finsMesh = new THREE.InstancedMesh(finGeo, darkArmorMat, FIN_ROWS * 2);
  let fIdx = 0;
  for (let side of [-1, 1]) {
    for (let r = 0; r < FIN_ROWS; r++) {
      dummy.position.set(side * 3.92, 1.85 + r * 0.48, 0);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      finsMesh.setMatrixAt(fIdx++, dummy.matrix);
    }
  }
  finsMesh.castShadow = true;
  root.add(finsMesh);

  // Curved heavy copper heat-pipes arching from base plinth into the upper SM bridge
  [-1, 1].forEach((side) => {
    [-1.1, 1.1].forEach((pz) => {
      const pipeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 2.5, 1.2, pz),
        new THREE.Vector3(side * 4.95, 3.2, pz),
        new THREE.Vector3(side * 4.95, 7.4, pz),
        new THREE.Vector3(side * 2.8, 9.0, pz),
      ]);
      const pipe = new THREE.Mesh(
        new THREE.TubeGeometry(pipeCurve, 18, 0.11, 8, false),
        copperMat
      );
      pipe.castShadow = true;
      root.add(pipe);
    });
  });

  // Cantilevered Overhead SM Controller Bridge crowning the compute bay
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(10.4, 1.15, 4.8), darkArmorMat);
  bridge.position.set(0, 9.25, 0);
  bridge.castShadow = true;
  bridge.receiveShadow = true;
  root.add(bridge);

  const bridgeCap = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.38, 4.2), concreteMat);
  bridgeCap.position.set(0, 10.0, 0);
  root.add(bridgeCap);

  const bridgeGlow = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.09, 0.14), phosphorStripMat);
  bridgeGlow.position.set(0, 8.72, 2.42);
  root.add(bridgeGlow);

  // Rooftop telemetry antennae
  [-3.8, 3.8].forEach((ax, idx) => {
    const h = idx === 0 ? 2.6 : 1.9;
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.09, h, 6), darkArmorMat);
    ant.position.set(ax, 10.2 + h * 0.5, -1.4);
    root.add(ant);
  });

  // --- 3. Living 3D Parallel Thread-Block / Tensor Matrix Array (8 × 8 × 4 = 256 Cores!) ---
  const matrixGroup = new THREE.Group();
  matrixGroup.position.set(0, 5.05, 0);
  root.add(matrixGroup);

  const NX = 8;
  const NY = 8;
  const NZ = 4;
  const CORE_COUNT = NX * NY * NZ;

  const coreGeo = new THREE.BoxGeometry(0.24, 0.24, 0.24);
  const coreMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const coresMesh = new THREE.InstancedMesh(coreGeo, coreMat, CORE_COUNT);
  matrixGroup.add(coresMesh);

  const cores = [];
  const spacingX = 0.62;
  const spacingY = 0.62;
  const spacingZ = 0.68;

  for (let ix = 0; ix < NX; ix++) {
    for (let iy = 0; iy < NY; iy++) {
      for (let iz = 0; iz < NZ; iz++) {
        cores.push({
          ix,
          iy,
          iz,
          x: (ix - (NX - 1) * 0.5) * spacingX,
          y: (iy - (NY - 1) * 0.5) * spacingY,
          z: (iz - (NZ - 1) * 0.5) * spacingZ,
        });
      }
    }
  }

  // Subtle wireframe tensor bounding cage around the 8×8×4 compute block
  const cage = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(5.1, 5.1, 2.85)),
    new THREE.LineBasicMaterial({
      color: '#6be885',
      transparent: true,
      opacity: 0.34,
    })
  );
  matrixGroup.add(cage);

  const bayLight = new THREE.PointLight('#6be885', 1.8, 16, 1.4);
  bayLight.position.set(0, 5.1, 2.8);
  root.add(bayLight);

  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 12.6, 8.0),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.set(0, 5.8, 0);
  root.add(hitMesh);

  let activeMode = 'warp-wave';
  const cIdle = new THREE.Color('#233834');
  const cEmerald = new THREE.Color('#6ef78c');
  const cCyan = new THREE.Color('#5eead4');
  const cAmber = new THREE.Color('#ffbe64');
  const tmpColor = new THREE.Color();

  return {
    root,
    hitMesh,
    setMode(modeId) {
      activeMode = modeId;
    },
    update(time, dt, { hovered, focused }) {
      const clampedDt = Math.min(dt, 0.05);
      const emphasis = focused ? 1.0 : hovered ? 0.65 : 0.32;

      bayLight.intensity = THREE.MathUtils.lerp(
        bayLight.intensity,
        1.1 + emphasis * 2.5,
        clampedDt * 5
      );
      cage.material.opacity = 0.2 + emphasis * 0.36;
      matrixGroup.rotation.y = Math.sin(time * 0.28) * 0.14;

      const activeRow = Math.floor((time * 3.2) % NY);
      const activeCol = Math.floor((time * 2.4) % NX);
      const warpPlane = (time * 3.0) % (NY + 2);

      for (let i = 0; i < CORE_COUNT; i++) {
        const c = cores[i];
        let act = 0;

        if (activeMode === 'warp-wave') {
          // 32-thread SIMD warps sweeping cleanly across rows in lockstep
          const dist = Math.abs(c.iy - (warpPlane - 1));
          act = Math.max(0, 1 - dist * 0.72);
          tmpColor.copy(cIdle).lerp(cEmerald, act);
          if (act > 0.75) tmpColor.lerp(cAmber, (act - 0.75) * 2.2);
        } else if (activeMode === 'tiled-gemm') {
          // Shared-memory tiled matrix multiply: cyan row A × amber col B -> bright emerald C!
          const inRow = c.iy === activeRow;
          const inCol = c.ix === activeCol;
          if (inRow && inCol) {
            act = 1.0;
            tmpColor.set('#ffffff').lerp(cEmerald, 0.35).multiplyScalar(1.5);
          } else if (inRow) {
            act = 0.68;
            tmpColor.copy(cIdle).lerp(cCyan, 0.85);
          } else if (inCol) {
            act = 0.68;
            tmpColor.copy(cIdle).lerp(cAmber, 0.85);
          } else {
            const residual = 0.5 + 0.5 * Math.sin(time * 2.0 + c.ix * 0.7 + c.iy * 0.5);
            act = residual * 0.22;
            tmpColor.copy(cIdle).lerp(cEmerald, act);
          }
        } else {
          // Coalesced memory bursts rising up columns from HBM bus into aligned warps
          const burstPhase = (time * 3.6 - c.iy * 0.32 + (c.iz % 2) * 0.5) % 3.2;
          act = burstPhase >= 0 && burstPhase < 1.0 ? Math.sin(burstPhase * Math.PI) : 0.08;
          tmpColor.copy(cIdle).lerp(cCyan, act * 0.85).lerp(cEmerald, act * 0.45);
        }

        const scale = 0.66 + act * (0.42 + emphasis * 0.22);
        dummy.position.set(c.x, c.y, c.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        coresMesh.setMatrixAt(i, dummy.matrix);

        tmpColor.multiplyScalar(0.85 + emphasis * 0.45);
        coresMesh.setColorAt(i, tmpColor);
      }

      coresMesh.instanceMatrix.needsUpdate = true;
      coresMesh.instanceColor.needsUpdate = true;
    },
  };
}
