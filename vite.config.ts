import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    // every SVG is a couple of KB — inline them all so the bundle is
    // self-contained (needed for the single-file build and nice for Capacitor)
    assetsInlineLimit: 512 * 1024,
  },
});
