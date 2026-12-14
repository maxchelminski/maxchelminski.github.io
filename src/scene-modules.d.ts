declare module '*/core/textures.js' {
  import type * as THREE from 'three';

  export interface TextureConcreteMaps {
    readonly map: THREE.CanvasTexture;
    readonly bumpMap: THREE.CanvasTexture;
  }

  export function createConcreteMaps(options?: {
    repeat?: readonly [number, number];
    baseColor?: string;
    stainColor?: string;
  }): TextureConcreteMaps;
  export function createLimestoneTexture(repeat?: readonly [number, number]): THREE.CanvasTexture;
  export function createIndustrialMetalTexture(options?: {
    repeat?: readonly [number, number];
  }): THREE.CanvasTexture;
  export function createMegastructureLightsTexture(): THREE.CanvasTexture;
  export function createIteratorGlyphTexture(glowHex?: string): THREE.CanvasTexture;
  export function createSoftGlowTexture(): THREE.CanvasTexture;
}

declare module '*/world/sky.js' {
  import type * as THREE from 'three';

  export function createSkyDome(): {
    readonly mesh: THREE.Mesh;
    readonly sunDir: THREE.Vector3;
    readonly bakeEnvironment: (renderer: THREE.WebGLRenderer) => THREE.Texture;
    readonly update: (time: number) => void;
  };
}

declare module '*/world/terrain.js' {
  import type * as THREE from 'three';

  export function getTerrainHeight(x: number, z: number): number;
  export function createTerrain(
    concreteMaps: { readonly map: THREE.CanvasTexture; readonly bumpMap: THREE.CanvasTexture },
    metalTexture: THREE.CanvasTexture,
    fogColor?: THREE.Color
  ): {
    readonly group: THREE.Group;
    readonly terrainMesh: THREE.Mesh;
    readonly setQuality: (mode: 'high' | 'eco') => void;
    readonly update: (time: number) => void;
  };
}

declare module '*/world/megastructures.js' {
  import type * as THREE from 'three';

  export function createMegastructures(
    concreteMaps: { readonly map: THREE.CanvasTexture; readonly bumpMap: THREE.CanvasTexture },
    metalTexture: THREE.CanvasTexture,
    megaLightsTexture: THREE.CanvasTexture
  ): {
    readonly group: THREE.Group;
    readonly update: (time: number) => void;
  };
}

declare module '*/world/atmosphere.js' {
  import type * as THREE from 'three';

  export function createAtmosphere(glowTexture: THREE.CanvasTexture): {
    readonly group: THREE.Group;
    readonly setQuality: (mode: 'high' | 'eco') => void;
    readonly update: (time: number) => void;
  };
}

declare module '*/capitol.js' {
  import type * as THREE from 'three';
  export function createCapitolLandmark(assets: {
    readonly concreteMaps: { readonly map: THREE.CanvasTexture; readonly bumpMap: THREE.CanvasTexture };
    readonly limestoneTexture: THREE.CanvasTexture;
    readonly metalTexture: THREE.CanvasTexture;
    readonly glowTexture: THREE.CanvasTexture;
  }): {
    readonly root: THREE.Group;
    readonly hitMesh: THREE.Mesh;
    readonly setMode: (modeId: string) => void;
    readonly update: (
      time: number,
      dt: number,
      state: { readonly hovered: boolean; readonly focused: boolean }
    ) => void;
  };
}

declare module '*/iterator.js' {
  import type * as THREE from 'three';
  export function createIteratorLandmark(assets: {
    readonly concreteMaps: { readonly map: THREE.CanvasTexture; readonly bumpMap: THREE.CanvasTexture };
    readonly metalTexture: THREE.CanvasTexture;
    readonly glyphTexture: THREE.CanvasTexture;
    readonly glowTexture: THREE.CanvasTexture;
  }): {
    readonly root: THREE.Group;
    readonly hitMesh: THREE.Mesh;
    readonly setMode: (modeId: string) => void;
    readonly getAxisAnchors: () => readonly {
      readonly label: string;
      readonly worldPos: THREE.Vector3;
      readonly color: string;
    }[];
    readonly update: (
      time: number,
      dt: number,
      state: { readonly hovered: boolean; readonly focused: boolean }
    ) => void;
  };
}

declare module '*/cudaMonolith.js' {
  import type * as THREE from 'three';
  export function createCudaMonolithLandmark(assets: {
    readonly concreteMaps: { readonly map: THREE.CanvasTexture; readonly bumpMap: THREE.CanvasTexture };
    readonly metalTexture: THREE.CanvasTexture;
  }): {
    readonly root: THREE.Group;
    readonly hitMesh: THREE.Mesh;
    readonly setMode: (modeId: string) => void;
    readonly update: (
      time: number,
      dt: number,
      state: { readonly hovered: boolean; readonly focused: boolean }
    ) => void;
  };
}

declare module '*/manifoldShrine.js' {
  import type * as THREE from 'three';
  export function createManifoldShrineLandmark(assets: {
    readonly concreteMaps: { readonly map: THREE.CanvasTexture; readonly bumpMap: THREE.CanvasTexture };
    readonly limestoneTexture: THREE.CanvasTexture;
    readonly metalTexture: THREE.CanvasTexture;
    readonly glowTexture: THREE.CanvasTexture;
  }): {
    readonly root: THREE.Group;
    readonly hitMesh: THREE.Mesh;
    readonly setMode: (modeId: string) => void;
    readonly update: (
      time: number,
      dt: number,
      state: { readonly hovered: boolean; readonly focused: boolean }
    ) => void;
  };
}

declare module '*/dukesArchive.js' {
  import type * as THREE from 'three';
  export function createDukesArchiveLandmark(assets: {
    readonly concreteMaps: { readonly map: THREE.CanvasTexture; readonly bumpMap: THREE.CanvasTexture };
    readonly limestoneTexture: THREE.CanvasTexture;
    readonly metalTexture: THREE.CanvasTexture;
    readonly glowTexture: THREE.CanvasTexture;
  }): {
    readonly root: THREE.Group;
    readonly hitMesh: THREE.Mesh;
    readonly setMode: (modeId: string) => void;
    readonly update: (
      time: number,
      dt: number,
      state: { readonly hovered: boolean; readonly focused: boolean }
    ) => void;
  };
}
