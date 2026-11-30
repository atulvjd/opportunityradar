import { defineConfig } from 'vite';
export default defineConfig({
  // Keep the browser's Host header (the string shorthand would rewrite it) so the backend's
  // same-origin check sees the dev server's own origin.
  server: { proxy: { '/ui': { target: 'http://127.0.0.1:8000', changeOrigin: false } } },
  build: { target: 'es2022' },
});
