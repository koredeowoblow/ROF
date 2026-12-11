import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { TanStackRouterVite } from '@tanstack/router-plugin/vite'
import { VitePWA } from 'vite-plugin-pwa'
import fs from 'fs'
import path from 'path'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const buildId = String(Date.now())
  const env = loadEnv(mode, process.cwd(), '')
  const backendProxyTarget = (
    env.VITE_BACKEND_URL ||
    (env.VITE_API_URL ? env.VITE_API_URL.replace(/\/api\/v1\/?$/, '') : '') ||
    'http://localhost:4000'
  ).trim()

  return {
  define: {
    __APP_BUILD_ID__: JSON.stringify(buildId),
  },
  plugins: [
    {
      name: 'rof-deploy-version-manifest',
      apply: 'build',
      writeBundle(options) {
        const outDir = options.dir ? path.resolve(options.dir) : path.resolve(__dirname, 'dist')
        if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true })
        fs.writeFileSync(
          path.join(outDir, 'version.json'),
          JSON.stringify({ buildId, builtAt: new Date().toISOString() }, null, 2)
        )
      },
    },
    TanStackRouterVite({
      routesDirectory: './src/routes',
      generatedRouteTree: './src/routeTree.gen.ts',
    }),
    tailwindcss(),
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: null, // Managed via src/lib/pwa.ts with auto-reload controller listeners
      includeAssets: ['favicon.ico', 'robots.txt'],
      manifest: {
        name: 'ROF RAGE | Destined for riches',
        short_name: 'ROF RAGE',
        description: 'ROF RAGE clothing and fashion. Destined for riches.',
        theme_color: '#0e2f2f',
        background_color: '#0e2f2f',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          {
            src: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"%3E%3Crect width="192" height="192" fill="%230e2f2f"/%3E%3Cpolygon points="96,16 176,96 96,176 16,96" fill="%23f0b429"/%3E%3Cpolygon points="96,44 148,96 96,148 44,96" fill="%230e2f2f"/%3E%3C/svg%3E',
            sizes: '192x192',
            type: 'image/svg+xml',
          },
          {
            src: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"%3E%3Crect width="512" height="512" fill="%230e2f2f"/%3E%3Cpolygon points="256,40 472,256 256,472 40,256" fill="%23f0b429"/%3E%3Cpolygon points="256,120 392,256 256,392 120,256" fill="%230e2f2f"/%3E%3C/svg%3E',
            sizes: '512x512',
            type: 'image/svg+xml',
          },
        ],
      },
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        navigateFallback: null,
        globPatterns: ['**/*.{js,css,svg,woff2}'],
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // Navigation HTML shell: always fetch fresh index.html from network on new deploys
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'html-shell-network-first',
              networkTimeoutSeconds: 3,
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // Google Font Stylesheets
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'google-fonts-stylesheets',
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // Google WebFont binaries (.woff2)
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-webfonts',
              cacheableResponse: { statuses: [0, 200] },
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
              },
            },
          },
          {
            // Product Images and SVG Assets
            urlPattern: /\.(?:png|jpg|jpeg|svg|webp|ico)$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'static-image-assets',
              cacheableResponse: { statuses: [0, 200] },
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
              },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'es2022',
    cssCodeSplit: true,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules')) {
            if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('/scheduler/')) return 'vendor-react'
            if (id.includes('motion')) return 'vendor-motion'
            if (id.includes('@tanstack/react-query') || id.includes('@tanstack/react-router')) return 'vendor-tanstack'
            if (id.includes('@radix-ui')) return 'vendor-radix'
            if (id.includes('@tanstack/react-table') || id.includes('@tanstack/react-virtual')) return 'vendor-table'
            if (id.includes('lucide-react')) return 'vendor-lucide'
            if (id.includes('zod')) return 'vendor-zod'
          }
          if (id.includes('/src/routes/admin/')) return 'route-admin'
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
  server: {
    port: 5143,
    proxy: {
      '/api': {
        target: backendProxyTarget,
        changeOrigin: true,
      },
      '/images': {
        target: backendProxyTarget,
        changeOrigin: true,
      },
    },
  },
  }
})
