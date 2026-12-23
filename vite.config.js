import { readdirSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Two pages: index.html is the front door (plain WebGL, no framework) and portfolio/index.html
// is the React site. In dev, send the portfolio's addresses to its page like vercel.json does.
const PAGES = /^\/(portfolio|projects|research|events|certifications|contact)\/?(\?.*)?$/;
const portfolioRoutes = {
  name: 'portfolio-routes',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (PAGES.test(req.url)) req.url = '/portfolio/index.html';
      else if (/^\/resume\/?$/.test(req.url)) req.url = '/resume.pdf';
      next();
    });
  },
};

export default defineConfig({
  appType: 'mpa',
  // Pictures that exist right now, so the page never asks for one that hasn't been added.
  define: { __PICTURES__: JSON.stringify(readdirSync('public/images')) },
  plugins: [portfolioRoutes, react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: { home: 'index.html', portfolio: 'portfolio/index.html' },
      output: {
        // Keep the big libraries in their own cached files.
        manualChunks: { motion: ['framer-motion'] },
      },
    },
    chunkSizeWarningLimit: 700,
  },
});
