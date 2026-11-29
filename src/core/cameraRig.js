import * as THREE from 'three';

/**
 * Cinematic camera rig supporting:
 * - Overview mode: expansive view over the plain with gentle mouse parallax + constrained drag orbit
 * - Focus mode: smooth damped zoom into any landmark with subtle inspection orbit
 */
export class CameraRig {
  constructor(camera, domElement) {
    this.camera = camera;
    this.domElement = domElement;

    this.overviewBasePos = new THREE.Vector3(0.5, 24.0, 52.0);
    this.overviewBaseTarget = new THREE.Vector3(1.2, 4.6, -4.5);

    this.desiredPos = this.overviewBasePos.clone();
    this.desiredTarget = this.overviewBaseTarget.clone();

    this.currentPos = this.overviewBasePos.clone();
    this.currentTarget = this.overviewBaseTarget.clone();

    this.focusLandmark = null;
    this.focusBaseOffset = new THREE.Vector3();
    this.focusBaseTarget = new THREE.Vector3();

    // Pointer parallax (normalized -1..1)
    this.pointer = new THREE.Vector2(0, 0);
    this.smoothPointer = new THREE.Vector2(0, 0);

    // Subtle user orbit offsets (yaw/pitch/zoom)
    this.orbitYaw = 0;
    this.orbitPitch = 0;
    this.orbitZoom = 1.0;

    this.isDragging = false;
    this.dragMoved = false;
    this.lastDrag = { x: 0, y: 0 };

    this._bindEvents();
  }

  _bindEvents() {
    this.domElement.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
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
      if (Math.abs(dx) + Math.abs(dy) > 3) {
        this.dragMoved = true;
      }
      this.lastDrag.x = e.clientX;
      this.lastDrag.y = e.clientY;

      const maxYaw = this.focusLandmark ? 0.65 : 0.42;
      const maxPitch = this.focusLandmark ? 0.24 : 0.16;
      this.orbitYaw = THREE.MathUtils.clamp(this.orbitYaw - dx * 0.0032, -maxYaw, maxYaw);
      this.orbitPitch = THREE.MathUtils.clamp(this.orbitPitch + dy * 0.0022, -maxPitch, maxPitch);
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

    // Reset gentle inspection offsets smoothly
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

    if (this.focusLandmark) {
      // Rotate base focus offset by user orbit + subtle pointer parallax
      const offset = this.focusBaseOffset.clone().multiplyScalar(this.orbitZoom);
      const yaw = this.orbitYaw - this.smoothPointer.x * 0.09;
      const pitch = this.orbitPitch + this.smoothPointer.y * 0.045;

      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
      offset.y = Math.max(2.2, offset.y + pitch * 8.0 + Math.sin(time * 0.45) * 0.12);

      this.desiredTarget.copy(this.focusBaseTarget);
      // Shift look-at target along camera-right on desktop so the landmark centers in the left open canvas beside the drawer
      const rightShift = window.innerWidth > 900 ? 3.2 : 0.0;
      const forward = offset.clone().negate().normalize();
      const rightVec = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
      this.desiredTarget.addScaledVector(rightVec, rightShift);

      this.desiredPos.copy(this.focusBaseTarget).add(offset).addScaledVector(rightVec, rightShift * 0.45);
    } else {
      const rel = this.overviewBasePos.clone().sub(this.overviewBaseTarget).multiplyScalar(this.orbitZoom);
      const yaw = this.orbitYaw - this.smoothPointer.x * 0.11;
      const pitch = this.orbitPitch + this.smoothPointer.y * 0.05;

      rel.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
      rel.y = THREE.MathUtils.clamp(rel.y + pitch * 14.0, 9.5, 36.0);

      this.desiredTarget.copy(this.overviewBaseTarget);
      this.desiredTarget.x += this.smoothPointer.x * 2.2;
      this.desiredTarget.y += this.smoothPointer.y * 0.9;

      this.desiredPos.copy(this.overviewBaseTarget).add(rel);
      this.desiredPos.y += Math.sin(time * 0.32) * 0.25;
    }

    const stiffness = this.focusLandmark ? 3.8 : 3.0;
    const alpha = 1 - Math.exp(-clampedDt * stiffness);

    this.currentPos.lerp(this.desiredPos, alpha);
    this.currentTarget.lerp(this.desiredTarget, alpha);

    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentTarget);
  }
}
