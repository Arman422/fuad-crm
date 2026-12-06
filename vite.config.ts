import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { VitePWA } from 'vite-plugin-pwa'
import { faCatalog } from './src/lib/locale/catalogs.ts'

// https://vite.dev/config/
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/icon.svg'],
      manifest: {
        name: faCatalog.pwa.name,
        short_name: faCatalog.pwa.shortName,
        description: faCatalog.pwa.description,
        lang: 'fa',
        dir: 'rtl',
        theme_color: '#1a3a2a',
        background_color: '#f7f4ef',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          {
            src: 'icons/icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      // Keep SW generation light; no live backend required to build.
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/prototypes/],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
})
