import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('pdf-lib') || id.includes('fontkit')) return 'pdf-engine';
          if (id.includes('/docx/')) return 'docx-engine';
          if (id.includes('node_modules')) return 'vendor';
        },
      },
    },
  },
});
