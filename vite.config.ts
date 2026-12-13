import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: ['dev-vite.theroks.com'],
    proxy: {
      '/api/noaa-kp': {
        target: 'https://services.swpc.noaa.gov',
        changeOrigin: true,
        rewrite: () => '/products/noaa-planetary-k-index.json',
      },
    },
  },
})
