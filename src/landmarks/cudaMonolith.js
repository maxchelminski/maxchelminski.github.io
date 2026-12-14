import * as THREE from 'three';

/**
 * Landmark 03: CUDA Studio — The Parallel Tensor Monolith
 * Restores the sleek original Rain World brutalist GPU compute shrine (twin 14-row fin-stack
 * cooling towers, curved copper heat-pipes, overhead SM controller bridge, and volumetric
 * 8×8×4 = 256-core 3D tensor lattice) with hardware-accurate animations on the 3D array:
 * - `tiled-gemm`: True 4×4 Shared-Memory Tiled Matrix GEMM across the 4 depth planes:
 *     iz=0: Matrix A (8×8) loading active 4×4 tile A[ty, k] (cyan, active col k*4+p highlighted)
 *     iz=1: Matrix B (8×8) loading active 4×4 tile B[k, tx] (amber, active row k*4+p highlighted)
 *     iz=2: Shared-memory 4×4 outer-product broadcast wave (col p ⊗ row p across all 16 threads)
 *     iz=3: Output Matrix C (8×8) accumulating active 4×4 tile C[ty, tx] in parallel (emerald)
 * - `warp-wave`: Lockstep 32-thread SIMD warps (each horizontal 8×4 slab = 32 lanes)
 * - `coalesced`: Aligned 32-lane coalesced HBM cache-line bursts rising through the 8×4 warp slabs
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

  // --- 1. Original Deep-Rooted Cooling Plinth & HBM Bus-Bar Channels ---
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

  [-2.85, 2.85].forEach((bz) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.08, 0.12), phosphorStripMat);
    strip.position.set(0, 1.26, bz);
    root.add(strip);
  });

  // --- 2. Original Twin Flanking Heat-Sink Fin Towers & Overhead SM Bridge ---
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

  const FIN_ROWS = 14;
  const finGeo = new THREE.BoxGeometry(2.28, 0.09, 4.75);
  const finsMesh = new THREE.InstancedMesh(finGeo, darkArmorMat, FIN_ROWS * 2);
  let fIdx = 0;
  for (const side of [-1, 1]) {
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

  [-1, 1].forEach((side) => {
    [-1.1, 1.1].forEach((pz) => {
      const pipeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 2.5, 1.2, pz),
        new THREE.Vector3(side * 4.95, 3.2, pz),
        new THREE.Vector3(side * 4.95, 7.4, pz),
        new THREE.Vector3(side * 2.8, 9.0, pz),
      ]);
      const pipe = new THREE.Mesh(new THREE.TubeGeometry(pipeCurve, 18, 0.11, 8, false), copperMat);
      pipe.castShadow = true;
      root.add(pipe);
    });
  });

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

  [-3.8, 3.8].forEach((ax, idx) => {
    const h = idx === 0 ? 2.6 : 1.9;
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.09, h, 6), darkArmorMat);
    ant.position.set(ax, 10.2 + h * 0.5, -1.4);
    root.add(ant);
  });

  // --- 3. Volumetric 8 × 8 × 4 (256-Core) Parallel Thread-Block / Tensor Array ---
  const matrixGroup = new THREE.Group();
  matrixGroup.position.set(0, 5.05, 0);
  root.add(matrixGroup);

  const NX = 8;
  const NY = 8;
  const NZ = 4;
  const TILE = 4;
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
          tx: Math.floor(ix / TILE),
          ty: Math.floor(iy / TILE),
          x: (ix - (NX - 1) * 0.5) * spacingX,
          y: (iy - (NY - 1) * 0.5) * spacingY,
          z: (iz - (NZ - 1) * 0.5) * spacingZ,
        });
      }
    }
  }

  // Outer emerald wireframe tensor bounding cage
  const cageMat = new THREE.LineBasicMaterial({
    color: '#6be885',
    transparent: true,
    opacity: 0.34,
  });
  const cage = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(5.1, 5.1, 2.85)),
    cageMat
  );
  matrixGroup.add(cage);

  // Subtle 4×4 sub-tile wireframe frames (visible in `tiled-gemm` mode to highlight active A, B, and C tiles!)
  const subTileSpan = TILE * spacingX - 0.1;
  function makeTileFrame(colorHex) {
    return new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(subTileSpan, subTileSpan, 0.42)),
      new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.72 })
    );
  }
  const tileFrameA = makeTileFrame('#5eead4');
  const tileFrameB = makeTileFrame('#ffbe64');
  const tileFrameC = makeTileFrame('#6ef78c');
  matrixGroup.add(tileFrameA, tileFrameB, tileFrameC);

  function tileCenterCoord(tileIdx) {
    // tileIdx 0 -> indices 0..3 (center 1.5); tileIdx 1 -> indices 4..7 (center 5.5)
    const centerIdx = tileIdx * TILE + 1.5;
    return (centerIdx - (NX - 1) * 0.5) * spacingX;
  }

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
  const cHot = new THREE.Color('#ecfff4');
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
      cageMat.opacity = 0.2 + emphasis * 0.36;
      matrixGroup.rotation.y = Math.sin(time * 0.28) * 0.14;

      const showGemmFrames = activeMode === 'tiled-gemm';
      tileFrameA.visible = showGemmFrames;
      tileFrameB.visible = showGemmFrames;
      tileFrameC.visible = showGemmFrames;

      // Precompute 4×4 Tiled GEMM state: 4 output tiles (ty, tx) × 2 shared-memory k-tiles × 4 inner steps p=0..3
      const gemmStep = Math.floor(time * 3.0) % 32; // 4 C-tiles * (2 k-tiles * 4 p-steps) = 32 steps
      const cTileLinear = Math.floor(gemmStep / 8); // 0..3
      const targetTy = Math.floor(cTileLinear / 2); // 0 (bottom 4 rows) or 1 (top 4 rows)
      const targetTx = cTileLinear % 2; // 0 (left 4 cols) or 1 (right 4 cols)
      const kTile = Math.floor((gemmStep % 8) / 4); // 0 or 1
      const pStep = gemmStep % 4; // 0..3 inner outer-product index within the 4×4 tile

      if (showGemmFrames) {
        const zPlane = (iz) => (iz - (NZ - 1) * 0.5) * spacingZ;
        tileFrameA.position.set(tileCenterCoord(kTile), tileCenterCoord(targetTy), zPlane(0));
        tileFrameB.position.set(tileCenterCoord(targetTx), tileCenterCoord(kTile), zPlane(1));
        tileFrameC.position.set(tileCenterCoord(targetTx), tileCenterCoord(targetTy), zPlane(3));
      }

      const warpPlane = (time * 3.0) % (NY + 2);

      for (let i = 0; i < CORE_COUNT; i++) {
        const c = cores[i];
        let act = 0;

        if (activeMode === 'warp-wave') {
          // Each horizontal 8×4 slab (32 cores) is one 32-thread SIMD warp sweeping in lockstep
          const dist = Math.abs(c.iy - (warpPlane - 1));
          act = Math.max(0, 1 - dist * 0.72);
          tmpColor.copy(cIdle).lerp(cEmerald, act);
          if (act > 0.75) tmpColor.lerp(cAmber, (act - 0.75) * 2.2);
        } else if (activeMode === 'tiled-gemm') {
          // Depth-layered 4×4 Shared-Memory Tiled GEMM on the 8×8×4 lattice:
          if (c.iz === 0) {
            // Plane 0 (Matrix A): active 4×4 tile is (ty = targetTy, tx = kTile)
            const inTileA = c.ty === targetTy && c.tx === kTile;
            const isColP = inTileA && c.ix % TILE === pStep;
            act = isColP ? 1.0 : inTileA ? 0.66 : 0.1;
            tmpColor.copy(cIdle).lerp(isColP ? cHot : cCyan, isColP ? 0.95 : act * 1.15);
          } else if (c.iz === 1) {
            // Plane 1 (Matrix B): active 4×4 tile is (ty = kTile, tx = targetTx)
            const inTileB = c.ty === kTile && c.tx === targetTx;
            const isRowP = inTileB && c.iy % TILE === pStep;
            act = isRowP ? 1.0 : inTileB ? 0.66 : 0.1;
            tmpColor.copy(cIdle).lerp(isRowP ? cHot : cAmber, isRowP ? 0.95 : act * 1.15);
          } else if (c.iz === 2) {
            // Plane 2 (Shared-memory FMA stage): 4×4 block (targetTy, targetTx) flashes outer product
            const inWorkBlock = c.ty === targetTy && c.tx === targetTx;
            const crossHit = inWorkBlock && (c.ix % TILE === pStep || c.iy % TILE === pStep);
            act = crossHit ? 0.88 : inWorkBlock ? 0.42 : 0.08;
            tmpColor.copy(cIdle).lerp(cCyan, act * 0.55).lerp(cAmber, act * 0.45);
          } else {
            // Plane 3 (Front Output Matrix C): all 16 threads of 4×4 tile (targetTy, targetTx) accumulate together!
            const tileOrder = c.ty * 2 + c.tx;
            if (tileOrder < cTileLinear) {
              act = 0.62;
              tmpColor.copy(cIdle).lerp(cEmerald, 0.78);
            } else if (tileOrder === cTileLinear) {
              const accumProgress = (kTile * 4 + pStep + 1) / 8;
              act = 0.52 + accumProgress * 0.48;
              tmpColor.copy(cIdle).lerp(cEmerald, 0.35 + accumProgress * 0.65).lerp(cHot, 0.22);
            } else {
              const residual = 0.5 + 0.5 * Math.sin(time * 1.8 + c.ix * 0.6 + c.iy * 0.5);
              act = residual * 0.14;
              tmpColor.copy(cIdle).lerp(cEmerald, act);
            }
          }
        } else {
          // Coalesced 32-thread (8×4) cache-line bursts rising cleanly across aligned warp planes
          const burstPhase = (time * 3.4 - c.iy * 0.34) % 3.0;
          act = burstPhase >= 0 && burstPhase < 0.95 ? Math.sin((burstPhase / 0.95) * Math.PI) : 0.08;
          tmpColor.copy(cIdle).lerp(cCyan, act * 0.82).lerp(cEmerald, act * 0.48);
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
