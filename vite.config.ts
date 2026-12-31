import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Cambiá '/rockola/' si el repositorio de GitHub tiene otro nombre.
export default defineConfig({
  base: '/rockola/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,json,svg,png,woff2}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        // Sin esto, el service worker respondería con el juego al abrir fragmento.html?v=...
        navigateFallbackDenylist: [/fragmento\.html/],
      },
      manifest: {
        name: 'Rockola',
        short_name: 'Rockola',
        description: 'Suena un pedacito. Respondé sobre el tema, la banda, su año o lo que pasaba en Argentina.',
        lang: 'es-AR',
        theme_color: '#1d1430',
        background_color: '#1d1430',
        display: 'standalone',
        icons: [{ src: 'icono.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
      },
    }),
  ],
})
