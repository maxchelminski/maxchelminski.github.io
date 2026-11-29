import * as THREE from 'three';

/**
 * Landmark 04 (ARCHIVE): Sunken Conduit
 * Flooded stepped stone vault basin with custom sky-reflecting ripple shader,
 * four monumental ribbed cyclopean tunnel portals canted in the water, and
 * glowing submerged fiber-optic archive filaments.
 */
export function createSunkenConduitLandmark({ concreteMaps, metalTexture }) {
  const root = new THREE.Group();

  const concreteMat = new THREE.MeshStandardMaterial({
    map: concreteMaps.map,
    bumpMap: concreteMaps.bumpMap,
    bumpScale: 0.1,
    color: '#768285',
    roughness: 0.82,
    metalness: 0.12,
  });

  const bronzeLinerMat = new THREE.MeshStandardMaterial({
    map: metalTexture,
    color: '#4a5c5e',
    roughness: 0.48,
    metalness: 0.62,
  });

  // Solid circular brutalist cistern wall & beveled coping curb (eliminates jagged terrain shoreline)
  const cisternWall = new THREE.Mesh(
    new THREE.CylinderGeometry(6.45, 6.95, 2.2, 64, 1, true),
    concreteMat
  );
  cisternWall.position.y = -0.05;
  root.add(cisternWall);

  const cisternCurb = new THREE.Mesh(
    new THREE.TorusGeometry(6.42, 0.36, 12, 64),
    concreteMat
  );
  cisternCurb.rotation.x = Math.PI * 0.5;
  cisternCurb.position.y = 0.85;
  cisternCurb.castShadow = true;
  cisternCurb.receiveShadow = true;
  root.add(cisternCurb);

  // Sky-reflecting water shader with Fresnel sheen, concentric raindrop ripples & submerged glow
  const waterUniforms = {
    uTime: { value: 0 },
    uEmphasis: { value: 0.2 },
  };

  const waterMat = new THREE.ShaderMaterial({
    uniforms: waterUniforms,
    transparent: true,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uEmphasis;
      varying vec2 vUv;
      varying vec3 vWorldPos;

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);

        // Multi-center raindrop ripples + central conduit standing wave
        float w1 = sin(r * 24.0 - uTime * 2.4) * 0.5 + 0.5;
        float w2 = sin(length(p - vec2(0.32, -0.24)) * 32.0 - uTime * 3.1) * 0.5 + 0.5;
        float w3 = sin(length(p + vec2(0.28, 0.30)) * 28.0 - uTime * 2.7) * 0.5 + 0.5;
        float waves = clamp((w1 * 0.55 + w2 * 0.25 + w3 * 0.20) * (1.0 - smoothstep(0.3, 1.0, r)), 0.0001, 1.0);

        // Grazing Fresnel reflection calibrated for linear HDR -> OutputPass sRGB
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(max(1.0 - clamp(viewDir.y, 0.0, 1.0), 0.0001), 3.2);

        vec3 deepWater = vec3(0.014, 0.036, 0.048);
        vec3 skyReflect = vec3(0.11, 0.17, 0.19);
        vec3 col = mix(deepWater, skyReflect, clamp(fresnel * 0.85 + 0.12, 0.0, 0.9));

        // Luminous cyan-silver ripple crests & submerged archive glow
        col += vec3(0.16, 0.42, 0.48) * pow(waves, 3.0) * (0.45 + uEmphasis * 0.65);
        float coreGlow = exp(-r * r * 4.5) * (0.08 + uEmphasis * 0.14);
        col += vec3(0.14, 0.38, 0.46) * coreGlow;
        float shore = smoothstep(0.88, 0.99, r);
        col += vec3(0.08, 0.13, 0.15) * shore;

        gl_FragColor = vec4(max(col, vec3(0.0)), 0.95);
      }
    `,
  });

  const basin = new THREE.Mesh(new THREE.CircleGeometry(6.35, 64), waterMat);
  basin.rotation.x = -Math.PI * 0.5;
  basin.position.y = 0.68;
  root.add(basin);

  // Four monumental ribbed cyclopean conduit rings canted half-submerged in the water
  const ringConfigs = [
    { pos: [-2.1, 1.58, -0.8], rot: [0.18, 0.48, 0.14], r: 2.55 },
    { pos: [-0.3, 1.38, 0.05], rot: [-0.12, 0.52, -0.15], r: 2.38 },
    { pos: [1.45, 1.15, 0.85], rot: [0.20, 0.42, 0.09], r: 2.18 },
    { pos: [3.05, 0.82, 1.55], rot: [-0.16, 0.36, 0.18], r: 1.92 },
  ];

  ringConfigs.forEach(({ pos, rot, r }) => {
    const g = new THREE.Group();
    g.position.set(...pos);
    g.rotation.set(...rot);

    const outer = new THREE.Mesh(new THREE.TorusGeometry(r, 0.44, 12, 32), concreteMat);
    outer.castShadow = true;
    outer.receiveShadow = true;
    g.add(outer);

    const innerLiner = new THREE.Mesh(new THREE.TorusGeometry(r - 0.18, 0.18, 8, 32), bronzeLinerMat);
    g.add(innerLiner);

    root.add(g);
  });

  // Glowing standing archive resonance rings threaded through the submerged tunnel axis
  const resRingMat = new THREE.MeshBasicMaterial({
    color: '#9fd4ec',
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
  });
  const resRings = [];
  [-1.2, 0.55].forEach((offset, idx) => {
    const rr = new THREE.Mesh(new THREE.TorusGeometry(1.48 - idx * 0.18, 0.03, 8, 40), resRingMat);
    rr.position.set(offset, 1.68 - idx * 0.22, offset * 0.45);
    rr.rotation.set(0, 0.48, 0);
    root.add(rr);
    resRings.push(rr);
  });

  const hitMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(6.4, 6.4, 5.2, 16),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.y = 2.2;
  root.add(hitMesh);

  return {
    root,
    hitMesh,
    setMode() {},
    update(time, dt, { hovered, focused }) {
      const clampedDt = Math.min(dt, 0.05);
      const emphasis = focused ? 1.0 : hovered ? 0.6 : 0.2;

      waterUniforms.uTime.value = time;
      waterUniforms.uEmphasis.value = THREE.MathUtils.lerp(
        waterUniforms.uEmphasis.value,
        emphasis,
        clampedDt * 4
      );

      resRings.forEach((rr, idx) => {
        rr.scale.setScalar(0.94 + Math.sin(time * 1.9 + idx * 1.6) * (0.06 + emphasis * 0.1));
      });
      resRingMat.opacity = 0.28 + emphasis * 0.48;
    },
  };
}
