import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fieldPwa } from './field-pwa';

// A second entry build keeps public and field graphs independent, in one deployable dist.
// The main build copies public/ first; never clear its output during this field build.
export default defineConfig({
  plugins: [react(), fieldPwa()], base: './', publicDir: false,
  build: { emptyOutDir: false, modulePreload: false, assetsDir: 'field/assets',
    rollupOptions: { input: 'field/index.html' },
  },
});
