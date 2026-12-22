import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

const srcDir = fileURLToPath(new URL("./src", import.meta.url));

export default defineConfig({
  // El juego no usa el PostCSS (Tailwind) del sitio.
  css: { postcss: {} },
  base: "./",
  resolve: {
    alias: {
      "@": srcDir,
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    target: "es2022",
    chunkSizeWarningLimit: 900,
  },
  server: {
    host: "127.0.0.1",
    port: 5198,
    strictPort: true,
    proxy: { "/r2": { target: "https://samples.stormstudios.com.mx", changeOrigin: true, rewrite: (p) => p.replace(/^\/r2/, "") } },
  },
});
