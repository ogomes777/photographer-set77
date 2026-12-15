import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Single-page app; the API lives in server/ and is proxied in dev.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173, strictPort: true, proxy: { '/api': 'http://127.0.0.1:8787', '/dev': 'http://127.0.0.1:8787' } },
  preview: { port: 4173, strictPort: true, proxy: { '/api': 'http://127.0.0.1:8787', '/dev': 'http://127.0.0.1:8787' } },
  build: {
    target: 'es2022',
    // no public source maps on hosted builds (Vercel sets VERCEL=1); local builds keep them for debugging
    sourcemap: !process.env.VERCEL,
    rollupOptions: { output: { manualChunks: (id) => (id.includes('node_modules/three') ? 'three' : undefined) } },
  },
});
