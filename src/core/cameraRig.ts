import * as THREE from 'three';
import type { LandmarkEntry } from '../types.ts';

type CameraMode =
  | { readonly kind: 'overview' }
  | {
      readonly kind: 'focus';
      readonly baseTarget: THREE.Vector3;
      readonly baseOffset: THREE.Vector3;
    };

interface RigState {
  mode: CameraMode;
  orbitYaw: number;
  orbitPitch: number;
  orbitZoom: number;
  panX: number;
  isDragging: boolean;
  dragMoved: boolean;
  lastX: number;
  lastY: number;
  readonly pointer: THREE.Vector2;
  readonly smoothPointer: THREE.Vector2;
  readonly desiredPos: THREE.Vector3;
  readonly desiredTarget: THREE.Vector3;
  readonly currentPos: THREE.Vector3;
  readonly currentTarget: THREE.Vector3;
  readonly tmpOffset: THREE.Vector3;
  readonly tmpForward: THREE.Vector3;
  readonly tmpRight: THREE.Vector3;
}

export interface CameraRig {
  readonly isDragMoved: () => boolean;
  readonly updateProjection: () => void;
  readonly focusOn: (entry: LandmarkEntry) => void;
  readonly returnToOverview: () => void;
  readonly update: (dt: number, time: number) => void;
}

const OVERVIEW_POS = new THREE.Vector3(0.5, 25.0, 54.5);
const OVERVIEW_TARGET = new THREE.Vector3(0.5, 4.8, -5.0);
const UP = new THREE.Vector3(0, 1, 0);

function bindRigInput(domElement: HTMLCanvasElement, state: RigState): void {
  domElement.addEventListener('pointerdown', (e: PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    state.isDragging = true;
    state.dragMoved = false;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
  });

  window.addEventListener('pointermove', (e: PointerEvent) => {
    state.pointer.set(
      (e.clientX / window.innerWidth) * 2 - 1,
      -(e.clientY / window.innerHeight) * 2 + 1
    );
    if (!state.isDragging) return;

    const dx = e.clientX - state.lastX;
    const dy = e.clientY - state.lastY;
    if (Math.abs(dx) + Math.abs(dy) > 4) state.dragMoved = true;
    state.lastX = e.clientX;
    state.lastY = e.clientY;

    if (state.mode.kind === 'overview' && window.innerWidth < 820) {
      state.panX = THREE.MathUtils.clamp(state.panX - dx * 0.085, -19, 19);
      state.orbitPitch = THREE.MathUtils.clamp(state.orbitPitch + dy * 0.0022, -0.14, 0.16);
      return;
    }

    const maxYaw = state.mode.kind === 'focus' ? 0.65 : 0.42;
    const maxPitch = state.mode.kind === 'focus' ? 0.24 : 0.16;
    state.orbitYaw = THREE.MathUtils.clamp(state.orbitYaw - dx * 0.0032, -maxYaw, maxYaw);
    state.orbitPitch = THREE.MathUtils.clamp(state.orbitPitch + dy * 0.0022, -maxPitch, maxPitch);
  });

  window.addEventListener('pointerup', () => {
    state.isDragging = false;
  });

  domElement.addEventListener(
    'wheel',
    (e: WheelEvent) => {
      e.preventDefault();
      const minZoom = state.mode.kind === 'focus' ? 0.72 : 0.74;
      const maxZoom = state.mode.kind === 'focus' ? 1.32 : 1.28;
      state.orbitZoom = THREE.MathUtils.clamp(state.orbitZoom + e.deltaY * 0.00055, minZoom, maxZoom);
    },
    { passive: false }
  );
}

function computeFocusTargets(
  state: RigState,
  focus: Extract<CameraMode, { kind: 'focus' }>,
  time: number,
  width: number,
  isMobilePortrait: boolean
): void {
  let distBoost = 1.0;
  if (isMobilePortrait) distBoost = 1.26;
  else if (width <= 900) distBoost = 1.12;

  const parallax = isMobilePortrait ? 0.02 : 1.0;
  const yaw = state.orbitYaw - state.smoothPointer.x * 0.09 * parallax;
  const pitch = state.orbitPitch + state.smoothPointer.y * 0.045 * parallax;

  state.tmpOffset.copy(focus.baseOffset).multiplyScalar(state.orbitZoom * distBoost);
  state.tmpOffset.applyAxisAngle(UP, yaw);
  state.tmpOffset.y = Math.max(2.4, state.tmpOffset.y + pitch * 8.0 + Math.sin(time * 0.45) * 0.12);

  state.desiredTarget.copy(focus.baseTarget);
  if (width > 900) {
    // Pure lateral camera truck right so the landmark centers in the open left viewport without skewing view angle
    const rightShift = 2.95;
    state.tmpForward.copy(state.tmpOffset).negate().normalize();
    state.tmpRight.crossVectors(state.tmpForward, UP).normalize();
    state.desiredTarget.addScaledVector(state.tmpRight, rightShift);
    state.desiredPos
      .copy(focus.baseTarget)
      .add(state.tmpOffset)
      .addScaledVector(state.tmpRight, rightShift);
    return;
  }

  state.desiredTarget.y -= isMobilePortrait ? 2.6 : 1.4;
  state.desiredPos.copy(focus.baseTarget).add(state.tmpOffset);
}

function computeOverviewTargets(
  state: RigState,
  time: number,
  width: number,
  isMobilePortrait: boolean
): void {
  const pullback = isMobilePortrait ? 1.14 : 1.0;
  const parallax = isMobilePortrait ? 0.0 : 1.0;
  const yaw = state.orbitYaw - state.smoothPointer.x * 0.11 * parallax;
  const pitch = state.orbitPitch + state.smoothPointer.y * 0.05 * parallax;

  state.tmpOffset.copy(OVERVIEW_POS).sub(OVERVIEW_TARGET).multiplyScalar(state.orbitZoom * pullback);
  state.tmpOffset.applyAxisAngle(UP, yaw);
  state.tmpOffset.y = THREE.MathUtils.clamp(state.tmpOffset.y + pitch * 14.0, 9.5, 38.0);

  const activePanX = width < 820 ? state.panX : 0;
  state.desiredTarget.copy(OVERVIEW_TARGET);
  state.desiredTarget.x += activePanX + state.smoothPointer.x * 2.2 * parallax;
  state.desiredTarget.y += state.smoothPointer.y * 0.9 * parallax;

  state.desiredPos.copy(OVERVIEW_TARGET).add(state.tmpOffset);
  state.desiredPos.x += activePanX;
  state.desiredPos.y += Math.sin(time * 0.32) * 0.25;
}

function createRigState(): RigState {
  return {
    mode: { kind: 'overview' },
    orbitYaw: 0,
    orbitPitch: 0,
    orbitZoom: 1.0,
    panX: 0,
    isDragging: false,
    dragMoved: false,
    lastX: 0,
    lastY: 0,
    pointer: new THREE.Vector2(0, 0),
    smoothPointer: new THREE.Vector2(0, 0),
    desiredPos: OVERVIEW_POS.clone(),
    desiredTarget: OVERVIEW_TARGET.clone(),
    currentPos: OVERVIEW_POS.clone(),
    currentTarget: OVERVIEW_TARGET.clone(),
    tmpOffset: new THREE.Vector3(),
    tmpForward: new THREE.Vector3(),
    tmpRight: new THREE.Vector3(),
  };
}

export function createCameraRig(
  camera: THREE.PerspectiveCamera,
  domElement: HTMLCanvasElement
): CameraRig {
  const state = createRigState();

  function updateProjection(): void {
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    camera.aspect = aspect;
    camera.fov = aspect < 1.0 ? THREE.MathUtils.clamp(44 / Math.pow(aspect, 0.42), 44, 64) : 44;
    camera.updateProjectionMatrix();
  }

  function resetOrbit(): void {
    state.orbitYaw = 0;
    state.orbitPitch = 0;
    state.orbitZoom = 1.0;
  }

  bindRigInput(domElement, state);
  updateProjection();

  return {
    isDragMoved: () => state.dragMoved,
    updateProjection,
    focusOn(entry: LandmarkEntry): void {
      const { project, groundY } = entry;
      const baseTarget = new THREE.Vector3(
        project.position[0] + project.lookAtOffset[0],
        groundY + project.lookAtOffset[1],
        project.position[2] + project.lookAtOffset[2]
      );
      state.mode = {
        kind: 'focus',
        baseTarget,
        baseOffset: new THREE.Vector3(...project.cameraOffset),
      };
      resetOrbit();
    },
    returnToOverview(): void {
      state.mode = { kind: 'overview' };
      resetOrbit();
    },
    update(dt: number, time: number): void {
      const clampedDt = Math.min(dt, 0.05);
      state.smoothPointer.lerp(state.pointer, 1 - Math.exp(-clampedDt * 4.0));

      const width = window.innerWidth;
      const isMobilePortrait = width / Math.max(1, window.innerHeight) < 0.85;
      if (state.mode.kind === 'focus') {
        computeFocusTargets(state, state.mode, time, width, isMobilePortrait);
      } else {
        computeOverviewTargets(state, time, width, isMobilePortrait);
      }

      const alpha = 1 - Math.exp(-clampedDt * (state.mode.kind === 'focus' ? 3.8 : 3.2));
      state.currentPos.lerp(state.desiredPos, alpha);
      state.currentTarget.lerp(state.desiredTarget, alpha);
      camera.position.copy(state.currentPos);
      camera.lookAt(state.currentTarget);
    },
  };
}
