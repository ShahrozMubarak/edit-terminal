import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  root: path.resolve(__dirname, 'app'),
  publicDir: path.resolve(__dirname, 'public'),
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 4173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:4174',
        changeOrigin: false,
      },
    },
  },
  build: {
    outDir: path.resolve(__dirname, 'dist-app'),
    emptyOutDir: true,
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (
            id.includes('world-atlas') ||
            id.includes('topojson-client') ||
            id.includes('d3-geo') ||
            id.includes('d3-array')
          ) {
            return 'vendor-geo';
          }
          if (
            id.includes('/three/') ||
            id.includes('@react-three/') ||
            id.includes('@remotion/three')
          ) {
            return 'vendor-three';
          }
          if (id.includes('remotion') || id.includes('@remotion/')) {
            return 'vendor-remotion';
          }
          if (
            id.includes('/react/') ||
            id.includes('/react-dom/') ||
            id.includes('scheduler')
          ) {
            return 'vendor-react';
          }
          return undefined;
        },
      },
    },
  },
});

