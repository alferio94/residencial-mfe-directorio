import React from 'react';
import { createRoot } from 'react-dom/client';
import DirectorioApp from './components/DirectorioApp';

/**
 * Dev harness entry point.
 *
 * When running `npm run dev`, Vite serves this file via index.html
 * and mounts DirectorioApp directly into #root for standalone development.
 *
 * The production build (npm run build) uses build.mjs with @softarc/native-federation
 * and exposes ./src/components/DirectorioApp.tsx as './Component'.
 * The Angular shell loads it via loadRemoteModule({ remoteName: 'mfe-directorio', exposedModule: './Component' }).
 */
const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <React.StrictMode>
      <DirectorioApp />
    </React.StrictMode>
  );
}
