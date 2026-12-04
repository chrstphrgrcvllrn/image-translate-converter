import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/image-translate-converter/', // served from a GitHub Pages project path
  plugins: [react()],
});
