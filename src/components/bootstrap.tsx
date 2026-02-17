import React from 'react';
import { createRoot } from 'react-dom/client';
import DirectorioApp from './DirectorioApp';

export function mount(element: HTMLElement): () => void {
  const root = createRoot(element);
  root.render(
    <React.StrictMode>
      <DirectorioApp />
    </React.StrictMode>,
  );
  return () => root.unmount();
}

export default mount;
