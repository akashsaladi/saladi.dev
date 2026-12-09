import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        // Keep the big libraries in their own cached files.
        manualChunks: { motion: ['framer-motion'] },
      },
    },
    chunkSizeWarningLimit: 700,
  },
});
