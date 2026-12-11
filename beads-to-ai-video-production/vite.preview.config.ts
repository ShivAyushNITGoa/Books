import path from "path";
import { fileURLToPath } from "url";
import { defineConfig } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Standalone build for the SIMPLE PREVIEW PLAYER (preview.html — visuals + VO only).
 * Deliberately separate from the production config: no singlefile inlining (the
 * voice-over stays a streamable asset instead of ~15 MB of base64), no React,
 * no Tailwind. Output: dist-preview/ (see PREVIEW.md).
 */
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  build: {
    outDir: "dist-preview",
    emptyOutDir: true,
    assetsInlineLimit: 4096,
    rollupOptions: {
      input: path.resolve(__dirname, "preview.html"),
    },
  },
  server: { host: "0.0.0.0", allowedHosts: true },
  preview: { host: "0.0.0.0", allowedHosts: true, port: 5174 },
});
