import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

const raiz = fileURLToPath(new URL("../..", import.meta.url));

export default defineConfig({
  // El juego no usa el PostCSS (Tailwind) del sitio.
  css: { postcss: {} },
  base: "./",
  build: { chunkSizeWarningLimit: 900 },
  // La evaluación del ritmo es la de Lectura Rítmica: una sola fuente para las dos.
  resolve: { alias: { "@ritmo": `${raiz}/components/rhythm-reading/_lib` } },
  server: { host: "127.0.0.1", port: 5199, fs: { allow: [raiz] } },
});
