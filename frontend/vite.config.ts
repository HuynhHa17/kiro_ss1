/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// E2E runs point these at a separate backend/DB so dev data is untouched.
const apiUrl = process.env.API_URL ?? 'http://127.0.0.1:8000'
const port = Number(process.env.WEB_PORT ?? 5173)

export default defineConfig({
  plugins: [react()],
  server: {
    port,
    strictPort: true,
    // Keep the browser's Host header (changeOrigin: false): the API compares it with
    // Origin to block cross-site writes, so it must see the address the browser used.
    proxy: {
      '/api': { target: apiUrl, changeOrigin: false },
      '/images': { target: apiUrl, changeOrigin: false },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
