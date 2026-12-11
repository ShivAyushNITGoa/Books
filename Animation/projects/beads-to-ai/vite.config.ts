import path from "path";
import { fileURLToPath } from "url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  server: { host: "0.0.0.0", port: 5173, strictPort: false, allowedHosts: true },
  preview: { host: "0.0.0.0", port: 4173, allowedHosts: true },
  build: {
    target: "es2020",
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 8000,
    rollupOptions: {
      // index.html is the lightweight player; lab.html is the full shot board.
      // Two separate builds on purpose: they share only the world/engine code, and
      // a shared chunk would drag the shot board (react) into the player's first load.
      input: process.env.LAB_BUILD
        ? { lab: path.resolve(__dirname, "lab.html") }
        : { main: path.resolve(__dirname, "index.html") },
      output: process.env.LAB_BUILD ? { dir: "dist-lab" } : undefined,
    },
  },
});
