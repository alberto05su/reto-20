import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// `npm run build:claude` genera la versión para una página de Claude (sin instalación ni modo sin conexión)
export default defineConfig(({ mode }) => ({
  base: './', // funciona en cualquier alojamiento, también en subcarpetas
  plugins: [react(), tailwindcss(), mode !== 'claude' && VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['icono-180.png', 'favicon.svg'],
    manifest: {
      name: 'Reto 20', short_name: 'Reto 20', description: 'Tu reto para perder grasa sin perder músculo', lang: 'es',
      start_url: './', scope: './', display: 'standalone', orientation: 'portrait',
      background_color: '#f6f5f3', theme_color: '#f6f5f3',
      icons: [
        { src: 'icono-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icono-512.png', sizes: '512x512', type: 'image/png' },
        { src: 'icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    workbox: {
      globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      globIgnores: ['ocr/**'],
      runtimeCaching: [{ urlPattern: /\/ocr\//, handler: 'CacheFirst', options: { cacheName: 'ocr' } }],
    },
  })],
}))
