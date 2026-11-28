import { defineConfig } from 'vitest/config';
import { resolve } from 'path';
import { existsSync, readdirSync, readFileSync, writeFileSync, statSync } from 'fs';
import { createHash } from 'node:crypto';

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
      const revision = createHash('sha256').update(swSource);
      const publicDir = resolve(import.meta.dirname, 'public');
      for (const file of (readdirSync(publicDir, { recursive: true }) as string[]).sort()) {
        const path = resolve(publicDir, file);
        if (statSync(path).isFile()) revision.update(file).update(readFileSync(path));
      }
      for (const file of [...assetFiles.map((f) => resolve(assetsDir, f)), resolve(distDir, 'index.html'), resolve(distDir, 'supervisor.html')]) {
        revision.update(readFileSync(file));
      }
      const version = revision.digest('hex').slice(0, 16);
      writeFileSync(swPath, swSource
        .replace('  /* __VITE_BUILD_ASSETS__ */', assetUrls)
        .replace('__BUILD_REVISION__', version), 'utf8');
    },
  };
}

export default defineConfig({
  plugins: [injectSwAssetsPlugin()],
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
