import * as THREE from 'three';

/**
 * Cinematic camera rig supporting:
 * - Wide desktop overview with gentle pointer parallax + constrained drag orbit
 * - Portrait mobile aspect adaptation: widened FOV + smooth horizontal swipe-panning across the plain
 * - Focus mode: damped zoom framing landmarks beside the desktop drawer or above the mobile sheet
 */
export class CameraRig {
  constructor(camera, domElement) {
    this.camera = camera;
    this.domElement = domElement;

    this.overviewBasePos = new THREE.Vector3(0.5, 25.0, 54.5);
    this.overviewBaseTarget = new THREE.Vector3(0.5, 4.8, -5.0);

    this.desiredPos = this.overviewBasePos.clone();
    this.desiredTarget = this.overviewBaseTarget.clone();

    this.currentPos = this.overviewBasePos.clone();
    this.currentTarget = this.overviewBaseTarget.clone();

    this.focusLandmark = null;
    this.focusBaseOffset = new THREE.Vector3();
    this.focusBaseTarget = new THREE.Vector3();

    this.pointer = new THREE.Vector2(0, 0);
    this.smoothPointer = new THREE.Vector2(0, 0);

    this.orbitYaw = 0;
    this.orbitPitch = 0;
    this.orbitZoom = 1.0;
    this.panX = 0; // Lateral pan across the plain for narrow portrait screens

    this.isDragging = false;
    this.dragMoved = false;
    this.lastDrag = { x: 0, y: 0 };

    this._bindEvents();
    this.updateProjection();
  }

  updateProjection() {
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    this.camera.aspect = aspect;
    // Widen vertical FOV on portrait phones so horizontal FOV stays generous without fisheye
    this.camera.fov = aspect < 1.0 ? THREE.MathUtils.clamp(44 / Math.pow(aspect, 0.42), 44, 64) : 44;
    this.camera.updateProjectionMatrix();
  }

  _bindEvents() {
    this.domElement.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      this.isDragging = true;
      this.dragMoved = false;
      this.lastDrag.x = e.clientX;
      this.lastDrag.y = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

      if (!this.isDragging) return;
      const dx = e.clientX - this.lastDrag.x;
      const dy = e.clientY - this.lastDrag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) {
        this.dragMoved = true;
      }
      this.lastDrag.x = e.clientX;
      this.lastDrag.y = e.clientY;

      const isNarrow = window.innerWidth < 820;
      if (!this.focusLandmark && isNarrow) {
        // On portrait/mobile overview, horizontal swipe glides laterally across all 5 structures
        this.panX = THREE.MathUtils.clamp(this.panX - dx * 0.085, -19, 19);
        this.orbitPitch = THREE.MathUtils.clamp(this.orbitPitch + dy * 0.0022, -0.14, 0.16);
      } else {
        const maxYaw = this.focusLandmark ? 0.65 : 0.42;
        const maxPitch = this.focusLandmark ? 0.24 : 0.16;
        this.orbitYaw = THREE.MathUtils.clamp(this.orbitYaw - dx * 0.0032, -maxYaw, maxYaw);
        this.orbitPitch = THREE.MathUtils.clamp(this.orbitPitch + dy * 0.0022, -maxPitch, maxPitch);
      }
    });

    window.addEventListener('pointerup', () => {
      this.isDragging = false;
    });

    this.domElement.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const minZoom = this.focusLandmark ? 0.72 : 0.74;
        const maxZoom = this.focusLandmark ? 1.32 : 1.28;
        this.orbitZoom = THREE.MathUtils.clamp(
          this.orbitZoom + e.deltaY * 0.00055,
          minZoom,
          maxZoom
        );
      },
      { passive: false }
    );
  }

  focusOn(landmarkEntry) {
    this.focusLandmark = landmarkEntry;
    const { project, groundY } = landmarkEntry;
    const base = new THREE.Vector3(project.position[0], groundY, project.position[2]);

    this.focusBaseTarget.copy(base).add(new THREE.Vector3(...project.lookAtOffset));
    this.focusBaseOffset.set(...project.cameraOffset);

    this.orbitYaw = 0;
    this.orbitPitch = 0;
    this.orbitZoom = 1.0;
  }

  returnToOverview() {
    this.focusLandmark = null;
    this.orbitYaw = 0;
    this.orbitPitch = 0;
    this.orbitZoom = 1.0;
  }

  update(dt, time) {
    const clampedDt = Math.min(dt, 0.05);
    const pointerLerp = 1 - Math.exp(-clampedDt * 4.0);
    this.smoothPointer.lerp(this.pointer, pointerLerp);

    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    const aspect = w / h;
    const isDesktop = w > 900;
    const isMobilePortrait = aspect < 0.85;

    if (this.focusLandmark) {
      const mobileDistBoost = isMobilePortrait ? 1.26 : w <= 900 ? 1.12 : 1.0;
      const offset = this.focusBaseOffset.clone().multiplyScalar(this.orbitZoom * mobileDistBoost);
      const parallaxScale = isMobilePortrait ? 0.02 : 1.0;
      const yaw = this.orbitYaw - this.smoothPointer.x * 0.09 * parallaxScale;
      const pitch = this.orbitPitch + this.smoothPointer.y * 0.045 * parallaxScale;

      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
      offset.y = Math.max(2.4, offset.y + pitch * 8.0 + Math.sin(time * 0.45) * 0.12);

      this.desiredTarget.copy(this.focusBaseTarget);

      if (isDesktop) {
        // Shift target right so landmark centers in the left open canvas beside the side drawer
        const rightShift = 3.2;
        const forward = offset.clone().negate().normalize();
        const rightVec = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
        this.desiredTarget.addScaledVector(rightVec, rightShift);
        this.desiredPos.copy(this.focusBaseTarget).add(offset).addScaledVector(rightVec, rightShift * 0.45);
      } else {
        // On mobile/tablet bottom-sheet layout, bias lookAt downward so the 3D structure sits cleanly in the upper open half
        this.desiredTarget.y -= isMobilePortrait ? 2.6 : 1.4;
        this.desiredPos.copy(this.focusBaseTarget).add(offset);
      }
    } else {
      const portraitPullback = isMobilePortrait ? 1.14 : 1.0;
      const rel = this.overviewBasePos
        .clone()
        .sub(this.overviewBaseTarget)
        .multiplyScalar(this.orbitZoom * portraitPullback);

      const parallaxScale = isMobilePortrait ? 0.0 : 1.0;
      const yaw = this.orbitYaw - this.smoothPointer.x * 0.11 * parallaxScale;
      const pitch = this.orbitPitch + this.smoothPointer.y * 0.05 * parallaxScale;

      rel.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
      rel.y = THREE.MathUtils.clamp(rel.y + pitch * 14.0, 9.5, 38.0);

      const activePanX = w < 820 ? this.panX : 0;
      this.desiredTarget.copy(this.overviewBaseTarget);
      this.desiredTarget.x += activePanX + this.smoothPointer.x * 2.2 * parallaxScale;
      this.desiredTarget.y += this.smoothPointer.y * 0.9 * parallaxScale;

      this.desiredPos.copy(this.overviewBaseTarget).add(rel);
      this.desiredPos.x += activePanX;
      this.desiredPos.y += Math.sin(time * 0.32) * 0.25;
    }

    const stiffness = this.focusLandmark ? 3.8 : 3.2;
    const alpha = 1 - Math.exp(-clampedDt * stiffness);

    this.currentPos.lerp(this.desiredPos, alpha);
    this.currentTarget.lerp(this.desiredTarget, alpha);

    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentTarget);
  }
}
