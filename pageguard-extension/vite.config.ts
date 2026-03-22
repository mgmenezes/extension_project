import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { copyFileSync, mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';

function extensionManifestPlugin() {
  return {
    name: 'extension-manifest',
    closeBundle() {
      const dist = resolve(__dirname, 'dist');
      if (!existsSync(dist)) return;
      const manifestSrc = resolve(__dirname, 'manifest.base.json');
      const manifest = JSON.parse(readFileSync(manifestSrc, 'utf-8')) as Record<string, unknown>;
      manifest.action = {
        ...(manifest.action as object),
        default_popup: 'popup.html',
      };
      manifest.background = {
        service_worker: 'service-worker.js',
        type: 'module',
      };
      writeFileSync(resolve(dist, 'manifest.json'), JSON.stringify(manifest, null, 2));
      const iconsDir = resolve(__dirname, 'public', 'icons');
      const outIcons = resolve(dist, 'icons');
      if (existsSync(iconsDir)) {
        mkdirSync(outIcons, { recursive: true });
        for (const f of ['icon-16.png', 'icon-48.png', 'icon-128.png']) {
          const p = resolve(iconsDir, f);
          if (existsSync(p)) copyFileSync(p, resolve(outIcons, f));
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), extensionManifestPlugin()],
  build: {
    outDir: 'dist',
    emptyDir: true,
    rollupOptions: {
      input: {
        popup: resolve(__dirname, 'popup.html'),
        'service-worker': resolve(__dirname, 'src/background/service-worker.ts'),
      },
      output: {
        entryFileNames: (chunk) => {
          if (chunk.name === 'service-worker') return 'service-worker.js';
          return 'assets/[name]-[hash].js';
        },
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
        format: 'es',
      },
    },
    target: 'esnext',
    minify: false,
  },
});
