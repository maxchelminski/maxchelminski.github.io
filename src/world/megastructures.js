import * as THREE from 'three';

/**
 * Rain World–inspired megastructure horizon:
 * - Colossal layered Iterator superstructures ("Cans") set deep in the storm mist with
 *   faintly glowing underbelly city/ventilation grids, diagonal buttress legs, and sky-bridges
 * - Detailed elevated industrial viaduct / transit pipeway with collapsed central span
 * - Sweeping catenary umbilical cables & synchronized aviation warning beacons
 */
export function createMegastructures(concreteMaps, metalTexture, megaLightsTexture) {
  const group = new THREE.Group();

  const megaConcreteMat = new THREE.MeshStandardMaterial({
    map: concreteMaps.map,
    bumpMap: concreteMaps.bumpMap,
    bumpScale: 0.1,
    color: '#49545b',
    roughness: 0.9,
    metalness: 0.14,
  });

  const darkSteelMat = new THREE.MeshStandardMaterial({
    map: metalTexture,
    color: '#323c44',
    roughness: 0.78,
    metalness: 0.42,
  });

  const trenchLightsMat = new THREE.MeshBasicMaterial({
    map: megaLightsTexture,
    color: '#ffdca8',
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    fog: false,
  });

  const beacons = [];
  const beaconGeo = new THREE.SphereGeometry(0.55, 8, 8);

  function addBeacon(x, y, z, colorHex = '#ff5f58', phase = 0) {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    const mesh = new THREE.Mesh(beaconGeo, mat);
    mesh.position.set(x, y, z);
    group.add(mesh);
    beacons.push({ mat, baseColor: new THREE.Color(colorHex), phase });
  }

  /**
   * Colossal distant Rain World Iterator superstructure ("Can") framed fully in the horizon mist.
   */
  function buildHorizonIterator({ x, z, width, height, depth, legHeight, rotY = 0 }) {
    const can = new THREE.Group();
    can.position.set(x, -2, z);
    can.rotation.y = rotY;

    // Lower cantilevered chassis
    const lowerHull = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.94, height * 0.36, depth * 0.94),
      darkSteelMat
    );
    lowerHull.position.y = legHeight + height * 0.18;
    can.add(lowerHull);

    // Recessed equatorial trench core + subtle glowing maintenance city-grid lights
    const trenchCore = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.90, height * 0.22, depth * 0.90),
      darkSteelMat
    );
    trenchCore.position.y = legHeight + height * 0.44;
    can.add(trenchCore);

    const trenchGlow = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.91, height * 0.18, depth * 0.91),
      trenchLightsMat
    );
    trenchGlow.position.y = legHeight + height * 0.44;
    can.add(trenchGlow);

    // Upper monumental concrete slab
    const upperHull = new THREE.Mesh(
      new THREE.BoxGeometry(width, height * 0.48, depth),
      megaConcreteMat
    );
    upperHull.position.y = legHeight + height * 0.76;
    can.add(upperHull);

    // Stepped citadel & cooling towers on the superstructure roof
    const citadel = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.52, height * 0.24, depth * 0.56),
      megaConcreteMat
    );
    citadel.position.set(-width * 0.1, legHeight + height * 1.12, 0);
    can.add(citadel);

    for (let i = 0; i < 3; i++) {
      const stackH = 5 + (i === 1 ? 7 : 3.5);
      const stack = new THREE.Mesh(
        new THREE.CylinderGeometry(width * 0.025, width * 0.04, stackH, 8),
        darkSteelMat
      );
      stack.position.set(
        width * (-0.28 + i * 0.28),
        legHeight + height + stackH * 0.5,
        (i - 1) * 2.5
      );
      can.add(stack);
    }

    // Splayed brutalist pylon legs + diagonal cross-buttresses
    const legGeo = new THREE.BoxGeometry(width * 0.09, legHeight + 6, depth * 0.12);
    const legOffsets = [
      [-width * 0.36, -depth * 0.32, 0.05],
      [width * 0.36, -depth * 0.32, -0.05],
      [-width * 0.36, depth * 0.32, 0.05],
      [width * 0.36, depth * 0.32, -0.05],
    ];
    legOffsets.forEach(([lx, lz, leanZ]) => {
      const leg = new THREE.Mesh(legGeo, darkSteelMat);
      leg.position.set(lx, legHeight * 0.5 - 2, lz);
      leg.rotation.z = leanZ;
      can.add(leg);
    });

    // Horizontal & diagonal megatruss girders between legs
    const crossBeam = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.78, 1.5, 1.5),
      darkSteelMat
    );
    crossBeam.position.set(0, legHeight * 0.58, depth * 0.32);
    can.add(crossBeam);

    const diagBrace = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.82, 0.9, 0.9),
      darkSteelMat
    );
    diagBrace.position.set(0, legHeight * 0.42, -depth * 0.32);
    diagBrace.rotation.z = 0.34;
    can.add(diagBrace);

    group.add(can);

    // Rooftop aviation strobe beacon
    const tip = new THREE.Vector3(0, legHeight + height + 10.5, 0)
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY)
      .add(new THREE.Vector3(x, -2, z));
    addBeacon(tip.x, tip.y, tip.z, '#ff5f58', x * 0.09);
  }

  // Horizon ring of colossal Rain World superstructures (proportioned so full superstructure + roof stacks frame cleanly in the sky!)
  buildHorizonIterator({ x: -76, z: -116, width: 42, height: 11.5, depth: 22, legHeight: 16.5, rotY: 0.28 });
  buildHorizonIterator({ x: 8, z: -136, width: 54, height: 13.5, depth: 26, legHeight: 19.5, rotY: -0.06 });
  buildHorizonIterator({ x: 84, z: -110, width: 38, height: 11.0, depth: 20, legHeight: 15.5, rotY: -0.32 });
  buildHorizonIterator({ x: -115, z: -36, width: 34, height: 11.0, depth: 20, legHeight: 15.0, rotY: 0.78 });
  buildHorizonIterator({ x: 118, z: -22, width: 36, height: 11.0, depth: 20, legHeight: 14.5, rotY: -0.84 });

  // High-altitude sky-bridge spanning between the central and western superstructures
  const skyBridge = new THREE.Mesh(new THREE.BoxGeometry(88, 1.4, 2.2), darkSteelMat);
  skyBridge.position.set(-34, 21.5, -126);
  skyBridge.rotation.y = -0.24;
  group.add(skyBridge);

  // --- Mid-Distant Broken Industrial Viaduct Marching Across the Northern Steppe ---
  const pierPositions = [
    [-56, -46],
    [-39, -48],
    [-22, -49],
    [14, -50],
    [32, -48],
    [50, -44],
  ];

  pierPositions.forEach(([px, pz], idx) => {
    const h = 13.5 + (idx % 2) * 1.2;

    // Tapered twin-column industrial pier
    const pier = new THREE.Mesh(new THREE.BoxGeometry(2.1, h, 3.0), darkSteelMat);
    pier.position.set(px, h * 0.5 - 1.2, pz);
    group.add(pier);

    // Beveled concrete hammerhead cap
    const cap = new THREE.Mesh(new THREE.BoxGeometry(5.0, 1.35, 3.8), megaConcreteMat);
    cap.position.set(px, h - 0.8, pz);
    group.add(cap);

    // Overhead gantry portal frame atop the viaduct
    const mastL = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 4.2, 6), darkSteelMat);
    mastL.position.set(px - 1.6, h + 1.8, pz);
    group.add(mastL);

    // Deck spans (leaving a dramatic collapsed chasm in the middle between idx 2 and 3!)
    if (idx === 0 || idx === 1 || idx === 3 || idx === 4) {
      const [nx, nz] = pierPositions[idx + 1];
      const spanLen = Math.hypot(nx - px, nz - pz);
      const angle = -Math.atan2(nz - pz, nx - px);

      const deck = new THREE.Mesh(new THREE.BoxGeometry(spanLen, 1.15, 2.6), megaConcreteMat);
      deck.position.set((px + nx) * 0.5, h - 0.05, (pz + nz) * 0.5);
      deck.rotation.y = angle;
      group.add(deck);

      // Underslung steel pipe conduit
      const pipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, spanLen, 8),
        darkSteelMat
      );
      pipe.rotation.z = Math.PI * 0.5;
      pipe.rotation.y = angle;
      pipe.position.set((px + nx) * 0.5, h - 1.05, (pz + nz) * 0.5);
      group.add(pipe);
    }

    // Broken cantilevered stub jutting into the collapsed central gap
    if (idx === 2 || idx === 3) {
      const dir = idx === 2 ? 1 : -1;
      const stub = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.95, 2.3), darkSteelMat);
      stub.position.set(px + dir * 2.8, h - 0.35, pz);
      stub.rotation.z = -dir * 0.09;
      group.add(stub);

      addBeacon(px, h + 3.9, pz, '#f5b864', idx * 1.7);
    }
  });

  // --- Sweeping Catenary Transmission & Umbilical Cables ---
  const cableMat = new THREE.LineBasicMaterial({
    color: '#202930',
    transparent: true,
    opacity: 0.68,
  });

  function addCatenary(p1, p2, sag = 4.5) {
    const pts = [];
    const segs = 22;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const v = new THREE.Vector3().lerpVectors(p1, p2, t);
      v.y -= Math.sin(t * Math.PI) * sag;
      pts.push(v);
    }
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), cableMat));
  }

  addCatenary(new THREE.Vector3(-56, 14.5, -46), new THREE.Vector3(-74, 21, -110), 7.5);
  addCatenary(new THREE.Vector3(-22, 14.2, -49), new THREE.Vector3(14, 14.8, -50), 5.2);
  addCatenary(new THREE.Vector3(32, 14.5, -48), new THREE.Vector3(82, 20, -106), 7.2);
  addCatenary(new THREE.Vector3(-22, 13.2, -49), new THREE.Vector3(-23.5, 11.4, -18.5), 3.8);
  addCatenary(new THREE.Vector3(-23.5, 11.4, -18.5), new THREE.Vector3(-15.2, 9.6, 15.8), 3.8);
  addCatenary(new THREE.Vector3(32, 13.5, -48), new THREE.Vector3(15.2, 14.2, -6.5), 4.6);

  return {
    group,
    update(time) {
      for (const b of beacons) {
        const pulse = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(time * 2.1 + b.phase), 4.0);
        b.mat.color.copy(b.baseColor).multiplyScalar(0.5 + pulse * 1.4);
      }
    },
  };
}
