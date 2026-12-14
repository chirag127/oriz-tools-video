import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { TOOLS } from './src/registry.ts';

const root = import.meta.dirname;

// Hub page plus one static HTML shell per tool (made by scripts/gen-html.ts).
const input: Record<string, string> = { hub: resolve(root, 'index.html') };
for (const tool of TOOLS) input[tool.slug] = resolve(root, tool.slug, 'index.html');

export default defineConfig({
  base: '/tools/video/',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '~': resolve(root, 'src') } },
  optimizeDeps: { exclude: ['@ffmpeg/ffmpeg', '@ffmpeg/util'] },
  worker: { format: 'es' },
  build: { outDir: 'dist', emptyOutDir: true, rollupOptions: { input } },
  server: { port: 4325 },
});
