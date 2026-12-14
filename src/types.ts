import type * as THREE from 'three';

export type Vec3Tuple = readonly [number, number, number];
export type QualityMode = 'high' | 'eco';
export type LandmarkKey =
  | 'capitol'
  | 'iterator'
  | 'cudaMonolith'
  | 'manifoldShrine'
  | 'dukesArchive';

export interface SimMode {
  readonly id: string;
  readonly label: string;
}

export interface ArchiveLink {
  readonly title: string;
  readonly detail: string;
  readonly url: string;
}

interface ProjectBase {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly url: string;
  readonly landmark: LandmarkKey;
  readonly position: Vec3Tuple;
  readonly labelOffset: Vec3Tuple;
  readonly cameraOffset: Vec3Tuple;
  readonly lookAtOffset: Vec3Tuple;
  readonly accent: string;
  readonly tags: readonly string[];
  readonly description: string;
}

export interface LiveProject extends ProjectBase {
  readonly status: 'LIVE';
  readonly simModes: readonly SimMode[];
  readonly repoUrl?: string;
}

export interface WipProject extends ProjectBase {
  readonly status: 'WIP';
  readonly markerTag: 'WIP';
  readonly ctaLabel: string;
}

export interface ArchiveProject extends ProjectBase {
  readonly status: 'ARCHIVE';
  readonly markerTag: 'ARCHIVE';
  readonly ctaLabel: string;
  readonly archiveLinks: readonly ArchiveLink[];
}

export type Project = LiveProject | WipProject | ArchiveProject;

export interface ConcreteMaps {
  readonly map: THREE.CanvasTexture;
  readonly bumpMap: THREE.CanvasTexture;
}

export interface SceneAssets {
  readonly concreteMaps: ConcreteMaps;
  readonly limestoneTexture: THREE.CanvasTexture;
  readonly metalTexture: THREE.CanvasTexture;
  readonly megaLightsTexture: THREE.CanvasTexture;
  readonly glyphTexture: THREE.CanvasTexture;
  readonly glowTexture: THREE.CanvasTexture;
}

export interface AxisAnchor {
  readonly label: string;
  readonly worldPos: THREE.Vector3;
  readonly color: string;
}

export interface LandmarkInstance {
  readonly root: THREE.Group;
  readonly hitMesh: THREE.Mesh;
  readonly setMode: (modeId: string) => void;
  readonly getAxisAnchors?: () => readonly AxisAnchor[];
  readonly update: (
    time: number,
    dt: number,
    state: { readonly hovered: boolean; readonly focused: boolean }
  ) => void;
}

export interface FadeableMaterial {
  readonly mat: THREE.Material;
  readonly origOpacity: number;
  readonly origTransparent: boolean;
  readonly origDepthWrite: boolean;
}

export interface FadeableLight {
  readonly light: { intensity: number };
  readonly baseIntensity: number;
}

export interface LandmarkEntry {
  readonly project: Project;
  readonly instance: LandmarkInstance;
  readonly groundY: number;
  readonly fadeables: {
    readonly materials: readonly FadeableMaterial[];
    readonly lights: readonly FadeableLight[];
  };
  fade: number;
  wasFading: boolean;
}

export function assertNever(value: never): never {
  throw new Error(`Unexpected variant: ${JSON.stringify(value)}`);
}
