import * as THREE from 'three';

import { createCameraRig } from './core/cameraRig.ts';
import { createPostPipeline } from './core/postprocessing.ts';
import {
  createConcreteMaps,
  createIndustrialMetalTexture,
  createIteratorGlyphTexture,
  createLimestoneTexture,
  createSoftGlowTexture,
} from './core/textures.js';
import { PROJECTS } from './data/projects.ts';
import { buildLandmark } from './landmarks/index.ts';
import type { LandmarkEntry, QualityMode, SceneAssets } from './types.ts';
import { createHud } from './ui/hud.ts';
import { createAtmosphere } from './world/atmosphere.js';
import { createMegastructures } from './world/megastructures.js';
import { createSkyDome } from './world/sky.js';
import { createTerrain, getTerrainHeight } from './world/terrain.js';

const LOW_END_GPU_RE =
  /swiftshader|llvmpipe|software|microsoft basic render|intel\(r\)\s*hd|mali-4|adreno\s*[34]|powervr/i;

function getSceneCanvas(): HTMLCanvasElement {
  const el = document.getElementById('scene-canvas');
  if (!(el instanceof HTMLCanvasElement)) {
    throw new Error('Missing #scene-canvas element');
  }
  return el;
}

function getDeviceMemoryGb(): number | null {
  if (!('deviceMemory' in navigator)) return null;
  const val: unknown = Reflect.get(navigator, 'deviceMemory');
  return typeof val === 'number' ? val : null;
}

function isLowSpecGpu(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
  if (!debugExt) return false;
  const raw: unknown = gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL);
  return typeof raw === 'string' && LOW_END_GPU_RE.test(raw);
}

function detectInitialQuality(renderer: THREE.WebGLRenderer): QualityMode {
  const isMobile = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 760;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lowCores =
    typeof navigator.hardwareConcurrency === 'number' &&
    navigator.hardwareConcurrency > 0 &&
    navigator.hardwareConcurrency <= 4;
  const memGb = getDeviceMemoryGb();
  const lowMemory = memGb !== null && memGb <= 4;

  if (isMobile || reducedMotion || lowCores || lowMemory || isLowSpecGpu(renderer.getContext())) {
    return 'eco';
  }
  return 'high';
}

// --- 1. Renderer, Scene & Daylight Lighting ---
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
// Bake static sunlight shadows once instead of re-rendering a 2048x2048 depth map 60x/sec
renderer.shadowMap.autoUpdate = false;

const fogColor = new THREE.Color('#88a5b8');
const scene = new THREE.Scene();
scene.background = fogColor;
scene.fog = new THREE.FogExp2(fogColor, 0.0072);

const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.3, 420);
const cameraRig = createCameraRig(camera, canvas);

const sky = createSkyDome();
scene.add(sky.mesh);
scene.environment = sky.bakeEnvironment(renderer);
scene.environmentIntensity = 0.92;

scene.add(new THREE.HemisphereLight('#d8ecff', '#485b42', 1.28));

const sunLight = new THREE.DirectionalLight('#fff7ea', 2.4);
sunLight.position.set(-36, 62, 34);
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

const rimLight = new THREE.DirectionalLight('#90bfe0', 0.8);
rimLight.position.set(34, 24, -46);
scene.add(rimLight);

// --- 2. World Layers & Landmarks ---
const assets: SceneAssets = {
  concreteMaps: createConcreteMaps(),
  limestoneTexture: createLimestoneTexture(),
  metalTexture: createIndustrialMetalTexture(),
  glyphTexture: createIteratorGlyphTexture('#5eead4'),
  glowTexture: createSoftGlowTexture(),
};

const terrain = createTerrain(assets.concreteMaps, assets.metalTexture, fogColor);
const megastructures = createMegastructures(assets.concreteMaps, assets.metalTexture);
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

  const entry: LandmarkEntry = { project, instance, groundY };
  entries.push(entry);
  hitMeshes.push(instance.hitMesh);
  entryByHitMesh.set(instance.hitMesh, entry);
}

// Bake initial static shadow map once after all landmarks & terrain are mounted
renderer.shadowMap.needsUpdate = true;

// --- 3. Quality, Interaction & HUD ---
const postPipeline = createPostPipeline(renderer, scene, camera);
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2(-99, -99);
const prevCamPos = new THREE.Vector3(Infinity, Infinity, Infinity);

let qualityMode: QualityMode = 'high';
let userOverrodeQuality = false;
let hoveredEntry: LandmarkEntry | null = null;
let focusedEntry: LandmarkEntry | null = null;
let pointerDirty = false;

function selectEntry(entry: LandmarkEntry): void {
  focusedEntry = entry;
  cameraRig.focusOn(entry);
  hud.setFocused(entry);
  pointerDirty = true;
}

function returnToOverview(): void {
  if (!focusedEntry) return;
  focusedEntry = null;
  cameraRig.returnToOverview();
  hud.setFocused(null);
  pointerDirty = true;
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
  if (mode === 'high') renderer.shadowMap.needsUpdate = true;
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
  onToggleQuality: () => {
    userOverrodeQuality = true;
    return applyQualityPreset(qualityMode === 'high' ? 'eco' : 'high');
  },
});

applyQualityPreset(detectInitialQuality(renderer));

function raycastLandmark(): LandmarkEntry | null {
  raycaster.setFromCamera(pointerNDC, camera);
  const targets = focusedEntry ? [focusedEntry.instance.hitMesh] : hitMeshes;
  const firstHit = raycaster.intersectObjects(targets, false)[0];
  return firstHit ? (entryByHitMesh.get(firstHit.object) ?? null) : null;
}

window.addEventListener('pointermove', (e: PointerEvent) => {
  pointerNDC.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  pointerDirty = true;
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
  hud.onResize();
  pointerDirty = true;
});

const clock = new THREE.Clock();
let isTabHidden = document.hidden;
document.addEventListener('visibilitychange', () => {
  isTabHidden = document.hidden;
  if (!isTabHidden) clock.getDelta();
});

// --- 4. Render Loop ---
let elapsed = 0;
let perfFrames = 0;
let perfTime = 0;
let perfChecked = false;

function checkPerfFallback(rawDt: number): void {
  if (perfChecked || userOverrodeQuality || qualityMode !== 'high' || elapsed <= 1.2) return;
  perfFrames++;
  perfTime += rawDt;
  if (perfTime >= 2.5) {
    perfChecked = true;
    if (perfFrames / perfTime < 36) applyQualityPreset('eco');
  }
}

function animate(): void {
  requestAnimationFrame(animate);
  if (isTabHidden) return;

  const rawDt = clock.getDelta();
  const dt = Math.min(rawDt, 0.05);
  elapsed += dt;
  checkPerfFallback(rawDt);

  cameraRig.update(dt, elapsed);

  const camMoved = prevCamPos.distanceToSquared(camera.position) > 0.0004;
  if (pointerDirty || camMoved) {
    prevCamPos.copy(camera.position);
    pointerDirty = false;
    hoveredEntry = raycastLandmark();
    canvas.classList.toggle('is-hovering', hoveredEntry !== null);
  }

  sky.update(elapsed);
  terrain.update(elapsed);
  atmosphere.update(elapsed);

  for (const entry of entries) {
    entry.instance.update(elapsed, dt, {
      hovered: hoveredEntry === entry,
      focused: focusedEntry === entry,
    });
  }

  if (qualityMode === 'high') {
    postPipeline.render(elapsed);
  } else {
    renderer.render(scene, camera);
  }
  hud.updateProjections(camera, hoveredEntry, focusedEntry);
}

animate();
