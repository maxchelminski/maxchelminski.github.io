import { createCapitolLandmark } from './capitol.js';
import { createIteratorLandmark } from './iterator.js';
import { createCudaMonolithLandmark } from './cudaMonolith.js';
import { createRelaySpireLandmark } from './relaySpire.js';
import { createSunkenConduitLandmark } from './sunkenConduit.js';

const BUILDERS = {
  capitol: createCapitolLandmark,
  iterator: createIteratorLandmark,
  cudaMonolith: createCudaMonolithLandmark,
  relaySpire: createRelaySpireLandmark,
  sunkenConduit: createSunkenConduitLandmark,
};

/**
 * Factory mapping each project's `landmark` key to its modular 3D structure.
 */
export function buildLandmark(project, assets) {
  const builder = BUILDERS[project.landmark] || createRelaySpireLandmark;
  return builder(assets);
}
