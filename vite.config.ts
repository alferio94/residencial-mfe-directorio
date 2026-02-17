import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Vite config for mfe-directorio.
 *
 * Dev mode: `npm run dev` — mounts DirectorioApp directly into #root via src/main.tsx.
 *
 * Production build: `npm run build` → runs build.mjs (native federation with esbuild adapter).
 * This produces dist/remoteEntry.json compatible with @angular-architects/native-federation.
 */
export default defineConfig({
  plugins: [react()],
  server: {
    port: 4204,
    cors: true,
  },
  preview: {
    port: 4204,
    cors: true,
  },
});
