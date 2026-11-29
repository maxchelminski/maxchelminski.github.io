import { defineConfig } from 'vite';

// Relative base ensures the compiled bundle works seamlessly at both
// https://maxchelminski.github.io/ (User Site) and any /<repo>/ subpath.
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
        },
      },
    },
  },
});
