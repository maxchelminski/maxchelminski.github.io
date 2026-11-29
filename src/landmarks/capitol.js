import * as THREE from 'three';

/**
 * Landmark 01: Eigenpolitics
 * High-detail weathered classical US Capitol retrofitted with Rain World relic telemetry.
 * Features a paved geometric forecourt with conversing senator clusters and a luminous
 * 46-node spectral coalition network crown with traveling signal packets overhead.
 */
export function createCapitolLandmark({ concreteMaps, limestoneTexture, metalTexture, glowTexture }) {
  const root = new THREE.Group();

  const marbleMat = new THREE.MeshStandardMaterial({
    map: limestoneTexture,
    bumpMap: concreteMaps.bumpMap,
    bumpScale: 0.04,
    color: '#dcdad0',
    roughness: 0.72,
    metalness: 0.06,
  });

  const graniteMat = new THREE.MeshStandardMaterial({
    map: concreteMaps.map,
    bumpMap: concreteMaps.bumpMap,
    bumpScale: 0.08,
    color: '#7f8688',
    roughness: 0.84,
    metalness: 0.1,
  });

  const slateTrimMat = new THREE.MeshStandardMaterial({
    map: concreteMaps.map,
    color: '#4b5759',
    roughness: 0.76,
    metalness: 0.22,
  });

  const ironMat = new THREE.MeshStandardMaterial({
    map: metalTexture,
    color: '#3b444c',
    roughness: 0.62,
    metalness: 0.58,
  });

  const windowGlowMat = new THREE.MeshStandardMaterial({
    color: '#382c1e',
    emissive: new THREE.Color('#ffbe6b'),
    emissiveIntensity: 1.05,
    roughness: 0.35,
  });

  const recessStoneMat = new THREE.MeshStandardMaterial({
    map: limestoneTexture,
    color: '#9e9d93',
    roughness: 0.82,
    metalness: 0.05,
  });

  const skylightMat = new THREE.MeshStandardMaterial({
    color: '#5a6b68',
    emissive: new THREE.Color('#ffd89a'),
    emissiveIntensity: 0.42,
    roughness: 0.35,
    metalness: 0.25,
  });

  const dummy = new THREE.Object3D();

  // --- 1. Monumental Granite Plinth (Deep-rooted skirt so corners never float), Forecourt & Steps ---
  const foundation = new THREE.Mesh(new THREE.BoxGeometry(15.6, 3.0, 11.2), graniteMat);
  foundation.position.set(0, -0.7, 0.9);
  foundation.castShadow = true;
  foundation.receiveShadow = true;
  root.add(foundation);

  const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(14.2, 0.45, 5.2), marbleMat);
  upperDeck.position.set(0, 0.98, -1.1);
  upperDeck.castShadow = true;
  upperDeck.receiveShadow = true;
  root.add(upperDeck);

  // Paved forecourt debate terrace (+Z) with inlaid circular stone rings
  const plazaSlab = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.32, 4.6), graniteMat);
  plazaSlab.position.set(0, 0.86, 3.6);
  plazaSlab.receiveShadow = true;
  root.add(plazaSlab);

  [-2.9, 2.9].forEach((px) => {
    const inlay = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.24, 28), marbleMat);
    inlay.rotation.x = -Math.PI * 0.5;
    inlay.position.set(px, 1.03, 3.35);
    root.add(inlay);
  });

  // Grand central staircase + flanking cheek blocks with warm bronze bollards
  for (let s = 0; s < 6; s++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(4.8 + s * 0.2, 0.16, 0.38),
      marbleMat
    );
    step.position.set(0, 1.12 - s * 0.14, 1.65 + s * 0.26);
    step.receiveShadow = true;
    root.add(step);
  }

  [-2.85, 2.85].forEach((bx) => {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.72, 1.85), graniteMat);
    cheek.position.set(bx, 1.12, 2.25);
    cheek.castShadow = true;
    root.add(cheek);

    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), windowGlowMat);
    lamp.position.set(bx, 1.58, 2.85);
    root.add(lamp);
  });

  // --- 2. Authentic 5-Part Capitol Massing (Center Portico, Hyphens, House & Senate Wings) ---
  const centerCore = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.65, 4.2), marbleMat);
  centerCore.position.set(0, 2.52, -1.15);
  centerCore.castShadow = true;
  centerCore.receiveShadow = true;
  root.add(centerCore);

  // Hyphen galleries linking center rotunda to outer legislative wings
  [-3.05, 3.05].forEach((hx) => {
    const hyphen = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.15, 3.2), marbleMat);
    hyphen.position.set(hx, 2.26, -1.2);
    hyphen.castShadow = true;
    hyphen.receiveShadow = true;
    root.add(hyphen);
  });

  // Outer Senate & House wings with limestone colonnade recesses, marble parapet & chamber skylights
  [-5.25, 5.25].forEach((wx) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(3.1, 2.38, 4.1), marbleMat);
    wing.position.set(wx, 2.38, -1.1);
    wing.castShadow = true;
    wing.receiveShadow = true;
    root.add(wing);

    const loggiaRecess = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.55, 0.12), recessStoneMat);
    loggiaRecess.position.set(wx, 2.28, 0.94);
    root.add(loggiaRecess);

    const entablature = new THREE.Mesh(new THREE.BoxGeometry(3.36, 0.28, 4.36), marbleMat);
    entablature.position.set(wx, 3.68, -1.1);
    entablature.castShadow = true;
    root.add(entablature);

    // Classical limestone rooftop parapet + recessed Senate/House chamber skylight
    const atticParapet = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.2, 3.88), marbleMat);
    atticParapet.position.set(wx, 3.9, -1.1);
    atticParapet.castShadow = true;
    atticParapet.receiveShadow = true;
    root.add(atticParapet);

    const chamberSkylight = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.12, 2.45), skylightMat);
    chamberSkylight.position.set(wx, 4.02, -1.1);
    root.add(chamberSkylight);
  });

  // Central projecting portico entablature & classical triangular pediment
  const porticoDeck = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.26, 1.35), marbleMat);
  porticoDeck.position.set(0, 3.72, 1.25);
  porticoDeck.castShadow = true;
  root.add(porticoDeck);

  // Crisp extruded triangular pediment
  const pedShape = new THREE.Shape();
  pedShape.moveTo(-2.3, 0);
  pedShape.lineTo(2.3, 0);
  pedShape.lineTo(0, 0.78);
  pedShape.closePath();
  const pedGeo = new THREE.ExtrudeGeometry(pedShape, { depth: 1.25, bevelEnabled: false });
  const pediment = new THREE.Mesh(pedGeo, marbleMat);
  pediment.position.set(0, 3.84, 0.62);
  pediment.castShadow = true;
  root.add(pediment);

  // Individual recessed tall glowing windows across wings, hyphens & portico (1 InstancedMesh)
  const winCoords = [];
  for (let i = -1; i <= 1; i++) winCoords.push([i * 0.95, 2.32, 0.96]); // center behind portico
  [-3.45, -2.65, 2.65, 3.45].forEach((x) => winCoords.push([x, 2.24, 0.42])); // hyphens
  for (let i = -1; i <= 1; i++) {
    winCoords.push([-5.25 + i * 0.82, 2.32, 1.02]);
    winCoords.push([5.25 + i * 0.82, 2.32, 1.02]);
  }
  const winGeo = new THREE.BoxGeometry(0.34, 0.88, 0.08);
  const windowsMesh = new THREE.InstancedMesh(winGeo, windowGlowMat, winCoords.length);
  winCoords.forEach(([wx, wy, wz], idx) => {
    dummy.position.set(wx, wy, wz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    windowsMesh.setMatrixAt(idx, dummy.matrix);
  });
  root.add(windowsMesh);

  // Classical colonnade pillars across portico, hyphens, and wings (1 InstancedMesh)
  const colCoords = [];
  for (let i = -3; i <= 3; i++) colCoords.push([i * 0.64, 2.38, 1.78, 1.06]); // 7 portico columns
  for (let i = 0; i < 5; i++) {
    colCoords.push([-6.45 + i * 0.6, 2.34, 1.15, 1.0]);
    colCoords.push([4.05 + i * 0.6, 2.34, 1.15, 1.0]);
  }
  const colGeo = new THREE.CylinderGeometry(0.095, 0.115, 2.15, 10);
  const columnsMesh = new THREE.InstancedMesh(colGeo, marbleMat, colCoords.length);
  colCoords.forEach(([cx, cy, cz, sy], idx) => {
    dummy.position.set(cx, cy, cz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, sy, 1);
    dummy.updateMatrix();
    columnsMesh.setMatrixAt(idx, dummy.matrix);
  });
  columnsMesh.castShadow = true;
  root.add(columnsMesh);

  // --- 3. Multi-Tiered Capitol Rotunda, Peristyle Drum & 24-Ribbed White Dome ---
  const rotundaOctagon = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.42, 0.65, 8), marbleMat);
  rotundaOctagon.position.set(0, 4.12, -1.15);
  rotundaOctagon.castShadow = true;
  root.add(rotundaOctagon);

  const drumLower = new THREE.Mesh(new THREE.CylinderGeometry(1.96, 2.04, 1.32, 24), marbleMat);
  drumLower.position.set(0, 5.05, -1.15);
  drumLower.castShadow = true;
  root.add(drumLower);

  // 24 Peristyle columns ringing the lower drum + warm clerestory glow
  const DRUM_COLS = 24;
  const drumColGeo = new THREE.CylinderGeometry(0.062, 0.072, 1.22, 8);
  const drumCols = new THREE.InstancedMesh(drumColGeo, marbleMat, DRUM_COLS);
  for (let i = 0; i < DRUM_COLS; i++) {
    const a = (i / DRUM_COLS) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 2.14, 5.05, -1.15 + Math.sin(a) * 2.14);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    drumCols.setMatrixAt(i, dummy.matrix);
  }
  drumCols.castShadow = true;
  root.add(drumCols);

  const drumCornice = new THREE.Mesh(new THREE.TorusGeometry(2.16, 0.09, 8, 32), marbleMat);
  drumCornice.rotation.x = Math.PI * 0.5;
  drumCornice.position.set(0, 5.7, -1.15);
  root.add(drumCornice);

  const drumGlow = new THREE.Mesh(
    new THREE.CylinderGeometry(1.99, 1.99, 0.36, 24, 1, true),
    windowGlowMat
  );
  drumGlow.position.set(0, 5.08, -1.15);
  root.add(drumGlow);

  // Upper tambour tier
  const drumUpper = new THREE.Mesh(new THREE.CylinderGeometry(1.68, 1.82, 0.72, 24), marbleMat);
  drumUpper.position.set(0, 6.08, -1.15);
  drumUpper.castShadow = true;
  root.add(drumUpper);

  // Sculpted hemispherical Capitol Dome + 24 meridian ribs (1 InstancedMesh)
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1.68, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.5),
    marbleMat
  );
  dome.scale.set(1, 1.22, 1);
  dome.position.set(0, 6.4, -1.15);
  dome.castShadow = true;
  root.add(dome);

  const RIB_COUNT = 24;
  const ribGeo = new THREE.TorusGeometry(1.69, 0.026, 6, 20, Math.PI * 0.48);
  const ribsMesh = new THREE.InstancedMesh(ribGeo, graniteMat, RIB_COUNT);
  for (let i = 0; i < RIB_COUNT; i++) {
    const a = (i / RIB_COUNT) * Math.PI * 2;
    dummy.position.set(0, 6.4, -1.15);
    dummy.rotation.set(0, a, 0);
    dummy.scale.set(1, 1.22, 1);
    dummy.updateMatrix();
    ribsMesh.setMatrixAt(i, dummy.matrix);
  }
  root.add(ribsMesh);

  // Tholos cupola lantern & pinnacle statue spire
  const tholosBase = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 0.25, 12), marbleMat);
  tholosBase.position.set(0, 8.5, -1.15);
  root.add(tholosBase);

  const lanternCore = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.72, 12), windowGlowMat);
  lanternCore.position.set(0, 8.95, -1.15);
  root.add(lanternCore);

  const cupolaCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
    marbleMat
  );
  cupolaCap.position.set(0, 9.3, -1.15);
  root.add(cupolaCap);

  const pinnacle = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.75, 8), ironMat);
  pinnacle.position.set(0, 9.95, -1.15);
  root.add(pinnacle);

  // Subtle cylindrical steel antenna mount on west wing (no bulky dark box)
  const retroCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.28, 10), graniteMat);
  retroCollar.position.set(-6.1, 4.12, -2.2);
  root.add(retroCollar);

  const retroMast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.085, 3.8, 6), ironMat);
  retroMast.position.set(-6.1, 6.0, -2.2);
  retroMast.rotation.z = 0.06;
  root.add(retroMast);

  // --- 4. Animated Groups of Senators Discussing on the Forecourt Plaza ---
  const SENATOR_COUNT = 30;
  const bodyGeo = new THREE.CapsuleGeometry(0.105, 0.30, 4, 8);
  const headGeo = new THREE.SphereGeometry(0.09, 8, 8);

  const senBodyMat = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.1 });
  const senHeadMat = new THREE.MeshStandardMaterial({ color: '#e4d8c8', roughness: 0.65 });

  const senBodies = new THREE.InstancedMesh(bodyGeo, senBodyMat, SENATOR_COUNT);
  const senHeads = new THREE.InstancedMesh(headGeo, senHeadMat, SENATOR_COUNT);
  senBodies.castShadow = true;
  root.add(senBodies);
  root.add(senHeads);

  const cLeft = new THREE.Color('#4fa8db');
  const cLeftMod = new THREE.Color('#80c7e8');
  const cRightMod = new THREE.Color('#ec8f84');
  const cRight = new THREE.Color('#e26761');
  const cFactions = [
    new THREE.Color('#3589c9'), // Left wing
    new THREE.Color('#7ec5e8'), // Center-left moderates
    new THREE.Color('#f09585'), // Center-right moderates
    new THREE.Color('#d94e4a'), // Right wing
  ];

  const senators = [];
  for (let i = 0; i < SENATOR_COUNT; i++) {
    const party = i < SENATOR_COUNT / 2 ? 0 : 1; // 2-party Senate: 15 blue (left), 15 red (right)
    const faction4 =
      i < 8 ? 0 : i < 15 ? 1 : i < 22 ? 2 : 3; // 4 ideological sub-caucuses within the 2 parties
    const angle = (i / SENATOR_COUNT) * Math.PI * 2 * 3.1;
    const isModerate = i === 13 || i === 14 || i === 15 || i === 16;
    const baseCol =
      party === 0
        ? isModerate
          ? cLeftMod
          : cLeft
        : isModerate
          ? cRightMod
          : cRight;
    senators.push({
      id: i,
      party,
      faction4,
      isModerate,
      pos: new THREE.Vector3(0, 1.28, 3.4),
      target: new THREE.Vector3(0, 1.28, 3.4),
      angle,
      phase: i * 1.37,
      color: baseCol.clone(),
    });
    senBodies.setColorAt(i, senators[i].color);
  }
  senBodies.instanceColor.needsUpdate = true;

  // Parabolic arched dialogue curves pulsing overhead between conversing senators
  const MAX_ARCS = 24;
  const ARC_SEGS = 6;
  const talkPositions = new Float32Array(MAX_ARCS * ARC_SEGS * 2 * 3);
  const talkGeo = new THREE.BufferGeometry();
  talkGeo.setAttribute('position', new THREE.BufferAttribute(talkPositions, 3));
  const talkMat = new THREE.LineBasicMaterial({
    color: '#ffd694',
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const talkLines = new THREE.LineSegments(talkGeo, talkMat);
  root.add(talkLines);

  // --- 5. Living 46-Node Spectral Coalition Network Crown Above the Dome ---
  const graphGroup = new THREE.Group();
  graphGroup.position.set(0, 11.85, -1.15);
  root.add(graphGroup);

  const NODE_COUNT = 46;
  const nodeGeo = new THREE.SphereGeometry(0.11, 12, 12);
  const nodeMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const graphNodesMesh = new THREE.InstancedMesh(nodeGeo, nodeMat, NODE_COUNT);
  graphGroup.add(graphNodesMesh);

  const graphNodes = [];
  for (let i = 0; i < NODE_COUNT; i++) {
    const score = (i / (NODE_COUNT - 1)) * 2 - 1;
    const faction4 = i % 4;
    const seedA = i * 2.39996;
    const seedR = 0.42 + ((i * 7) % 13) / 13;
    // Centrality boost for bridge/leadership nodes
    const centrality = 1.0 + (i % 7 === 0 ? 0.55 : 0.0);
    graphNodes.push({
      score,
      faction4,
      seedA,
      seedR,
      centrality,
      pos: new THREE.Vector3(score * 2.6, Math.sin(i * 1.9) * 0.65, Math.cos(seedA) * 1.2),
      target: new THREE.Vector3(),
      color: new THREE.Color(),
    });
  }

  const MAX_EDGES = 190;
  const edgePositions = new Float32Array(MAX_EDGES * 2 * 3);
  const edgeColors = new Float32Array(MAX_EDGES * 2 * 3);
  const edgeGeo = new THREE.BufferGeometry();
  edgeGeo.setAttribute('position', new THREE.BufferAttribute(edgePositions, 3));
  edgeGeo.setAttribute('color', new THREE.BufferAttribute(edgeColors, 3));
  const edgeMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  graphGroup.add(new THREE.LineSegments(edgeGeo, edgeMat));

  // Luminous signal packets traveling along active coalition edges
  const PACKET_COUNT = 36;
  const packetPos = new Float32Array(PACKET_COUNT * 3);
  const packetGeo = new THREE.BufferGeometry();
  packetGeo.setAttribute('position', new THREE.BufferAttribute(packetPos, 3));
  const packetPoints = new THREE.Points(
    packetGeo,
    new THREE.PointsMaterial({
      map: glowTexture,
      color: '#fff0cc',
      size: 0.42,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  graphGroup.add(packetPoints);

  // Double azimuthal spectral coordinate rings framing the network
  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.85, 0.016, 8, 72),
    new THREE.MeshBasicMaterial({ color: '#f5b864', transparent: true, opacity: 0.32 })
  );
  outerRing.rotation.x = Math.PI * 0.5;
  graphGroup.add(outerRing);

  const tiltedRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.25, 0.012, 8, 64),
    new THREE.MeshBasicMaterial({ color: '#5eead4', transparent: true, opacity: 0.2 })
  );
  tiltedRing.rotation.set(Math.PI * 0.42, 0.25, 0);
  graphGroup.add(tiltedRing);

  const focusLight = new THREE.PointLight('#ffcc84', 1.2, 18, 1.4);
  focusLight.position.set(0, 4.8, 3.8);
  root.add(focusLight);

  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(15.6, 13.8, 11.4),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.set(0, 6.8, 0.5);
  root.add(hitMesh);

  let activeMode = 'polarized';
  const tmpColor = new THREE.Color();
  const activeEdges = [];

  function computeTargets(time) {
    const huddles =
      activeMode === 'polarized'
        ? [
            new THREE.Vector3(-2.9, 1.26, 3.35),
            new THREE.Vector3(2.9, 1.26, 3.35),
          ]
        : activeMode === 'bipartisan'
          ? [
              new THREE.Vector3(-0.75, 1.26, 3.38),
              new THREE.Vector3(0.75, 1.26, 3.38),
            ]
          : [
              new THREE.Vector3(-4.2, 1.26, 3.25),
              new THREE.Vector3(-1.45, 1.26, 3.65),
              new THREE.Vector3(1.45, 1.26, 3.65),
              new THREE.Vector3(4.2, 1.26, 3.25),
            ];

    for (let i = 0; i < SENATOR_COUNT; i++) {
      const s = senators[i];
      const cIdx = activeMode === 'factions' ? s.faction4 : s.party;
      const center = huddles[cIdx];
      const ringR =
        activeMode === 'bipartisan'
          ? 0.55 + (i % 5) * 0.3
          : activeMode === 'polarized'
            ? 0.52 + (i % 4) * 0.25
            : 0.52 + (i % 3) * 0.22;
      const a = s.angle + Math.sin(time * 0.4 + s.phase) * 0.22;
      s.target.set(
        center.x + Math.cos(a) * ringR,
        center.y,
        center.z + Math.sin(a) * ringR * 0.72
      );

      if (activeMode === 'factions') {
        s.color.lerp(cFactions[s.faction4], 0.08);
      } else {
        const base =
          s.party === 0
            ? s.isModerate
              ? cLeftMod
              : cLeft
            : s.isModerate
              ? cRightMod
              : cRight;
        s.color.lerp(base, 0.08);
      }
      senBodies.setColorAt(i, s.color);
    }
    senBodies.instanceColor.needsUpdate = true;

    for (let i = 0; i < NODE_COUNT; i++) {
      const n = graphNodes[i];
      const wobbleX = Math.sin(time * 0.9 + n.seedA) * 0.2;
      const wobbleY = Math.cos(time * 1.15 + n.seedA * 1.3) * 0.22;
      const wobbleZ = Math.sin(time * 0.75 + n.seedA * 0.7) * 0.2;
      const isLeftParty = n.score < 0;

      if (activeMode === 'polarized') {
        // Two cohesive partisan clusters with a clean spectral gap (only 2 sparse bridge nodes)
        const isBridge = Math.abs(n.score) < 0.06;
        const side = isBridge ? n.score * 10.0 : isLeftParty ? -2.45 : 2.45;
        n.target.set(
          side + Math.cos(n.seedA + time * 0.24) * n.seedR * 0.85 + wobbleX,
          Math.sin(n.seedA * 2.1 + time * 0.3) * 0.95 + wobbleY,
          Math.sin(n.seedA + time * 0.24) * n.seedR * 0.95 + wobbleZ
        );
        if (isLeftParty) {
          n.color.copy(cLeft).lerp(cLeftMod, Math.max(0, 1 + n.score * 2.2) * 0.65);
        } else {
          n.color.copy(cRight).lerp(cRightMod, Math.max(0, 1 - n.score * 2.2) * 0.65);
        }
      } else if (activeMode === 'bipartisan') {
        const r = 0.7 + Math.abs(n.score) * 1.75;
        const a = n.seedA + time * 0.3;
        n.target.set(
          Math.cos(a) * r + wobbleX,
          Math.sin(n.seedA * 1.7 + time * 0.45) * 1.0 + wobbleY,
          Math.sin(a) * r * 0.9 + wobbleZ
        );
        tmpColor.copy(cLeft).lerp(cRight, (n.score + 1) * 0.5);
        n.color.copy(tmpColor);
      } else {
        const cIdx4 = n.score < -0.5 ? 0 : n.score < 0 ? 1 : n.score < 0.5 ? 2 : 3;
        const cAngle = (cIdx4 / 4) * Math.PI * 2 + time * 0.18;
        const cx = Math.cos(cAngle) * 2.35;
        const cz = Math.sin(cAngle) * 1.85;
        const cy = cIdx4 % 2 === 0 ? 0.5 : -0.5;
        n.target.set(
          cx + Math.cos(n.seedA * 2 + time * 0.5) * 0.7 + wobbleX * 0.5,
          cy + Math.sin(n.seedA * 2.3 + time * 0.6) * 0.48,
          cz + Math.sin(n.seedA * 2 + time * 0.5) * 0.7 + wobbleZ * 0.5
        );
        n.color.copy(cFactions[cIdx4]);
      }
      // Boost brightness slightly so network nodes catch subtle optical bloom
      n.color.multiplyScalar(1.35);
    }
  }

  computeTargets(0);
  senators.forEach((s) => s.pos.copy(s.target));
  graphNodes.forEach((n) => n.pos.copy(n.target));

  return {
    root,
    hitMesh,
    setMode(modeId) {
      activeMode = modeId;
    },
    update(time, dt, { hovered, focused }) {
      const clampedDt = Math.min(dt, 0.05);
      const emphasis = focused ? 1.0 : hovered ? 0.65 : 0.3;

      windowGlowMat.emissiveIntensity = THREE.MathUtils.lerp(
        windowGlowMat.emissiveIntensity,
        0.75 + emphasis * 0.95,
        clampedDt * 5
      );
      focusLight.intensity = THREE.MathUtils.lerp(
        focusLight.intensity,
        0.8 + emphasis * 2.6,
        clampedDt * 5
      );

      computeTargets(time);

      // Update senator figures
      const senLerp = 1 - Math.exp(-clampedDt * 3.2);
      for (let i = 0; i < SENATOR_COUNT; i++) {
        const s = senators[i];
        s.pos.lerp(s.target, senLerp);
        const talkBob = Math.abs(Math.sin(time * 4.2 + s.phase)) * (focused ? 0.042 : 0.014);
        const lean = Math.sin(time * 2.5 + s.phase) * 0.08;

        dummy.position.set(s.pos.x, s.pos.y + talkBob, s.pos.z);
        dummy.rotation.set(lean, s.angle + Math.PI, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        senBodies.setMatrixAt(i, dummy.matrix);

        dummy.position.set(s.pos.x, s.pos.y + 0.31 + talkBob, s.pos.z);
        dummy.rotation.set(0, s.angle + Math.PI, 0);
        dummy.updateMatrix();
        senHeads.setMatrixAt(i, dummy.matrix);
      }
      senBodies.instanceMatrix.needsUpdate = true;
      senHeads.instanceMatrix.needsUpdate = true;

      // Arched parabolic speech links between conversing senators
      talkMat.opacity = THREE.MathUtils.lerp(talkMat.opacity, focused ? 0.58 : 0.12, clampedDt * 5);
      let arcIdx = 0;
      const talkThresh = activeMode === 'bipartisan' ? 1.4 : 1.18;
      for (let i = 0; i < SENATOR_COUNT && arcIdx < MAX_ARCS; i++) {
        for (let j = i + 1; j < SENATOR_COUNT && arcIdx < MAX_ARCS; j++) {
          const p1 = senators[i].pos;
          const p2 = senators[j].pos;
          const d = p1.distanceTo(p2);
          if (d < talkThresh && Math.sin(time * 2.2 + i * 1.7 + j) > 0.25) {
            for (let s = 0; s < ARC_SEGS; s++) {
              const t0 = s / ARC_SEGS;
              const t1 = (s + 1) / ARC_SEGS;
              const o = (arcIdx * ARC_SEGS + s) * 6;
              talkPositions[o] = THREE.MathUtils.lerp(p1.x, p2.x, t0);
              talkPositions[o + 1] = 1.68 + Math.sin(t0 * Math.PI) * (0.28 + d * 0.16);
              talkPositions[o + 2] = THREE.MathUtils.lerp(p1.z, p2.z, t0);

              talkPositions[o + 3] = THREE.MathUtils.lerp(p1.x, p2.x, t1);
              talkPositions[o + 4] = 1.68 + Math.sin(t1 * Math.PI) * (0.28 + d * 0.16);
              talkPositions[o + 5] = THREE.MathUtils.lerp(p1.z, p2.z, t1);
            }
            arcIdx++;
          }
        }
      }
      talkGeo.setDrawRange(0, arcIdx * ARC_SEGS * 2);
      talkGeo.attributes.position.needsUpdate = true;

      // Update floating 3D political network crown
      graphGroup.rotation.y = time * 0.13;
      graphGroup.position.y = 11.85 + Math.sin(time * 0.85) * 0.14;
      tiltedRing.rotation.z = time * 0.22;
      outerRing.material.opacity = 0.2 + emphasis * 0.36;
      edgeMat.opacity = 0.34 + emphasis * 0.45;

      const nodeLerp = 1 - Math.exp(-clampedDt * 2.8);
      for (let i = 0; i < NODE_COUNT; i++) {
        const n = graphNodes[i];
        n.pos.lerp(n.target, nodeLerp);
        const pulseScale =
          n.centrality * (0.86 + Math.sin(time * 2.4 + n.seedA) * 0.15 + emphasis * 0.18);
        dummy.position.copy(n.pos);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(pulseScale);
        dummy.updateMatrix();
        graphNodesMesh.setMatrixAt(i, dummy.matrix);
        graphNodesMesh.setColorAt(i, n.color);
      }
      graphNodesMesh.instanceMatrix.needsUpdate = true;
      graphNodesMesh.instanceColor.needsUpdate = true;

      // Dynamic coalition edges + traveling data packets
      let edgeIdx = 0;
      activeEdges.length = 0;
      const edgeThreshold = activeMode === 'bipartisan' ? 1.95 : 1.72;
      for (let i = 0; i < NODE_COUNT && edgeIdx < MAX_EDGES; i++) {
        for (let j = i + 1; j < NODE_COUNT && edgeIdx < MAX_EDGES; j++) {
          const p1 = graphNodes[i].pos;
          const p2 = graphNodes[j].pos;
          const d = p1.distanceTo(p2);
          if (d < edgeThreshold) {
            const o = edgeIdx * 6;
            edgePositions[o] = p1.x;
            edgePositions[o + 1] = p1.y;
            edgePositions[o + 2] = p1.z;
            edgePositions[o + 3] = p2.x;
            edgePositions[o + 4] = p2.y;
            edgePositions[o + 5] = p2.z;

            const fade = Math.pow(1 - d / edgeThreshold, 0.75);
            const c1 = graphNodes[i].color;
            const c2 = graphNodes[j].color;
            edgeColors[o] = c1.r * fade;
            edgeColors[o + 1] = c1.g * fade;
            edgeColors[o + 2] = c1.b * fade;
            edgeColors[o + 3] = c2.r * fade;
            edgeColors[o + 4] = c2.g * fade;
            edgeColors[o + 5] = c2.b * fade;

            activeEdges.push([p1, p2]);
            edgeIdx++;
          }
        }
      }
      edgeGeo.setDrawRange(0, edgeIdx * 2);
      edgeGeo.attributes.position.needsUpdate = true;
      edgeGeo.attributes.color.needsUpdate = true;

      // Animate signal packets gliding between connected senators in the graph
      const edgeTotal = activeEdges.length;
      for (let p = 0; p < PACKET_COUNT; p++) {
        if (edgeTotal === 0) {
          packetPos[p * 3 + 1] = -999;
          continue;
        }
        const pair = activeEdges[(p * 7) % edgeTotal];
        const t = (time * (0.45 + (p % 5) * 0.12) + p * 0.31) % 1;
        packetPos[p * 3] = THREE.MathUtils.lerp(pair[0].x, pair[1].x, t);
        packetPos[p * 3 + 1] = THREE.MathUtils.lerp(pair[0].y, pair[1].y, t);
        packetPos[p * 3 + 2] = THREE.MathUtils.lerp(pair[0].z, pair[1].z, t);
      }
      packetGeo.attributes.position.needsUpdate = true;
    },
  };
}
