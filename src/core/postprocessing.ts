import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

export interface PostPipeline {
  readonly resize: (width: number, height: number, pixelRatio: number) => void;
  readonly render: (time: number) => void;
}

const GRADE_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const GRADE_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D tDiffuse;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec3 col = texture2D(tDiffuse, vUv).rgb;
    float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
    // Clean neutral-cool daylight grade preserving sky blues and natural greens
    col *= mix(vec3(0.95, 0.98, 1.03), vec3(1.01, 1.00, 0.99), smoothstep(0.08, 0.75, lum));
    col = mix(col, smoothstep(0.0, 1.0, col), 0.09);

    vec2 centered = vUv - 0.5;
    col *= clamp(1.0 - dot(centered, centered) * 0.38, 0.75, 1.0);

    float dither = fract(sin(dot(vUv + fract(uTime * 0.07), vec2(12.9898, 78.233))) * 43758.5453);
    gl_FragColor = vec4(col + (dither - 0.5) / 255.0, 1.0);
  }
`;

export function createPostPipeline(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera
): PostPipeline {
  const size = renderer.getSize(new THREE.Vector2());
  const dpr = renderer.getPixelRatio();
  const pxW = Math.max(1, Math.floor(size.x * dpr));
  const pxH = Math.max(1, Math.floor(size.y * dpr));

  const renderTarget = new THREE.WebGLRenderTarget(pxW, pxH, {
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
  });

  const composer = new EffectComposer(renderer, renderTarget);
  composer.setPixelRatio(dpr);
  composer.setSize(size.x, size.y);

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(Math.max(1, Math.floor(size.x * 0.5)), Math.max(1, Math.floor(size.y * 0.5))),
    0.32,
    0.52,
    0.88
  );
  const timeUniform = { value: 0 };
  const gradePass = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uTime: timeUniform },
    vertexShader: GRADE_VERTEX_SHADER,
    fragmentShader: GRADE_FRAGMENT_SHADER,
  });
  const smaaPass = new SMAAPass(pxW, pxH);

  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
  composer.addPass(gradePass);
  composer.addPass(smaaPass);

  return {
    resize(width: number, height: number, pixelRatio: number): void {
      composer.setPixelRatio(pixelRatio);
      composer.setSize(width, height);
      bloomPass.setSize(Math.max(1, Math.floor(width * 0.5)), Math.max(1, Math.floor(height * 0.5)));
      smaaPass.setSize(
        Math.max(1, Math.floor(width * pixelRatio)),
        Math.max(1, Math.floor(height * pixelRatio))
      );
    },
    render(time: number): void {
      timeUniform.value = time;
      composer.render();
    },
  };
}
