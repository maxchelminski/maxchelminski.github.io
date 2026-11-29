import './style.css';
import * as THREE from 'three';

import { PROJECTS } from './data/projects.js';
import {
  createConcreteMaps,
  createLimestoneTexture,
  createIndustrialMetalTexture,
  createMegastructureLightsTexture,
  createIteratorGlyphTexture,
  createSoftGlowTexture,
} from './core/textures.js';
import { createPostPipeline } from './core/postprocessing.js';
import { AmbientAudio } from './core/audio.js';
import { CameraRig } from './core/cameraRig.js';
import { createSkyDome } from './world/sky.js';
import { createTerrain, getTerrainHeight } from './world/terrain.js';
import { createMegastructures } from './world/megastructures.js';
import { createAtmosphere } from './world/atmosphere.js';
import { buildLandmark } from './landmarks/index.js';
import { HudController } from './ui/hud.js';

// --- 1. Renderer & Scene Setup ---
const canvas = document.getElementById('scene-canvas');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const fogColor = new THREE.Color('#5a686b');
const scene = new THREE.Scene();
scene.background = fogColor;
scene.fog = new THREE.FogExp2(fogColor, 0.0098);

const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.3, 420);
const cameraRig = new CameraRig(camera, canvas);

// --- 2. Procedural Sky, Real-Time IBL Environment & Storm-Break Lighting ---
const sky = createSkyDome();
scene.add(sky.mesh);

// Bake procedural sky + ground bounce into an IBL cubemap so stone, steel & water reflect the sky!
scene.environment = sky.bakeEnvironment(renderer);
scene.environmentIntensity = 0.88;

const hemiLight = new THREE.HemisphereLight('#c4d8dc', '#384636', 1.15);
scene.add(hemiLight);

// Three-quarter storm-break sunlight sculpting Capitol limestone & Iterator armor
const sunLight = new THREE.DirectionalLight('#f8d8ab', 2.45);
sunLight.position.set(-42, 44, 34);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 165;
const shadowBound = 48;
sunLight.shadow.camera.left = -shadowBound;
sunLight.shadow.camera.right = shadowBound;
sunLight.shadow.camera.top = shadowBound;
sunLight.shadow.camera.bottom = -shadowBound;
sunLight.shadow.bias = -0.00045;
scene.add(sunLight);

// Cool slate-cyan rim light + warm horizon bounce
const rimLight = new THREE.DirectionalLight('#7eb2c4', 0.85);
rimLight.position.set(34, 24, -46);
scene.add(rimLight);

// --- 3. Procedural Materials & World Layers ---
const assets = {
  concreteMaps: createConcreteMaps(),
  limestoneTexture: createLimestoneTexture(),
  metalTexture: createIndustrialMetalTexture(),
  megaLightsTexture: createMegastructureLightsTexture(),
  glyphTexture: createIteratorGlyphTexture('#5eead4'),
  glowTexture: createSoftGlowTexture(),
};

const terrain = createTerrain(assets.concreteMaps, assets.metalTexture, fogColor);
scene.add(terrain.group);

const megastructures = createMegastructures(
  assets.concreteMaps,
  assets.metalTexture,
  assets.megaLightsTexture
);
scene.add(megastructures.group);

const atmosphere = createAtmosphere(assets.glowTexture);
scene.add(atmosphere.group);

// --- 4. Instantiate Modular Project Landmarks (with fade-out & de-render support during focus) ---
const entries = [];
const hitMeshes = [];

function collectFadeables(root) {
  const materials = new Map();
  const lights = [];
  root.traverse((obj) => {
    if (obj.isLight) {
      lights.push({ light: obj, baseIntensity: obj.intensity });
    }
    if (!obj.material) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      if (m.visible === false || m.isShaderMaterial || materials.has(m)) continue;
      materials.set(m, {
        mat: m,
        origOpacity: m.opacity,
        origTransparent: m.transparent,
        origDepthWrite: m.depthWrite,
      });
    }
  });
  return { materials: Array.from(materials.values()), lights };
}

for (const project of PROJECTS) {
  const groundY = getTerrainHeight(project.position[0], project.position[2]);
  const instance = buildLandmark(project, assets);
  instance.root.position.set(project.position[0], groundY, project.position[2]);
  scene.add(instance.root);

  const entry = {
    project,
    instance,
    groundY,
    fade: 1.0,
    fadeables: collectFadeables(instance.root),
  };
  instance.hitMesh.userData.entry = entry;
  hitMeshes.push(instance.hitMesh);
  entries.push(entry);
}

// --- 5. Cinematic Post-Processing Pipeline (Bypassed in ECO mode & auto-scaled on mobile/low-FPS) ---
const postPipeline = createPostPipeline(renderer, scene, camera);
const isMobileDevice =
  window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 760;
let qualityMode = 'high';
let userOverrodeQuality = false;

function applyQualityPreset(mode) {
  qualityMode = mode;
  const maxDpr = mode === 'eco' ? 1.0 : 1.5;
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  renderer.setPixelRatio(dpr);
  renderer.shadowMap.enabled = mode !== 'eco';
  terrain.setQuality(mode);
  atmosphere.setQuality(mode);
  postPipeline.resize(window.innerWidth, window.innerHeight, dpr);
  const qLabel = document.querySelector('#btn-quality .label');
  if (qLabel) qLabel.textContent = mode === 'eco' ? 'ECO' : 'HIGH';
  return qualityMode;
}

if (isMobileDevice) {
  applyQualityPreset('eco');
}

// --- 6. Interaction, Raycasting, Audio & HUD ---
const audio = new AmbientAudio();
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2(-99, -99);

let hoveredEntry = null;
let focusedEntry = null;

function selectEntry(entry) {
  if (!entry) return;
  focusedEntry = entry;
  cameraRig.focusOn(entry);
  hud.setFocused(entry);
  audio.playTone(entry.project.landmark === 'iterator' ? 528 : 396, 0.42, 0.055);
}

function returnToOverview() {
  if (!focusedEntry) return;
  focusedEntry = null;
  cameraRig.returnToOverview();
  hud.setFocused(null);
  audio.playTone(264, 0.34, 0.04);
}

function cycleLandmark(delta) {
  if (!entries.length) return;
  const idx = focusedEntry ? entries.indexOf(focusedEntry) : delta > 0 ? 0 : entries.length - 1;
  const nextIdx = focusedEntry ? (idx + delta + entries.length) % entries.length : idx;
  selectEntry(entries[nextIdx]);
}

const hud = new HudController({
  entries,
  onSelect: selectEntry,
  onReturnOverview: returnToOverview,
  onCycle: cycleLandmark,
  onToggleSound: () => audio.toggle(),
  onToggleQuality: () => {
    userOverrodeQuality = true;
    return applyQualityPreset(qualityMode === 'high' ? 'eco' : 'high');
  },
});

window.addEventListener('pointermove', (e) => {
  pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

canvas.addEventListener('click', () => {
  if (cameraRig.dragMoved) return;
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(
    focusedEntry ? [focusedEntry.instance.hitMesh] : hitMeshes,
    false
  );
  if (hits.length > 0) {
    const entry = hits[0].object.userData.entry;
    if (entry && entry !== focusedEntry) {
      selectEntry(entry);
    }
  } else if (focusedEntry) {
    returnToOverview();
  }
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    hud.closeProfile();
    hud.closeIndex();
    returnToOverview();
  } else if (e.key === 'ArrowRight' && focusedEntry) {
    cycleLandmark(1);
  } else if (e.key === 'ArrowLeft' && focusedEntry) {
    cycleLandmark(-1);
  } else if (e.key >= '1' && e.key <= '9') {
    const idx = Number(e.key) - 1;
    if (entries[idx]) selectEntry(entries[idx]);
  }
});

window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  cameraRig.updateProjection();
  renderer.setSize(w, h);
  postPipeline.resize(w, h, renderer.getPixelRatio());
});

let isTabHidden = document.hidden;
document.addEventListener('visibilitychange', () => {
  isTabHidden = document.hidden;
  if (!isTabHidden) {
    clock.getDelta();
  }
});

// --- 7. Main Render Loop ---
const clock = new THREE.Clock();
let elapsed = 0;
let lastHoverId = null;
let perfSampleFrames = 0;
let perfSampleTime = 0;
let perfChecked = false;

function animate() {
  requestAnimationFrame(animate);
  if (isTabHidden) return;

  const rawDt = clock.getDelta();
  const dt = Math.min(rawDt, 0.05);
  elapsed += dt;

  // Automatic one-time graceful fallback to ECO if sustained FPS < 24 on older hardware
  if (!perfChecked && !userOverrodeQuality && qualityMode === 'high' && elapsed > 1.0) {
    perfSampleFrames++;
    perfSampleTime += rawDt;
    if (perfSampleTime >= 2.5) {
      perfChecked = true;
      if (perfSampleFrames / perfSampleTime < 24) {
        applyQualityPreset('eco');
      }
    }
  }

  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(
    focusedEntry ? [focusedEntry.instance.hitMesh] : hitMeshes,
    false
  );
  hoveredEntry = hits.length > 0 ? hits[0].object.userData.entry : null;
  canvas.classList.toggle('is-hovering', Boolean(hoveredEntry));

  const hoverId = hoveredEntry ? hoveredEntry.project.id : null;
  if (hoverId && hoverId !== lastHoverId) {
    audio.playTone(660, 0.16, 0.025);
  }
  lastHoverId = hoverId;

  cameraRig.update(dt, elapsed);
  sky.update(elapsed);
  terrain.update(elapsed);
  megastructures.update(elapsed);
  atmosphere.update(elapsed, dt);
  audio.update(elapsed);

  for (const entry of entries) {
    const isFocused = focusedEntry === entry;
    const shouldShow = !focusedEntry || isFocused;
    const targetFade = shouldShow ? 1.0 : 0.0;
    const fadeSpeed = shouldShow ? 6.5 : 8.5;
    entry.fade = THREE.MathUtils.lerp(entry.fade, targetFade, 1 - Math.exp(-dt * fadeSpeed));

    if (entry.fade < 0.03) {
      entry.fade = 0.0;
      entry.instance.root.visible = false;
      continue;
    }

    entry.instance.root.visible = true;
    entry.instance.update(elapsed, dt, {
      hovered: hoveredEntry === entry,
      focused: isFocused,
    });

    // Apply smooth opacity fade only during transition so dynamic landmark opacities aren't overwritten at rest
    const f = entry.fade;
    if (f < 0.995) {
      entry.wasFading = true;
      for (const item of entry.fadeables.materials) {
        item.mat.transparent = true;
        item.mat.depthWrite = false;
        item.mat.opacity = item.origOpacity * f;
      }
      for (const l of entry.fadeables.lights) {
        l.light.intensity *= f;
      }
    } else if (entry.wasFading) {
      entry.wasFading = false;
      for (const item of entry.fadeables.materials) {
        item.mat.opacity = item.origOpacity;
        item.mat.transparent = item.origTransparent;
        item.mat.depthWrite = item.origDepthWrite;
      }
    }
  }

  if (qualityMode === 'high') {
    postPipeline.render(elapsed);
  } else {
    renderer.render(scene, camera);
  }

  hud.updateProjections(camera, hoveredEntry, focusedEntry);
}

animate();
