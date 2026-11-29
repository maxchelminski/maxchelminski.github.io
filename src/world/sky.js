import * as THREE from 'three';

/**
 * Dramatic Rain World sky dome:
 * Brooding slate-indigo storm canopy parting near the north-western horizon to reveal
 * warm amber-gold atmospheric scatter, multi-layered turbulent FBM clouds, and horizon mist.
 */
export function createSkyDome() {
  const sunDir = new THREE.Vector3(-0.42, 0.22, -0.88).normalize();

  const uniforms = {
    uTime: { value: 0 },
    uZenithColor: { value: new THREE.Color('#131c24') },
    uMidColor: { value: new THREE.Color('#2c3d47') },
    uHorizonColor: { value: new THREE.Color('#707c7d') },
    uBreakColor: { value: new THREE.Color('#e8b878') },
    uSunDir: { value: sunDir },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uZenithColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uBreakColor;
      uniform vec3 uSunDir;
      varying vec3 vWorldDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.52;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 5; i++) {
          v += a * noise(p);
          p = rot * p * 2.04;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, 0.0, 1.0);

        // Rich slate-teal to storm-indigo sky gradient
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.24, h));
        col = mix(col, uZenithColor, smoothstep(0.20, 0.82, h));

        // Warm golden storm-break scatter around the veiled sun
        float sunDot = max(dot(dir, uSunDir), 0.0001);
        col += uBreakColor * pow(sunDot, 4.0) * 0.48;
        col += vec3(1.0, 0.88, 0.68) * pow(sunDot, 26.0) * 0.52;

        // Multi-layered heavy Rain World cloud canopy with silver/gold linings
        if (dir.y > -0.02) {
          vec2 uv = dir.xz / (max(dir.y, 0.0) + 0.20) * 1.15;
          float cBase = fbm(uv + vec2(uTime * 0.010, uTime * 0.004));
          float cDetail = fbm(uv * 2.3 - vec2(uTime * 0.014, -uTime * 0.006));
          float density = smoothstep(0.34, 0.80, cBase * 0.68 + cDetail * 0.32);

          // Silver-amber rim lighting where clouds thin near the sun break
          float rim = smoothstep(0.58, 0.28, cBase) * pow(sunDot, 2.2);
          vec3 darkBelly = vec3(0.11, 0.15, 0.19);
          vec3 midCloud = vec3(0.36, 0.42, 0.44);
          vec3 litEdge = mix(vec3(0.68, 0.72, 0.68), uBreakColor * 1.15, pow(sunDot, 1.6));

          vec3 cloudCol = mix(darkBelly, midCloud, smoothstep(0.3, 0.75, cDetail));
          cloudCol = mix(cloudCol, litEdge, clamp(rim * 1.6 + pow(sunDot, 5.0) * 0.55, 0.0, 1.0));

          float horizonFade = smoothstep(-0.01, 0.16, dir.y);
          col = mix(col, cloudCol, density * horizonFade * 0.78);
        }

        // Seamless horizon mist band matching scene fog (#657274 tinted warm toward sun)
        float haze = exp(-abs(dir.y) * 9.5);
        vec3 horizonMist = mix(vec3(0.36, 0.43, 0.45), uBreakColor * 0.78, pow(sunDot, 3.0) * 0.55);
        col = mix(col, horizonMist, haze * 0.90);

        gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(new THREE.SphereGeometry(320, 40, 24), material);
  mesh.frustumCulled = false;

  /**
   * Generates an IBL environment map directly from the procedural sky dome
   * so all metallic, wet-slate, and stone materials get authentic sky reflections!
   */
  function bakeEnvironment(renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    const envSky = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), material);
    envScene.add(envSky);

    // Subtle ground bounce hemisphere so downward normals don't reflect sky
    const groundHemisphere = new THREE.Mesh(
      new THREE.SphereGeometry(48, 16, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
      new THREE.MeshBasicMaterial({ color: '#2b3329', side: THREE.BackSide })
    );
    envScene.add(groundHemisphere);

    const envRT = pmrem.fromScene(envScene, 0.035);
    pmrem.dispose();
    groundHemisphere.geometry.dispose();
    groundHemisphere.material.dispose();
    envSky.geometry.dispose();
    return envRT.texture;
  }

  return {
    mesh,
    sunDir,
    bakeEnvironment,
    update(time) {
      uniforms.uTime.value = time;
    },
  };
}
