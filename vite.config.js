import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  base: process.env.BASE_PATH || "/",
  build: {
    chunkSizeWarningLimit: 1400,
    rollupOptions: {
      input: { main: resolve(import.meta.dirname, "index.html"), pitch: resolve(import.meta.dirname, "pitch.html") },
    },
  },
});
