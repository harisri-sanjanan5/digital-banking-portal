/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Live mode: forward API calls to the services running locally.
      '/payments-api': { target: 'http://localhost:8080', rewrite: (p) => p.replace(/^\/payments-api/, '') },
      '/ledger-api': { target: 'http://localhost:8081', rewrite: (p) => p.replace(/^\/ledger-api/, '') },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.ts'],
    css: false,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/main.tsx', 'src/setupTests.ts'],
    },
  },
});
