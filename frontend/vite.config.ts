import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: ['work.oneshotgo.com', 'localhost', '127.0.0.1', '192.168.0.104'],
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        ws: true,
      },
      '/mug-images': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
