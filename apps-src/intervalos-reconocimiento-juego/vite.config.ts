import { defineConfig } from 'vite';

// En desarrollo los samples pasan por este proxy: el dominio solo permite CORS al sitio.
const samples = {
  '/api/audio': {
    target: 'https://samples.stormstudios.com.mx',
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/api\/audio/, ''),
  },
};

export default defineConfig({
  // Configuración propia y vacía: sin esto Vite hereda la de Tailwind del sitio.
  css: { postcss: {} },
  base: '/apps/intervalos-reconocimiento-juego/',
  server: { proxy: samples },
  preview: { proxy: samples },
});
