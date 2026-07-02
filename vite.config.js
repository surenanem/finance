import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base so the build works from any GitHub Pages project subpath
// (e.g. https://<user>.github.io/<repo>/).
// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
})
