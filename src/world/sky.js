import * as THREE from 'three';

/**
 * Partly-cloudy blue daylight sky dome (NieR: Automata / overgrown ruins atmosphere):
 * Crisp cerulean-to-azure zenith gradient, airy powder-blue horizon haze, elevated natural
 * daylight sun, and scattered sunlit white cumulus clouds leaving ~65% open blue sky.
 */
export function createSkyDome() {
  const sunDir = new THREE.Vector3(-0.38, 0.58, -0.72).normalize();

  const uniforms = {
    uTime: { value: 0 },
    uZenithColor: { value: new THREE.Color('#275d94') },
    uMidColor: { value: new THREE.Color('#538ec2') },
    uHorizonColor: { value: new THREE.Color('#a7c4d6') },
    uSunColor: { value: new THREE.Color('#fff7e8') },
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
      uniform vec3 uSunColor;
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

        // Clear daytime sky blue gradient from airy horizon to rich cerulean zenith
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.22, h));
        col = mix(col, uZenithColor, smoothstep(0.20, 0.85, h));

        // Clean daylight solar glow (no heavy orange golden-hour cast)
        float sunDot = max(dot(dir, uSunDir), 0.0001);
        col += uSunColor * pow(sunDot, 7.0) * 0.22;
        col += vec3(1.0, 0.99, 0.95) * pow(sunDot, 48.0) * 0.55;

        // Partly-cloudy fair-weather cumulus patches (plenty of open blue sky!)
        if (dir.y > 0.0) {
          vec2 uv = dir.xz / (dir.y + 0.26) * 1.25;
          float cBase = fbm(uv + vec2(uTime * 0.008, uTime * 0.003));
          float cDetail = fbm(uv * 2.4 - vec2(uTime * 0.012, -uTime * 0.005));
          float field = cBase * 0.7 + cDetail * 0.3;

          // Higher threshold leaves ~65% clear blue sky with distinct puffy cumulus islands
          float density = smoothstep(0.50, 0.76, field);

          vec3 cloudShadow = vec3(0.56, 0.67, 0.77);
          vec3 cloudBright = vec3(0.96, 0.98, 1.0);
          float topLight = smoothstep(0.42, 0.78, cDetail) * 0.75 + pow(sunDot, 2.0) * 0.35;
          vec3 cloudCol = mix(cloudShadow, cloudBright, clamp(topLight, 0.0, 1.0));

          float horizonFade = smoothstep(0.01, 0.14, dir.y);
          col = mix(col, cloudCol, density * horizonFade * 0.9);
        }

        // Soft pale-blue aerial horizon mist matching scene fog (#89a6b8)
        float haze = exp(-abs(dir.y) * 10.5);
        vec3 horizonMist = mix(vec3(0.54, 0.65, 0.72), vec3(0.76, 0.85, 0.90), pow(sunDot, 3.0) * 0.4);
        col = mix(col, horizonMist, haze * 0.86);

        gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(new THREE.SphereGeometry(320, 40, 24), material);
  mesh.frustumCulled = false;

  function bakeEnvironment(renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    const envSky = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), material);
    envScene.add(envSky);

    const groundHemisphere = new THREE.Mesh(
      new THREE.SphereGeometry(48, 16, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
      new THREE.MeshBasicMaterial({ color: '#394836', side: THREE.BackSide })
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
