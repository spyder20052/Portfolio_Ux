import { defineConfig } from 'vite';

// Landing page unique. Un seul point d'entree, un seul document.
export default defineConfig({
  server: { port: 5190, open: false },
  build: { target: 'es2022', cssMinify: 'lightningcss' },
});
