import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';

/**
 * Reliable WebGL post-processing pipeline (compatible with ANGLE / D3D11 / Metal / OpenGL):
 * 1. Standard non-MSAA HalfFloat ping-pong EffectComposer (avoids WebGL2 MSAA sampler black-screen bug)
 * 2. Selective UnrealBloomPass for bioluminescent & holographic accents
 * 3. ACES Filmic OutputPass
 * 4. Rain World split-toned atmospheric grading & vignette
 * 5. SMAAPass for crisp anti-aliased architectural silhouettes
 */
export function createPostPipeline(renderer, scene, camera) {
  const size = renderer.getSize(new THREE.Vector2());
  const dpr = renderer.getPixelRatio();

  const renderTarget = new THREE.WebGLRenderTarget(
    Math.max(1, Math.floor(size.x * dpr)),
    Math.max(1, Math.floor(size.y * dpr)),
    {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    }
  );

  const composer = new EffectComposer(renderer, renderTarget);
  composer.setPixelRatio(dpr);
  composer.setSize(size.x, size.y);

  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(size.x, size.y),
    0.32, // delicate optical halation on emissives without blowing out sunlit limestone
    0.52,
    0.88
  );
  composer.addPass(bloomPass);

  const outputPass = new OutputPass();
  composer.addPass(outputPass);

  const GradeShader = {
    uniforms: {
      tDiffuse: { value: null },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D tDiffuse;
      uniform float uTime;
      varying vec2 vUv;

      void main() {
        vec4 tex = texture2D(tDiffuse, vUv);
        vec3 col = tex.rgb;

        float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));

        // Rain World split-tone: cool slate-cyan shadows + warm amber-ivory highlights
        vec3 shadowTint = vec3(0.90, 0.97, 1.04);
        vec3 highlightTint = vec3(1.04, 1.00, 0.94);
        col *= mix(shadowTint, highlightTint, smoothstep(0.08, 0.72, lum));

        // Gentle filmic contrast curve
        col = mix(col, smoothstep(0.0, 1.0, col), 0.12);

        // Soft optical lens vignette
        vec2 centered = vUv - 0.5;
        float vig = 1.0 - dot(centered, centered) * 0.48;
        col *= clamp(vig, 0.68, 1.0);

        // Fine dither to prevent 8-bit sky gradient banding
        float dither = fract(sin(dot(vUv + fract(uTime * 0.07), vec2(12.9898, 78.233))) * 43758.5453);
        col += (dither - 0.5) / 255.0;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  };

  const gradePass = new ShaderPass(GradeShader);
  composer.addPass(gradePass);

  const smaaPass = new SMAAPass(
    Math.max(1, Math.floor(size.x * dpr)),
    Math.max(1, Math.floor(size.y * dpr))
  );
  composer.addPass(smaaPass);

  return {
    composer,
    bloomPass,
    resize(width, height, pixelRatio) {
      composer.setPixelRatio(pixelRatio);
      composer.setSize(width, height);
      bloomPass.setSize(width, height);
      smaaPass.setSize(
        Math.max(1, Math.floor(width * pixelRatio)),
        Math.max(1, Math.floor(height * pixelRatio))
      );
    },
    render(time) {
      gradePass.uniforms.uTime.value = time;
      composer.render();
    },
  };
}
