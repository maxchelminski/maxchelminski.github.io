import { createCapitolLandmark } from './capitol.js';
import { createCudaMonolithLandmark } from './cudaMonolith.js';
import { createIteratorLandmark } from './iterator.js';
import { createRelaySpireLandmark } from './relaySpire.js';
import { createSunkenConduitLandmark } from './sunkenConduit.js';
import type { LandmarkInstance, LandmarkKey, Project, SceneAssets } from '../types.ts';

const BUILDERS: Record<LandmarkKey, (assets: SceneAssets) => LandmarkInstance> = {
  capitol: createCapitolLandmark,
  iterator: createIteratorLandmark,
  cudaMonolith: createCudaMonolithLandmark,
  relaySpire: createRelaySpireLandmark,
  sunkenConduit: createSunkenConduitLandmark,
};

export function buildLandmark(project: Project, assets: SceneAssets): LandmarkInstance {
  return BUILDERS[project.landmark](assets);
}
