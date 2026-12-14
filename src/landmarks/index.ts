import { createCapitolLandmark } from './capitol.js';
import { createCudaMonolithLandmark } from './cudaMonolith.js';
import { createDukesArchiveLandmark } from './dukesArchive.js';
import { createIteratorLandmark } from './iterator.js';
import { createManifoldShrineLandmark } from './manifoldShrine.js';
import type { LandmarkInstance, LandmarkKey, Project, SceneAssets } from '../types.ts';

const BUILDERS: Record<LandmarkKey, (assets: SceneAssets) => LandmarkInstance> = {
  capitol: createCapitolLandmark,
  iterator: createIteratorLandmark,
  cudaMonolith: createCudaMonolithLandmark,
  manifoldShrine: createManifoldShrineLandmark,
  dukesArchive: createDukesArchiveLandmark,
};

export function buildLandmark(project: Project, assets: SceneAssets): LandmarkInstance {
  return BUILDERS[project.landmark](assets);
}
