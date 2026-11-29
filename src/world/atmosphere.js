import * as THREE from 'three';

/**
 * Rain World multi-layer atmosphere:
 * 1. Slanted volumetric sunbeam / god-ray shafts breaking through the clouds onto the plain
 * 2. Low-lying drifting valley mist ribbons rolling across the grass
 * 3. Luminous drifting spores / ash motes
 * 4. Fine slanted drizzle streaks
 */
export function createAtmosphere(glowTexture) {
  const group = new THREE.Group();

  // --- 1. Volumetric Cloud-Break Sunbeams (Additive Fresnel-faded shafts) ---
  const beamMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#f2cb96') },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      void main() {
        // Soft edge falloff so cylinders never show hard silhouette seams
        float edge = pow(max(abs(dot(normalize(vNormalW), normalize(vViewDir))), 0.0001), 2.6);
        // Fade cleanly at cloud top and ground bottom
        float vFade = smoothstep(0.05, 0.42, vUv.y) * smoothstep(0.98, 0.28, vUv.y);
        float shimmer = 0.75 + 0.25 * sin(uTime * 0.45 + vUv.x * 6.2831);
        float alpha = edge * vFade * shimmer * 0.042;
        gl_FragColor = vec4(uColor, max(alpha, 0.0));
      }
    `,
  });

  const beamConfigs = [
    { pos: [-16, 26, 2], scale: [7.5, 58, 7.5], shimmerOffset: 0 },
    { pos: [12, 28, -6], scale: [8.5, 62, 8.5], shimmerOffset: 2.1 },
    { pos: [-2, 30, -28], scale: [11.0, 66, 11.0], shimmerOffset: 4.2 },
  ];

  const beamGeo = new THREE.CylinderGeometry(0.45, 1.35, 1, 16, 1, true);
  beamConfigs.forEach(({ pos, scale }) => {
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.set(...pos);
    beam.scale.set(...scale);
    // Angle rays down from the north-western storm break
    beam.rotation.z = -0.32;
    beam.rotation.x = 0.22;
    beam.frustumCulled = false;
    group.add(beam);
  });

  // --- 2. Drifting Horizontal Ground & Mid-Altitude Cloud Mist Patches (no hard terrain cut lines!) ---
  const mistUniforms = {
    uTime: { value: 0 },
  };
  const mistMat = new THREE.ShaderMaterial({
    uniforms: mistUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        vec2 centered = vUv * 2.0 - 1.0;
        float radialFade = 1.0 - smoothstep(0.25, 1.0, length(centered));
        vec2 uv = vUv * vec2(3.5, 2.5) + vec2(uTime * 0.032, uTime * 0.012);
        float n = noise(uv) * 0.65 + noise(uv * 2.2 - vec2(uTime * 0.02, 0.0)) * 0.35;
        float alpha = smoothstep(0.38, 0.84, n) * radialFade * 0.14;
        gl_FragColor = vec4(0.32, 0.40, 0.42, max(alpha, 0.0));
      }
    `,
  });

  const mistGeo = new THREE.PlaneGeometry(78, 46);
  mistGeo.rotateX(-Math.PI * 0.5);
  [
    [-8, 2.6, -18, 0.1],
    [14, 3.2, -26, -0.15],
    [0, 11.5, -62, 0.05],
    [-38, 14.0, -88, 0.2],
  ].forEach(([mx, my, mz, ry]) => {
    const sheet = new THREE.Mesh(mistGeo, mistMat);
    sheet.position.set(mx, my, mz);
    sheet.rotation.y = ry;
    group.add(sheet);
  });

  // --- 3. Floating Luminous Spores / Steppe Motes ---
  const sporeCount = 420;
  const sporePos = new Float32Array(sporeCount * 3);
  const sporePhase = new Float32Array(sporeCount);

  for (let i = 0; i < sporeCount; i++) {
    sporePos[i * 3] = (Math.random() - 0.5) * 96;
    sporePos[i * 3 + 1] = 0.6 + Math.random() * 22;
    sporePos[i * 3 + 2] = (Math.random() - 0.5) * 90;
    sporePhase[i] = Math.random() * Math.PI * 2;
  }

  const sporeGeo = new THREE.BufferGeometry();
  sporeGeo.setAttribute('position', new THREE.BufferAttribute(sporePos, 3));
  sporeGeo.setAttribute('aPhase', new THREE.BufferAttribute(sporePhase, 1));

  const sporeUniforms = {
    uTime: { value: 0 },
    uMap: { value: glowTexture },
  };

  const sporeMat = new THREE.ShaderMaterial({
    uniforms: sporeUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTime;
      attribute float aPhase;
      varying float vAlpha;
      varying vec3 vCol;
      void main() {
        vec3 p = position;
        p.x = mod(p.x + uTime * 0.55 + sin(uTime * 0.4 + aPhase) * 1.6 + 48.0, 96.0) - 48.0;
        p.y += sin(uTime * 0.75 + aPhase * 2.0) * 0.7;
        vec4 mv = viewMatrix * modelMatrix * vec4(p, 1.0);
        gl_PointSize = clamp(28.0 / -mv.z, 2.0, 8.0);
        vAlpha = (0.26 + 0.24 * sin(uTime * 1.5 + aPhase)) * smoothstep(90.0, 12.0, -mv.z);
        vCol = mix(vec3(0.92, 0.86, 0.68), vec3(0.55, 0.90, 0.84), step(3.14, aPhase));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      varying float vAlpha;
      varying vec3 vCol;
      void main() {
        vec4 tex = texture2D(uMap, gl_PointCoord);
        gl_FragColor = vec4(vCol, tex.a * vAlpha);
      }
    `,
  });

  const spores = new THREE.Points(sporeGeo, sporeMat);
  spores.frustumCulled = false;
  group.add(spores);

  // --- 4. Delicate Slanted Rain Drizzle ---
  const rainCount = 300;
  const rainPositions = new Float32Array(rainCount * 2 * 3);
  const rainSeeds = [];
  for (let i = 0; i < rainCount; i++) {
    rainSeeds.push({
      x: (Math.random() - 0.5) * 90,
      y: Math.random() * 30,
      z: (Math.random() - 0.5) * 86,
      speed: 15 + Math.random() * 9,
      len: 0.8 + Math.random() * 0.7,
    });
  }

  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = new THREE.LineBasicMaterial({
    color: '#c4d4d4',
    transparent: true,
    opacity: 0.15,
    depthWrite: false,
  });
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.frustumCulled = false;
  group.add(rainLines);

  return {
    group,
    setQuality(mode) {
      rainLines.visible = mode !== 'eco';
    },
    update(time, dt) {
      beamMat.uniforms.uTime.value = time;
      mistUniforms.uTime.value = time;
      sporeUniforms.uTime.value = time;

      if (!rainLines.visible) return;
      const step = Math.min(dt, 0.05);
      const posAttr = rainGeo.attributes.position;
      for (let i = 0; i < rainCount; i++) {
        const s = rainSeeds[i];
        s.y -= s.speed * step;
        s.x += 2.6 * step;
        if (s.y < -1) {
          s.y = 28 + Math.random() * 4;
          s.x = (Math.random() - 0.5) * 90;
        }
        const idx = i * 6;
        rainPositions[idx] = s.x;
        rainPositions[idx + 1] = s.y;
        rainPositions[idx + 2] = s.z;
        rainPositions[idx + 3] = s.x - 0.16 * s.len;
        rainPositions[idx + 4] = s.y + s.len;
        rainPositions[idx + 5] = s.z;
      }
      posAttr.needsUpdate = true;
    },
  };
}
