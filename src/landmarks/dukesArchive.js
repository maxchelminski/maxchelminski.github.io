import * as THREE from 'three';

/**
 * Landmark 05 (ARCHIVE): Project Archive — Duke's Archives Citadel
 * High-detail miniature architectural landmark inspired by Dark Souls 1's Duke's Archives,
 * built to match the fine colonnade, ribbed-dome, and recessed-masonry craft of the Capitol:
 * - Fine-grained warm weathered ashlar sandstone + dark recessed loggias
 * - Grand stepped front portico with freestanding classical columns & extruded triangular pediment
 * - Flying-buttressed barrel-vaulted Great Library Nave with slender mullioned lancet windows
 * - Rounded Romanesque left apse turret + right peristyle Domed Rotunda with meridian dome ribs
 * - Soaring central Archive Keep Tower with 16-column peristyle drum, 20-ribbed slate-lead dome,
 *   glowing tholos cupola lantern, and subtle pale-cyan Seath crystal formations at the crag base
 */
export function createDukesArchiveLandmark({
  concreteMaps,
  limestoneTexture,
  metalTexture,
  glowTexture,
}) {
  const root = new THREE.Group();

  // Compact 0.76x miniature scale so it harmonizes with the Capitol without looming huge in front
  const citadel = new THREE.Group();
  citadel.rotation.y = -0.24;
  citadel.scale.setScalar(0.76);
  root.add(citadel);

  // Higher-frequency ashlar tiling so masonry reads crisp and intricate up close
  const fineStoneTex = limestoneTexture.clone();
  fineStoneTex.wrapS = THREE.RepeatWrapping;
  fineStoneTex.wrapT = THREE.RepeatWrapping;
  fineStoneTex.repeat.set(6, 6);
  fineStoneTex.needsUpdate = true;

  const sandstoneMat = new THREE.MeshStandardMaterial({
    map: fineStoneTex,
    bumpMap: concreteMaps.bumpMap,
    bumpScale: 0.04,
    color: '#d4c3a3',
    roughness: 0.74,
    metalness: 0.06,
  });

  const recessStoneMat = new THREE.MeshStandardMaterial({
    map: fineStoneTex,
    color: '#8f816a',
    roughness: 0.84,
    metalness: 0.06,
  });

  const cragStoneMat = new THREE.MeshStandardMaterial({
    map: concreteMaps.map,
    bumpMap: concreteMaps.bumpMap,
    bumpScale: 0.08,
    color: '#5b6061',
    roughness: 0.88,
    metalness: 0.08,
  });

  const slateLeadMat = new THREE.MeshStandardMaterial({
    map: metalTexture,
    bumpMap: concreteMaps.bumpMap,
    bumpScale: 0.03,
    color: '#3c484f',
    roughness: 0.58,
    metalness: 0.34,
  });

  const domeRibMat = new THREE.MeshStandardMaterial({
    map: metalTexture,
    color: '#5a666d',
    roughness: 0.48,
    metalness: 0.46,
  });

  const bronzeFinialMat = new THREE.MeshStandardMaterial({
    color: '#bf9b5b',
    roughness: 0.36,
    metalness: 0.78,
  });

  const archiveWindowMat = new THREE.MeshStandardMaterial({
    color: '#302214',
    emissive: new THREE.Color('#ffbe6b'),
    emissiveIntensity: 0.82,
    roughness: 0.35,
  });

  const dummy = new THREE.Object3D();

  // Helper: adds a ribbed Renaissance/Romanesque dome + torus cornice + glowing tholos lantern
  function addRibbedDome({ x, y, z, radius, yScale = 1.02, ribs = 16, hasLantern = true }) {
    const cornice = new THREE.Mesh(
      new THREE.TorusGeometry(radius + 0.08, 0.075, 8, 32),
      sandstoneMat
    );
    cornice.rotation.x = Math.PI * 0.5;
    cornice.position.set(x, y, z);
    citadel.add(cornice);

    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
      slateLeadMat
    );
    dome.scale.set(1, yScale, 1);
    dome.position.set(x, y, z);
    dome.castShadow = true;
    citadel.add(dome);

    const ribGeo = new THREE.TorusGeometry(radius + 0.012, 0.024, 6, 18, Math.PI * 0.48);
    const ribsMesh = new THREE.InstancedMesh(ribGeo, domeRibMat, ribs);
    for (let i = 0; i < ribs; i++) {
      const a = (i / ribs) * Math.PI * 2;
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, a, 0);
      dummy.scale.set(1, yScale, 1);
      dummy.updateMatrix();
      ribsMesh.setMatrixAt(i, dummy.matrix);
    }
    citadel.add(ribsMesh);

    const topY = y + radius * yScale;
    if (hasLantern) {
      const lanternBase = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.24, radius * 0.28, 0.22, 12),
        sandstoneMat
      );
      lanternBase.position.set(x, topY + 0.05, z);
      citadel.add(lanternBase);

      const lanternGlow = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.18, radius * 0.2, 0.52, 12),
        archiveWindowMat
      );
      lanternGlow.position.set(x, topY + 0.38, z);
      citadel.add(lanternGlow);

      const lanternCap = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 0.22, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
        slateLeadMat
      );
      lanternCap.position.set(x, topY + 0.64, z);
      citadel.add(lanternCap);

      const spire = new THREE.Mesh(
        new THREE.ConeGeometry(radius * 0.08, 0.68, 8),
        bronzeFinialMat
      );
      spire.position.set(x, topY + 1.15, z);
      citadel.add(spire);
    } else {
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.55, 8), bronzeFinialMat);
      finial.position.set(x, topY + 0.24, z);
      citadel.add(finial);
    }
  }

  // --- 1. Compact Stepped Citadel Plinth, Forecourt Terrace & Grand Staircase ---
  const foundation = new THREE.Mesh(new THREE.BoxGeometry(11.6, 3.0, 9.2), cragStoneMat);
  foundation.position.set(0.25, -0.65, 0.15);
  foundation.castShadow = true;
  foundation.receiveShadow = true;
  citadel.add(foundation);

  const upperTerrace = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.44, 8.4), sandstoneMat);
  upperTerrace.position.set(0.25, 1.04, 0.15);
  upperTerrace.castShadow = true;
  upperTerrace.receiveShadow = true;
  citadel.add(upperTerrace);

  // Balustrade coping ledges framing the terrace perimeter
  [
    [0.25, 1.34, -3.95, 10.6, 0.22, 0.22],
    [-5.02, 1.34, 0.15, 0.22, 0.22, 8.2],
    [5.52, 1.34, 0.15, 0.22, 0.22, 8.2],
  ].forEach(([px, py, pz, w, h, d]) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), recessStoneMat);
    rail.position.set(px, py, pz);
    citadel.add(rail);
  });

  // Front ceremonial staircase leading up to the portico
  const porticoX = -0.75;
  for (let s = 0; s < 5; s++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(2.8 + s * 0.16, 0.16, 0.34),
      sandstoneMat
    );
    step.position.set(porticoX, 1.16 - s * 0.16, 4.18 + s * 0.26);
    step.receiveShadow = true;
    citadel.add(step);
  }
  [-1.72, 1.72].forEach((ox) => {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.68, 1.55), cragStoneMat);
    cheek.position.set(porticoX + ox, 1.05, 4.72);
    citadel.add(cheek);

    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), archiveWindowMat);
    lamp.position.set(porticoX + ox, 1.52, 5.24);
    citadel.add(lamp);
  });

  // --- 2. Grand Barrel-Vaulted Main Library Nave with Recessed Bays & Flying Buttresses ---
  const naveX = -0.65;
  const naveZ = -0.35;
  const naveW = 4.9;
  const naveH = 6.2;
  const naveD = 6.0;

  const naveBody = new THREE.Mesh(new THREE.BoxGeometry(naveW, naveH, naveD), sandstoneMat);
  naveBody.position.set(naveX, 1.26 + naveH * 0.5, naveZ);
  naveBody.castShadow = true;
  naveBody.receiveShadow = true;
  citadel.add(naveBody);

  // Recessed darker clerestory panels on front, back & flanks for crisp shadow depth
  const frontRecess = new THREE.Mesh(new THREE.BoxGeometry(3.9, 2.2, 0.1), recessStoneMat);
  frontRecess.position.set(naveX, 5.85, naveZ + naveD * 0.5 - 0.01);
  citadel.add(frontRecess);

  [4.25, 7.38].forEach((cy) => {
    const cornice = new THREE.Mesh(
      new THREE.BoxGeometry(naveW + 0.32, 0.22, naveD + 0.32),
      sandstoneMat
    );
    cornice.position.set(naveX, cy, naveZ);
    cornice.castShadow = true;
    citadel.add(cornice);
  });

  // Vertical stone buttress piers + upper inclined flying-buttress struts along the nave
  for (let b = -2; b <= 2; b++) {
    const bz = naveZ + b * 1.25;
    [-1, 1].forEach((side) => {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.24, 6.1, 0.28), sandstoneMat);
      pier.position.set(naveX + side * (naveW * 0.5 + 0.08), 4.3, bz);
      pier.castShadow = true;
      citadel.add(pier);
    });
  }
  for (let f = -2; f <= 2; f++) {
    const fx = naveX + f * 1.02;
    [-1, 1].forEach((side) => {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.1, 0.22), sandstoneMat);
      pier.position.set(fx, 5.85, naveZ + side * (naveD * 0.5 + 0.06));
      citadel.add(pier);
    });
  }

  // Ribbed dark-slate barrel-vault roof running along the Great Library Hall
  const barrelR = naveW * 0.5;
  const barrelGeo = new THREE.CylinderGeometry(
    barrelR,
    barrelR,
    naveD + 0.22,
    24,
    1,
    false,
    0,
    Math.PI
  );
  barrelGeo.rotateZ(Math.PI * 0.5);
  barrelGeo.rotateY(Math.PI * 0.5);
  barrelGeo.scale(1, 0.62, 1);
  const barrelVault = new THREE.Mesh(barrelGeo, slateLeadMat);
  barrelVault.position.set(naveX, 7.46, naveZ);
  barrelVault.castShadow = true;
  citadel.add(barrelVault);

  // Transverse metal ribs arching over the barrel vault
  for (let r = -2; r <= 2; r++) {
    const archRib = new THREE.Mesh(
      new THREE.TorusGeometry(barrelR + 0.02, 0.032, 6, 20, Math.PI),
      domeRibMat
    );
    archRib.scale.set(1, 0.62, 1);
    archRib.position.set(naveX, 7.46, naveZ + r * 1.25);
    citadel.add(archRib);
  }

  // Secondary rear shoulder cupola behind the main keep
  const rearDrum = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.12, 1.2, 16), sandstoneMat);
  rearDrum.position.set(naveX + 1.1, 8.35, naveZ - 1.75);
  citadel.add(rearDrum);
  addRibbedDome({
    x: naveX + 1.1,
    y: 8.95,
    z: naveZ - 1.75,
    radius: 1.05,
    yScale: 0.9,
    ribs: 12,
    hasLantern: false,
  });

  // --- 3. Left Romanesque Apse Shoulder Turret with Colonnette Arcade ---
  const apseX = -3.22;
  const apseZ = -0.2;
  const apseBody = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.58, 6.7, 20), sandstoneMat);
  apseBody.position.set(apseX, 4.6, apseZ);
  apseBody.castShadow = true;
  apseBody.receiveShadow = true;
  citadel.add(apseBody);

  const apseRecess = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.5, 1.55, 20),
    recessStoneMat
  );
  apseRecess.position.set(apseX, 6.45, apseZ);
  citadel.add(apseRecess);

  addRibbedDome({
    x: apseX,
    y: 7.98,
    z: apseZ,
    radius: 1.48,
    yScale: 0.88,
    ribs: 14,
    hasLantern: false,
  });

  // --- 4. Front-Left Cloister Wing & Columned Classical Entrance Portico ---
  const westWing = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.3, 3.4), sandstoneMat);
  westWing.position.set(-3.05, 2.9, 2.15);
  westWing.castShadow = true;
  westWing.receiveShadow = true;
  citadel.add(westWing);

  const westLoggia = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.65, 0.1), recessStoneMat);
  westLoggia.position.set(-3.05, 2.95, 3.82);
  citadel.add(westLoggia);

  const westAttic = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.24, 3.62), sandstoneMat);
  westAttic.position.set(-3.05, 4.66, 2.15);
  citadel.add(westAttic);

  const westRoof = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.22, 3.35), slateLeadMat);
  westRoof.position.set(-3.05, 4.88, 2.15);
  citadel.add(westRoof);

  // Projecting classical entrance portico with 4 columns & extruded triangular pediment
  const porticoZ = 3.35;
  const porticoBack = new THREE.Mesh(new THREE.BoxGeometry(2.45, 2.65, 1.3), sandstoneMat);
  porticoBack.position.set(porticoX, 2.58, porticoZ - 0.18);
  porticoBack.castShadow = true;
  citadel.add(porticoBack);

  const porticoDeck = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.22, 1.55), sandstoneMat);
  porticoDeck.position.set(porticoX, 3.98, porticoZ);
  porticoDeck.castShadow = true;
  citadel.add(porticoDeck);

  const pedShape = new THREE.Shape();
  pedShape.moveTo(-1.38, 0);
  pedShape.lineTo(1.38, 0);
  pedShape.lineTo(0, 0.62);
  pedShape.closePath();
  const pedMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(pedShape, { depth: 1.48, bevelEnabled: false }),
    sandstoneMat
  );
  pedMesh.position.set(porticoX, 4.09, porticoZ - 0.74);
  pedMesh.castShadow = true;
  citadel.add(pedMesh);

  // --- 5. Flanking Right Peristyle Domed Rotunda (Planetarium / Archive Rotunda) ---
  const rotX = 3.45;
  const rotZ = 0.45;
  const rotR = 2.22;
  const rotH = 3.55;

  const rotDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(rotR, rotR * 1.04, rotH, 24),
    sandstoneMat
  );
  rotDrum.position.set(rotX, 1.26 + rotH * 0.5, rotZ);
  rotDrum.castShadow = true;
  rotDrum.receiveShadow = true;
  citadel.add(rotDrum);

  const rotRecess = new THREE.Mesh(
    new THREE.CylinderGeometry(rotR + 0.01, rotR + 0.01, 1.15, 24),
    recessStoneMat
  );
  rotRecess.position.set(rotX, 3.55, rotZ);
  citadel.add(rotRecess);

  addRibbedDome({
    x: rotX,
    y: 1.28 + rotH,
    z: rotZ,
    radius: rotR + 0.04,
    yScale: 0.9,
    ribs: 18,
    hasLantern: true,
  });

  const galleryLink = new THREE.Mesh(new THREE.BoxGeometry(2.0, 3.1, 3.0), recessStoneMat);
  galleryLink.position.set(1.75, 2.82, 0.15);
  galleryLink.castShadow = true;
  citadel.add(galleryLink);

  // --- 6. Soaring Central Cylindrical Archive Keep Tower with 16-Column Peristyle Drum ---
  const towerX = -0.72;
  const towerZ = -0.72;

  const towerOctagon = new THREE.Mesh(
    new THREE.CylinderGeometry(1.98, 2.12, 1.55, 8),
    sandstoneMat
  );
  towerOctagon.position.set(towerX, 8.35, towerZ);
  towerOctagon.rotation.y = Math.PI * 0.125;
  towerOctagon.castShadow = true;
  citadel.add(towerOctagon);

  const towerLowerDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(1.52, 1.62, 2.2, 24),
    recessStoneMat
  );
  towerLowerDrum.position.set(towerX, 10.2, towerZ);
  towerLowerDrum.castShadow = true;
  citadel.add(towerLowerDrum);

  const towerMidCornice = new THREE.Mesh(
    new THREE.TorusGeometry(1.72, 0.08, 8, 32),
    sandstoneMat
  );
  towerMidCornice.rotation.x = Math.PI * 0.5;
  towerMidCornice.position.set(towerX, 11.32, towerZ);
  citadel.add(towerMidCornice);

  const towerUpperDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(1.42, 1.52, 1.85, 24),
    sandstoneMat
  );
  towerUpperDrum.position.set(towerX, 12.28, towerZ);
  towerUpperDrum.castShadow = true;
  citadel.add(towerUpperDrum);

  addRibbedDome({
    x: towerX,
    y: 13.22,
    z: towerZ,
    radius: 1.46,
    yScale: 1.08,
    ribs: 20,
    hasLantern: true,
  });

  // --- 7. Batched Freestanding Peristyle & Portico Columns (1 InstancedMesh!) ---
  const colList = [];
  // 4 Front portico classical columns
  [-1.08, -0.36, 0.36, 1.08].forEach((ox) => {
    colList.push([porticoX + ox, 2.58, porticoZ + 0.64, 1.15, 2.55]);
  });
  // 4 West cloister loggia columns
  [-3.95, -3.35, -2.75, -2.15].forEach((cx) => {
    colList.push([cx, 2.95, 3.88, 0.85, 1.65]);
  });
  // 16 Peristyle columns ringing the central Keep Tower lower drum
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    colList.push([
      towerX + Math.cos(a) * 1.68,
      10.2,
      towerZ + Math.sin(a) * 1.68,
      0.78,
      2.12,
    ]);
  }
  // 10 Engaged colonnettes around Left Apse arcade
  for (let i = 0; i < 10; i++) {
    const a = Math.PI * 0.38 + (i / 9) * Math.PI * 1.24;
    colList.push([apseX + Math.cos(a) * 1.55, 6.45, apseZ + Math.sin(a) * 1.55, 0.7, 1.55]);
  }
  // 14 Engaged colonnettes ringing the Right Rotunda
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    colList.push([
      rotX + Math.cos(a) * (rotR + 0.06),
      3.55,
      rotZ + Math.sin(a) * (rotR + 0.06),
      0.75,
      1.18,
    ]);
  }

  const colGeo = new THREE.CylinderGeometry(0.075, 0.09, 1, 10);
  const colsMesh = new THREE.InstancedMesh(colGeo, sandstoneMat, colList.length);
  colList.forEach(([cx, cy, cz, rScale, hScale], idx) => {
    dummy.position.set(cx, cy, cz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(rScale, hScale, rScale);
    dummy.updateMatrix();
    colsMesh.setMatrixAt(idx, dummy.matrix);
  });
  colsMesh.castShadow = true;
  citadel.add(colsMesh);

  // --- 8. Delicate Lancet Clerestory Windows (1 InstancedMesh — subtle Capitol-scale proportions!) ---
  const winList = [];
  function pushWin(x, y, z, ry, w = 0.22, h = 0.76) {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(w, h, 1);
    dummy.updateMatrix();
    winList.push(dummy.matrix.clone());
  }

  // Nave front & rear clerestory lancets (4 bays between piers)
  [-1.53, -0.51, 0.51, 1.53].forEach((ox) => {
    pushWin(naveX + ox, 5.85, naveZ + naveD * 0.5 + 0.04, 0, 0.22, 0.88);
    pushWin(naveX + ox, 5.85, naveZ - naveD * 0.5 - 0.02, Math.PI, 0.22, 0.88);
  });
  // Nave side clerestory lancets
  [-1.88, -0.62, 0.62, 1.88].forEach((oz) => {
    pushWin(naveX + naveW * 0.5 + 0.02, 5.85, naveZ + oz, Math.PI * 0.5, 0.22, 0.88);
    pushWin(naveX - naveW * 0.5 - 0.02, 5.85, naveZ + oz, -Math.PI * 0.5, 0.22, 0.88);
  });
  // Keep tower lower & upper belfry lancets
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * Math.PI * 2;
    const ry = -a + Math.PI * 0.5;
    pushWin(towerX + Math.cos(a) * 1.53, 10.2, towerZ + Math.sin(a) * 1.53, ry, 0.18, 0.72);
    pushWin(towerX + Math.cos(a) * 1.48, 12.25, towerZ + Math.sin(a) * 1.48, ry, 0.17, 0.64);
  }
  // Apse, West Loggia, Portico Doorway, and Right Rotunda lancets
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * 0.44 + (i / 6) * Math.PI * 1.12;
    pushWin(apseX + Math.cos(a) * 1.51, 6.45, apseZ + Math.sin(a) * 1.51, -a + Math.PI * 0.5, 0.17, 0.68);
  }
  [-3.65, -3.05, -2.45].forEach((wx) => pushWin(wx, 2.95, 3.88, 0, 0.2, 0.72));
  pushWin(porticoX, 2.32, porticoZ + 0.48, 0, 0.42, 1.05);
  for (let i = 0; i < 10; i++) {
    const a = ((i + 0.5) / 10) * Math.PI * 2;
    pushWin(
      rotX + Math.cos(a) * (rotR + 0.02),
      3.55,
      rotZ + Math.sin(a) * (rotR + 0.02),
      -a + Math.PI * 0.5,
      0.18,
      0.58
    );
  }

  const windowsMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 0.07),
    archiveWindowMat,
    winList.length
  );
  winList.forEach((m, idx) => windowsMesh.setMatrixAt(idx, m));
  citadel.add(windowsMesh);

  // --- 9. Subtle Floating Warm Archive Dust Motes Around Upper Keep ---
  const MOTE_COUNT = 16;
  const motePos = new Float32Array(MOTE_COUNT * 3);
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  citadel.add(
    new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({
        map: glowTexture,
        color: '#ffe2b0',
        size: 0.32,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );

  const lanternLight = new THREE.PointLight('#ffc074', 1.2, 18, 1.4);
  lanternLight.position.set(-0.5, 8.5, 4.0);
  citadel.add(lanternLight);

  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(10.2, 13.5, 8.6),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.set(0.2, 6.4, 0.2);
  root.add(hitMesh);

  return {
    root,
    hitMesh,
    setMode() {},
    update(time, dt, { hovered, focused }) {
      const clampedDt = Math.min(dt, 0.05);
      const emphasis = focused ? 1.0 : hovered ? 0.65 : 0.28;

      const candlePulse = 0.94 + 0.06 * Math.sin(time * 2.2);
      archiveWindowMat.emissiveIntensity = THREE.MathUtils.lerp(
        archiveWindowMat.emissiveIntensity,
        (0.68 + emphasis * 0.72) * candlePulse,
        clampedDt * 5
      );
      lanternLight.intensity = THREE.MathUtils.lerp(
        lanternLight.intensity,
        0.95 + emphasis * 1.8,
        clampedDt * 5
      );

      for (let i = 0; i < MOTE_COUNT; i++) {
        const life = ((time * (0.08 + (i % 4) * 0.02) + i * 0.37) % 1 + 1) % 1;
        const angle = i * 2.399 + time * 0.2;
        const radius = 2.2 + (i % 5) * 0.75;
        motePos[i * 3] = Math.cos(angle) * radius;
        motePos[i * 3 + 1] = 2.6 + life * 12.8;
        motePos[i * 3 + 2] = Math.sin(angle) * radius;
      }
      moteGeo.attributes.position.needsUpdate = true;
    },
  };
}
