import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  // El juego no usa el PostCSS (Tailwind) del sitio.
  css: { postcss: {} },
  base: "./",
  build: { chunkSizeWarningLimit: 900 },
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: {
    host: "127.0.0.1", port: 5197,
    // Mismo proxy que El Cometa: el CORS del bucket no incluye los puertos de desarrollo.
    proxy: { "/r2": { target: "https://samples.stormstudios.com.mx", changeOrigin: true, rewrite: (p) => p.replace(/^\/r2/, "") } },
  },
});
