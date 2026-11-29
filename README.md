# Projects Plain — Three.js Portfolio Prototype

A modular, GitHub Pages–ready Three.js homepage inspired by *Rain World*'s "technological domination over a natural plain" aesthetic.

## Run Locally

```bash
npm install
npm run dev
```

*(On Windows PowerShell if script execution policy blocks `npm.ps1`, use `npm.cmd run dev`.)*

## Architecture & Adding Projects

Everything on the plain is data-driven from [`src/data/projects.js`](src/data/projects.js):

1. Add or edit an entry in `PROJECTS` (`title`, `url`, `position`, `cameraOffset`, `landmark`, `simModes`).
2. Create or assign a landmark module in `src/landmarks/` exporting `{ root, hitMesh, update(time, dt, state), setMode(id) }`, and register it in [`src/landmarks/index.js`](src/landmarks/index.js).

## Performance Features

- **Low draw-call count** via `InstancedMesh` (windswept grass field, Capitol columns, senator figures, network nodes, semantic tokens, ruin slabs).
- **Procedural canvas textures & custom GLSL sky/grass shaders** (zero heavy external textures or 3D models to download).
- **Quality toggle (`HIGH` / `ECO`)** in the top-right HUD plus an accessible **2D Index** fallback modal.
- **Auto-pause** when the browser tab is hidden.

## Deploying to GitHub Pages (`maxchelminski.github.io`)

1. Push this project to a GitHub repository named `maxchelminski.github.io`.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. The included [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) automatically builds and deploys `dist/` on every push to `main`.
4. Your existing project repositories (like `eigenpolitics`) continue serving untouched at `https://maxchelminski.github.io/eigenpolitics/`.
