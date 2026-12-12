import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// Served from the root of https://soumyapandey.in (GitHub Pages custom domain).
export default defineConfig({
  base: '/',
  plugins: [react()],
})
