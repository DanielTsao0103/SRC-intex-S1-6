import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative assets keep this demo independent of a hosting root.
// There are no split chunks, so omit the preload network polyfill.
export default defineConfig({ plugins: [react()], base: './', build: { modulePreload: false } });
