import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// On GitHub Pages the site lives at /client-gift-microsite/, so production
// builds use that base path; local dev stays at /.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/client-gift-microsite/' : '/',
  plugins: [react()],
}))
