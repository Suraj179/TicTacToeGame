/**
 * vite.config.js
 * ---------------------------------------------------------------------
 * Vite build/dev configuration for the React frontend.
 * The dev server runs on port 3000; a proxy isn't required because the
 * frontend talks to the backend via the absolute VITE_API_URL, but a
 * proxy block is included (commented) in case you prefer same-origin.
 */
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true, // auto-open the browser on `npm run dev`
    // proxy: {
    //   '/api': 'http://localhost:5000',
    // },
  },
});
