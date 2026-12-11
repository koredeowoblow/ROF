import React from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import { initPwaAutoUpdate } from '@/lib/pwa'
import { initTheme } from '@/lib/theme'
import '@/styles/base.css'

// Apply saved theme immediately (defaults to dark studio look) and enable update detection
initTheme()
initPwaAutoUpdate()

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15 * 1000,      // Re-validate product, stock, and hero content quickly
      gcTime: 15 * 60 * 1000,    // 15 minutes garbage collection threshold
      refetchOnWindowFocus: true,
      refetchOnMount: 'always',
      refetchOnReconnect: 'always',
      retry: 1,
    },
  },
})

// Create router instance with eager preloading and cache optimizations
const router = createRouter({
  routeTree,
  context: {
    queryClient,
  },
  defaultPreload: 'intent',
  defaultPreloadDelay: 40,
  defaultPreloadStaleTime: 30 * 1000, // Preloaded routes remain fresh for 30s
  scrollRestoration: true,
})

// Register router for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

function startApp() {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </React.StrictMode>
  )
}

startApp()
