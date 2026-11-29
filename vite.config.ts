import { defineConfig } from 'vitest/config';
import { resolve } from 'path';
import { existsSync, readdirSync, readFileSync, writeFileSync, statSync } from 'fs';
import { createBuildRevision } from './scripts/build-revision.js';

function injectSwAssetsPlugin() {
  return {
    name: 'inject-sw-assets',
    closeBundle() {
      const distDir = resolve(import.meta.dirname, 'dist');
      const assetsDir = resolve(distDir, 'assets');
      const swPath = resolve(distDir, 'sw.js');
      if (!existsSync(assetsDir) || !existsSync(swPath)) throw new Error('Missing offline build output');

      // Include lazy chunks too: export and other tools must work on the first offline visit.
      const assetFiles = readdirSync(assetsDir)
        .filter((f) => f.endsWith('.js') || f.endsWith('.css')).sort();
      const assetUrls = assetFiles
        .map((f) => `  '/assets/${f}',`)
        .join('\n');

      const swSource = readFileSync(swPath, 'utf8');
      if (!swSource.includes('/* __VITE_BUILD_ASSETS__ */')) throw new Error('Missing offline asset injection marker');
      const publicDir = resolve(import.meta.dirname, 'public');
      const publicFiles = (readdirSync(publicDir, { recursive: true }) as string[])
        .filter((file) => statSync(resolve(publicDir, file)).isFile())
        .map((file) => ({ path: file, content: readFileSync(resolve(publicDir, file)) }));
      const builtFiles = [...assetFiles.map((f) => resolve(assetsDir, f)), resolve(distDir, 'index.html'), resolve(distDir, 'supervisor.html')]
        .map((file) => readFileSync(file));
      const version = createBuildRevision(swSource, publicFiles, builtFiles);
      writeFileSync(swPath, swSource
        .replace('  /* __VITE_BUILD_ASSETS__ */', assetUrls)
        .replace('__BUILD_REVISION__', version), 'utf8');
    },
  };
}

export default defineConfig({
  plugins: [injectSwAssetsPlugin()],
  // Match the same-origin production host. Vite's default Vary: Origin makes
  // precached module requests miss their cache during offline browser tests.
  preview: { cors: false },
  build: {
    rolldownOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        supervisor: resolve(import.meta.dirname, 'supervisor.html'),
      },
    },
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
