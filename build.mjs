/**
 * build.mjs
 *
 * Custom build script for mfe-directorio using @softarc/native-federation
 * with the esbuild adapter.
 *
 * This replaces `vite build` for production output.
 * It produces dist/remoteEntry.json compatible with @angular-architects/native-federation.
 *
 * Usage: node build.mjs
 */

import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const {
  setBuildAdapter,
  buildForFederation,
  loadFederationConfig,
  getExternals,
  setLogLevel,
} = require('@softarc/native-federation/build');

const { createEsBuildAdapter } = require('@softarc/native-federation-esbuild');

// Configure log level
setLogLevel('info');

/**
 * esbuild plugin: converts CSS file imports into JS that injects a <style> tag.
 *
 * When native-federation bundles the exposed component (DirectorioApp.tsx),
 * esbuild ignores bare CSS side-effect imports. This plugin intercepts those
 * imports, reads the CSS content, and replaces the import with JS that
 * programmatically injects the styles into the document head (idempotent).
 */
const cssInjectionPlugin = {
  name: 'css-injection',
  setup(build) {
    build.onLoad({ filter: /\.css$/ }, async (args) => {
      const css = fs.readFileSync(args.path, 'utf8');
      // Escape backticks and backslashes for safe template literal embedding
      const escaped = css.replace(/\\/g, '\\\\').replace(/`/g, '\\`');
      const js = `
const __styleId = 'mfe-directorio-styles';
if (!document.getElementById(__styleId)) {
  const __style = document.createElement('style');
  __style.id = __styleId;
  __style.textContent = \`${escaped}\`;
  document.head.appendChild(__style);
}
`;
      return { contents: js, loader: 'js' };
    });
  },
};

// Set the esbuild adapter with JSX/TSX support and the CSS injection plugin
setBuildAdapter(
  createEsBuildAdapter({
    plugins: [cssInjectionPlugin],
    loader: {
      '.tsx': 'tsx',
      '.ts': 'ts',
      '.jsx': 'jsx',
      '.js': 'js',
    },
  })
);

// All paths passed to fedOptions that are used with path.join(workspaceRoot, ...)
// must be relative to workspaceRoot. The native-federation internals always do:
//   path.join(workspaceRoot, <path>)
// so passing absolute paths causes path doubling.
const outputPath = 'dist';
const absoluteOutputPath = path.join(__dirname, outputPath);

// Ensure output directory exists
if (!fs.existsSync(absoluteOutputPath)) {
  fs.mkdirSync(absoluteOutputPath, { recursive: true });
}

const fedOptions = {
  workspaceRoot: __dirname,
  outputPath,
  federationConfig: 'federation.config.cjs',
  tsConfig: 'tsconfig.json',
  verbose: false,
  watch: false,
  dev: false,
};

console.log('[mfe-directorio] Loading federation config...');
const config = await loadFederationConfig(fedOptions);

console.log('[mfe-directorio] Resolving externals...');
const externals = getExternals(config);

console.log('[mfe-directorio] Building federation artefacts...');
await buildForFederation(config, fedOptions, externals);

console.log('[mfe-directorio] Build complete. Output: dist/remoteEntry.json');
