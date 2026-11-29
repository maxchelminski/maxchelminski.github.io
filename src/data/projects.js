/**
 * Data-driven project registry.
 * Arranged in a balanced ring around the central junction hub:
 * - Eigenpolitics commands the northern center crest
 * - Relay Spire (mid-left) & CUDA Studio (front-left, in front of Relay Spire) flank the west
 * - Gemma Semantic Axes (mid-right) & Sunken Conduit (front-right) flank the east
 */
export const PROJECTS = [
  {
    id: 'eigenpolitics',
    title: 'Eigenpolitics',
    subtitle: 'Spectral Analysis of the U.S. Senate',
    status: 'LIVE',
    url: 'https://maxchelminski.github.io/eigenpolitics/',
    landmark: 'capitol',
    position: [-1.5, 0, -19.5],
    labelOffset: [0, 15.6, -0.8],
    cameraOffset: [13.2, 7.6, 17.8],
    lookAtOffset: [0, 6.2, -0.2],
    accent: '#f5b864',
    tags: ['Spectral Graph Theory', 'Graph Laplacian', 'US Senate'],
    description:
      'Modeling the U.S. Senate as a dynamic graph to quantify polarization as a topological phase transition and identify spectral gaps in voting patterns.',
    simModes: [
      { id: 'polarized', label: 'Bimodal' },
      { id: 'bipartisan', label: 'Cross-Aisle' },
      { id: 'factions', label: 'Caucuses' },
    ],
  },
  {
    id: 'gemma-semantic-axes',
    title: 'Gemma Semantic Axes',
    subtitle: 'Spectral Topography of Gemma-2-2B SAE Features',
    status: 'LIVE',
    url: 'https://github.com/maxchelminski/gemma-sae-spectral-topology',
    landmark: 'iterator',
    position: [15.2, 0, -6.5],
    labelOffset: [0, 20.5, 0],
    cameraOffset: [-14.8, 12.6, 20.4],
    lookAtOffset: [0, 11.4, 0],
    accent: '#5eead4',
    tags: ['Mechanistic Interp', 'Gemma-2-2B', 'SAE Lens'],
    description:
      'Laplacian eigendecomposition across 16,384 Layer 20 Sparse Autoencoder features in Gemma-2-2B, isolating steerable formal-syntax vs. narrative-experience axes.',
    simModes: [
      { id: 'formal-narrative', label: 'Formal ↔ Narrative' },
      { id: 'objective-subjective', label: 'Objective ↔ Subjective' },
      { id: 'systematic-experiential', label: 'Systematic ↔ Experiential' },
    ],
  },
  {
    id: 'cuda-studio',
    title: 'CUDA Studio',
    subtitle: 'Fieldwork — Interactive GPU & Parallel Computing Course',
    status: 'LIVE',
    url: 'https://maxchelminski.github.io/cuda-studio/',
    repoUrl: 'https://github.com/maxchelminski/cuda-studio',
    landmark: 'cudaMonolith',
    position: [-15.2, 0, 15.8],
    labelOffset: [0, 11.4, 0],
    cameraOffset: [10.4, 7.0, 15.0],
    lookAtOffset: [0, 5.2, 0],
    accent: '#6be885',
    tags: ['CUDA', 'C++', 'Parallel Architecture', 'Interactive Course'],
    description:
      'A 49-session interactive browser course on C++ and GPU parallel computing — featuring guided prediction checks, hands-on kernel labs, browser-saved notebooks, and parametric spaced-repetition reviews.',
    simModes: [
      { id: 'warp-wave', label: 'SIMD Warp Wave' },
      { id: 'tiled-gemm', label: 'Tiled Matrix GEMM' },
      { id: 'coalesced', label: 'Memory Coalescing' },
    ],
  },
  {
    id: 'relay-spire',
    title: 'Relay Spire',
    markerTag: 'WIP',
    subtitle: 'Manifold of State — Cliodynamics & LLM Geometry',
    status: 'WIP',
    url: 'https://github.com/maxchelminski/manifold-of-state',
    ctaLabel: 'VIEW WIP REPO',
    landmark: 'relaySpire',
    position: [-23.5, 0, -18.5],
    labelOffset: [0, 15.2, 0],
    cameraOffset: [11.2, 8.4, 14.4],
    lookAtOffset: [0, 6.8, 0],
    accent: '#ef8354',
    tags: ['Work in Progress', 'Cliodynamics', 'Mechanistic Interp', 'Dynamical Systems'],
    description:
      'Bridging cliodynamics and mechanistic interpretability to uncover how language models quantify abstract socio-political formations — modeling states along a high-dimensional manifold where basins of attraction host stable regimes and saddle points mark historical transitions.',
    simModes: [],
  },
  {
    id: 'sunken-conduit',
    title: 'Sunken Conduit',
    markerTag: 'ARCHIVE',
    subtitle: 'Past projects, visualizers & experiments',
    status: 'ARCHIVE',
    url: 'https://github.com/maxchelminski?tab=repositories',
    ctaLabel: 'ALL GITHUB REPOS',
    landmark: 'sunkenConduit',
    position: [18.0, 0, 11.5],
    labelOffset: [0, 6.4, 0],
    cameraOffset: [-11.8, 6.6, 14.4],
    lookAtOffset: [0, 1.8, 0],
    accent: '#9db4c8',
    tags: ['Archive', 'GitHub'],
    description: 'A collection of earlier network analyses, interactive widgets, and smaller works.',
    simModes: [],
    archiveLinks: [
      {
        title: 'League Spectral Topology',
        detail: 'Spectral graph theory & Fiedler vectors across 185k+ ranked matches',
        url: 'https://github.com/maxchelminski/league-spectral-topology',
      },
      {
        title: 'Moral Vector Analyzer',
        detail: 'Interactive React widget mapping action weight vs. purity of intent',
        url: 'https://github.com/maxchelminski/moral-vector-analyzer',
      },
    ],
  },
];
