// Builds the browser-only demo of reactapp into docs/ for GitHub Pages.
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  root: fileURLToPath(new URL('./demo', import.meta.url)),
  publicDir: fileURLToPath(new URL('./reactapp/public', import.meta.url)),
  base: './',
  define: {
    'process.env.REACT_APP_DEMO': JSON.stringify('true'),
    'process.env.REACT_APP_API_ROOT': JSON.stringify('/demo-api'),
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  esbuild: { loader: 'jsx', include: /\.jsx?$/, exclude: /node_modules/, jsx: 'automatic' },
  build: { outDir: '../docs', emptyOutDir: true },
  server: { fs: { allow: ['..'] } },
});
