import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {viteSingleFile} from 'vite-plugin-singlefile';

export default defineConfig({
  plugins: [react(), viteSingleFile()],
  server: {host: '0.0.0.0', port: 5173, allowedHosts: true},
  preview: {host: '0.0.0.0', port: 4173},
  build: {outDir: 'dist', emptyOutDir: true},
});
