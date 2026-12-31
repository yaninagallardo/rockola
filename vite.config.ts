import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Cambiá '/rockola/' si el repositorio de GitHub tiene otro nombre.
export default defineConfig({
  base: '/rockola/',
  plugins: [react()],
})
