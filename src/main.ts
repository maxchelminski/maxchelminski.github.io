import './style.css';
import * as THREE from 'three';

import { createAmbientAudio } from './core/audio.ts';
import { createCameraRig } from './core/cameraRig.ts';
import { createPostPipeline } from './core/postprocessing.ts';
import {
  createConcreteMaps,
  createIndustrialMetalTexture,
  createIteratorGlyphTexture,
  createLimestoneTexture,
  createMegastructureLightsTexture,
  createSoftGlowTexture,
} from './core/textures.js';
import { PROJECTS } from './data/projects.ts';
import { buildLandmark } from './landmarks/index.ts';
import type {
  FadeableLight,
  FadeableMaterial,
  LandmarkEntry,
  QualityMode,
  SceneAssets,
} from './types.ts';
import { createHud } from './ui/hud.ts';
import { createAtmosphere } from './world/atmosphere.js';
import { createMegastructures } from './world/megastructures.js';
import { createSkyDome } from './world/sky.js';
import { createTerrain, getTerrainHeight } from './world/terrain.js';

function getSceneCanvas(): HTMLCanvasElement {
  const el = document.getElementById('scene-canvas');
  if (!(el instanceof HTMLCanvasElement)) {
    throw new Error('Missing #scene-canvas element');
  }
  return el;
}

function collectFadeables(root: THREE.Object3D): LandmarkEntry['fadeables'] {
  const materials = new Map<THREE.Material, FadeableMaterial>();
  const lights: FadeableLight[] = [];

  root.traverse((obj) => {
    if (obj instanceof THREE.Light) {
      lights.push({ light: obj, baseIntensity: obj.intensity });
    }
    if (!(obj instanceof THREE.Mesh) && !(obj instanceof THREE.Points) && !(obj instanceof THREE.Line)) {
      return;
    }
    const mats: readonly THREE.Material[] = Array.isArray(obj.material)
      ? obj.material
      : [obj.material];
    for (const mat of mats) {
      if (!mat.visible || mat instanceof THREE.ShaderMaterial || materials.has(mat)) continue;
      materials.set(mat, {
        mat,
        origOpacity: mat.opacity,
        origTransparent: mat.transparent,
        origDepthWrite: mat.depthWrite,
      });
    }
  });

  return { materials: Array.from(materials.values()), lights };
}

function updateEntryFade(
  entry: LandmarkEntry,
  dt: number,
  elapsed: number,
  hoveredEntry: LandmarkEntry | null,
  focusedEntry: LandmarkEntry | null
): void {
  const isFocused = focusedEntry === entry;
  const shouldShow = focusedEntry === null || isFocused;
  const fadeSpeed = shouldShow ? 6.5 : 8.5;
  entry.fade = THREE.MathUtils.lerp(entry.fade, shouldShow ? 1.0 : 0.0, 1 - Math.exp(-dt * fadeSpeed));

  if (entry.fade < 0.03) {
    entry.fade = 0.0;
    entry.instance.root.visible = false;
    return;
  }

  entry.instance.root.visible = true;
  entry.instance.update(elapsed, dt, { hovered: hoveredEntry === entry, focused: isFocused });

  if (entry.fade < 0.995) {
    entry.wasFading = true;
    for (const item of entry.fadeables.materials) {
      item.mat.transparent = true;
      item.mat.depthWrite = false;
      item.mat.opacity = item.origOpacity * entry.fade;
    }
    for (const item of entry.fadeables.lights) {
      item.light.intensity *= entry.fade;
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

// --- 1. Renderer, Scene & Lighting ---
const canvas = getSceneCanvas();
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
const cameraRig = createCameraRig(camera, canvas);

const sky = createSkyDome();
scene.add(sky.mesh);
scene.environment = sky.bakeEnvironment(renderer);
scene.environmentIntensity = 0.88;

scene.add(new THREE.HemisphereLight('#c4d8dc', '#384636', 1.15));

const sunLight = new THREE.DirectionalLight('#f8d8ab', 2.45);
sunLight.position.set(-42, 44, 34);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 165;
sunLight.shadow.camera.left = -48;
sunLight.shadow.camera.right = 48;
sunLight.shadow.camera.top = 48;
sunLight.shadow.camera.bottom = -48;
sunLight.shadow.bias = -0.00045;
scene.add(sunLight);

const rimLight = new THREE.DirectionalLight('#7eb2c4', 0.85);
rimLight.position.set(34, 24, -46);
scene.add(rimLight);

// --- 2. World Layers & Landmarks ---
const assets: SceneAssets = {
  concreteMaps: createConcreteMaps(),
  limestoneTexture: createLimestoneTexture(),
  metalTexture: createIndustrialMetalTexture(),
  megaLightsTexture: createMegastructureLightsTexture(),
  glyphTexture: createIteratorGlyphTexture('#5eead4'),
  glowTexture: createSoftGlowTexture(),
};

const terrain = createTerrain(assets.concreteMaps, assets.metalTexture, fogColor);
const megastructures = createMegastructures(
  assets.concreteMaps,
  assets.metalTexture,
  assets.megaLightsTexture
);
const atmosphere = createAtmosphere(assets.glowTexture);
scene.add(terrain.group, megastructures.group, atmosphere.group);

const entries: LandmarkEntry[] = [];
const hitMeshes: THREE.Mesh[] = [];
const entryByHitMesh = new Map<THREE.Object3D, LandmarkEntry>();

for (const project of PROJECTS) {
  const groundY = getTerrainHeight(project.position[0], project.position[2]);
  const instance = buildLandmark(project, assets);
  instance.root.position.set(project.position[0], groundY, project.position[2]);
  scene.add(instance.root);

  const entry: LandmarkEntry = {
    project,
    instance,
    groundY,
    fade: 1.0,
    wasFading: false,
    fadeables: collectFadeables(instance.root),
  };
  entries.push(entry);
  hitMeshes.push(instance.hitMesh);
  entryByHitMesh.set(instance.hitMesh, entry);
}

// --- 3. Quality, Interaction, Audio & HUD ---
const postPipeline = createPostPipeline(renderer, scene, camera);
const audio = createAmbientAudio();
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2(-99, -99);

let qualityMode: QualityMode = 'high';
let userOverrodeQuality = false;
let hoveredEntry: LandmarkEntry | null = null;
let focusedEntry: LandmarkEntry | null = null;

function selectEntry(entry: LandmarkEntry): void {
  focusedEntry = entry;
  cameraRig.focusOn(entry);
  hud.setFocused(entry);
  audio.playTone(entry.project.landmark === 'iterator' ? 528 : 396, 0.42, 0.055);
}

function returnToOverview(): void {
  if (!focusedEntry) return;
  focusedEntry = null;
  cameraRig.returnToOverview();
  hud.setFocused(null);
  audio.playTone(264, 0.34, 0.04);
}

function cycleLandmark(delta: number): void {
  if (entries.length === 0) return;
  const fallbackIdx = delta > 0 ? 0 : entries.length - 1;
  const nextIdx = focusedEntry
    ? (entries.indexOf(focusedEntry) + delta + entries.length) % entries.length
    : fallbackIdx;
  const target = entries[nextIdx];
  if (target) selectEntry(target);
}

function applyQualityPreset(mode: QualityMode): QualityMode {
  qualityMode = mode;
  const dpr = Math.min(window.devicePixelRatio || 1, mode === 'eco' ? 1.0 : 1.5);
  renderer.setPixelRatio(dpr);
  renderer.shadowMap.enabled = mode !== 'eco';
  terrain.setQuality(mode);
  atmosphere.setQuality(mode);
  postPipeline.resize(window.innerWidth, window.innerHeight, dpr);
  hud.setQualityLabel(mode);
  return qualityMode;
}

const hud = createHud({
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

const isMobileDevice = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 760;
if (isMobileDevice) applyQualityPreset('eco');

function raycastLandmark(): LandmarkEntry | null {
  raycaster.setFromCamera(pointerNDC, camera);
  const targets = focusedEntry ? [focusedEntry.instance.hitMesh] : hitMeshes;
  const firstHit = raycaster.intersectObjects(targets, false)[0];
  return firstHit ? (entryByHitMesh.get(firstHit.object) ?? null) : null;
}

window.addEventListener('pointermove', (e: PointerEvent) => {
  pointerNDC.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
});

canvas.addEventListener('click', () => {
  if (cameraRig.isDragMoved()) return;
  const hit = raycastLandmark();
  if (hit && hit !== focusedEntry) {
    selectEntry(hit);
  } else if (!hit && focusedEntry) {
    returnToOverview();
  }
});

window.addEventListener('keydown', (e: KeyboardEvent) => {
  if (e.key === 'Escape') {
    hud.closeOverlays();
    returnToOverview();
  } else if (e.key === 'ArrowRight' && focusedEntry) {
    cycleLandmark(1);
  } else if (e.key === 'ArrowLeft' && focusedEntry) {
    cycleLandmark(-1);
  } else if (e.key >= '1' && e.key <= '9') {
    const target = entries[Number(e.key) - 1];
    if (target) selectEntry(target);
  }
});

window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  cameraRig.updateProjection();
  renderer.setSize(w, h);
  postPipeline.resize(w, h, renderer.getPixelRatio());
});

const clock = new THREE.Clock();
let isTabHidden = document.hidden;
document.addEventListener('visibilitychange', () => {
  isTabHidden = document.hidden;
  if (!isTabHidden) clock.getDelta();
});

// --- 4. Render Loop ---
let elapsed = 0;
let lastHoverId: string | null = null;
let perfFrames = 0;
let perfTime = 0;
let perfChecked = false;

function checkPerfFallback(rawDt: number): void {
  if (perfChecked || userOverrodeQuality || qualityMode !== 'high' || elapsed <= 1.0) return;
  perfFrames++;
  perfTime += rawDt;
  if (perfTime >= 2.5) {
    perfChecked = true;
    if (perfFrames / perfTime < 24) applyQualityPreset('eco');
  }
}

function animate(): void {
  requestAnimationFrame(animate);
  if (isTabHidden) return;

  const rawDt = clock.getDelta();
  const dt = Math.min(rawDt, 0.05);
  elapsed += dt;
  checkPerfFallback(rawDt);

  hoveredEntry = raycastLandmark();
  canvas.classList.toggle('is-hovering', hoveredEntry !== null);

  const hoverId = hoveredEntry?.project.id ?? null;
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
    updateEntryFade(entry, dt, elapsed, hoveredEntry, focusedEntry);
  }

  if (qualityMode === 'high') {
    postPipeline.render(elapsed);
  } else {
    renderer.render(scene, camera);
  }
  hud.updateProjections(camera, hoveredEntry, focusedEntry);
}

animate();
