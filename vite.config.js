import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'mask-icon.svg'],
      manifest: {
        name: 'NextLevelTI',
        short_name: 'NextLevelTI',
        description: 'Sistema de Aprendizaje Gamificado con quizzes, logros y ranking',
        theme_color: '#00E5FF',
        background_color: '#0A0F1F',
        display: 'standalone',
        icons: [
          {
            src: 'android-chrome-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'android-chrome-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/backendjes\.onrender\.com\/api\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-cache',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 5 // 5 minutos
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          }
        ]
      }
    })
  ],
  
  // 🔥 ESTO ES LO IMPORTANTE - Configuración para preview
  preview: {
    port: 4173,
    strictPort: false,
    // Esta es la clave para que funcione React Router en preview
    proxy: {
      '/api': {
        target: 'https://backendjes.onrender.com',
        changeOrigin: true,
        secure: true
      }
    }
  },
  
  // También para desarrollo
  server: {
    port: 5173,
    strictPort: false,
    proxy: {
      '/api': {
        target: 'https://backendjes.onrender.com',
        changeOrigin: true,
        secure: true
      }
    }
  },
  
  // Asegura que las variables de entorno con prefijo VITE_ estén disponibles
  envPrefix: 'VITE_'
})