import React, { useState, useEffect } from 'react'
import { createRootRoute, Outlet, useRouterState, Link, ErrorComponentProps } from '@tanstack/react-router'
import { MotionConfig } from 'motion/react'
import { WifiOff, RefreshCw } from 'lucide-react'
import { SiteHeader } from '@/components/SiteHeader'
import { SiteFooter } from '@/components/SiteFooter'
import { ShoppingBag } from '@/components/ShoppingBag'
import { Button } from '@/components/Button'
import { DiamondMark } from '@/components/Logo'
import { BagMotionLayer } from '@/components/BagMotionLayer'
import { formatAccentText } from '@/components/Mast'
import { RouteProgressBar, ScrollProgressLine } from '@/components/PageLoader'

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorBoundaryComponent,
})

function NotFoundComponent() {
  return (
    <div
      data-tone="ink"
      className="min-h-[75svh] flex flex-col items-center justify-center p-6 text-center bg-[var(--rof-pine)] text-[var(--rof-ivory)]"
    >
      <div className="mb-4">
        <DiamondMark size={12} accent filled />
      </div>
      <h1 className="text-5xl sm:text-7xl font-display text-[var(--rof-ivory)]">
        {formatAccentText('Lost *direction?*')}
      </h1>
      <p className="mt-4 text-base text-[var(--rof-sage)] font-sans max-w-md">
        The page you requested does not exist in Collection 01. Return to the collection.
      </p>
      <div className="mt-8">
        <Link to="/shop">
          <Button variant="accent" size="lg" withArrow>
            Shop the Collection
          </Button>
        </Link>
      </div>
    </div>
  )
}

function ErrorBoundaryComponent({ error, reset }: ErrorComponentProps) {
  const errorMessage =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
      ? error
      : 'An unexpected fault occurred while rendering this view.'

  return (
    <div
      data-tone="ink"
      className="min-h-[75svh] flex flex-col items-center justify-center p-6 text-center bg-[var(--rof-pine)] text-[var(--rof-ivory)]"
    >
      <div className="mb-4">
        <DiamondMark size={12} accent filled />
      </div>
      <h1 className="text-4xl sm:text-6xl font-display text-[var(--rof-ivory)]">
        {formatAccentText('An interruption in *transmission.*')}
      </h1>
      <p className="mt-4 text-sm text-[var(--rof-sage)] font-sans max-w-md">
        {errorMessage}
      </p>
      <div className="mt-8 flex items-center gap-3">
        <Button variant="accent" size="md" onClick={() => reset()}>
          <RefreshCw className="h-4 w-4 mr-1.5" />
          Retry
        </Button>
        <Link to="/">
          <Button variant="secondary" size="md">
            Return Home
          </Button>
        </Link>
      </div>
    </div>
  )
}

function RootComponent() {
  const router = useRouterState()
  const isAdmin = router.location.pathname.startsWith('/admin')
  const [isOffline, setIsOffline] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [router.location.pathname])

  useEffect(() => {
    const handleOnline = () => setIsOffline(false)
    const handleOffline = () => setIsOffline(true)

    if (typeof window !== 'undefined') {
      setIsOffline(!navigator.onLine)
      window.addEventListener('online', handleOnline)
      window.addEventListener('offline', handleOffline)
    }

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  return (
    <MotionConfig reducedMotion="never">
      <div className="flex min-h-[100svh] flex-col bg-[var(--page-bg)] text-[var(--text-primary)] transition-colors duration-200">
      {!isAdmin && <ScrollProgressLine />}
      <RouteProgressBar activeKey={router.location.pathname} />

      {isOffline && (
        <div
          data-tone="bone"
          role="status"
          className="w-full bg-[var(--rof-ivory)] text-[var(--rof-pine)] py-2 px-4 text-center text-xs font-sans font-medium flex items-center justify-center gap-2 border-b border-[var(--hairline)]"
        >
          <WifiOff className="h-3.5 w-3.5 text-[var(--rof-pine)]" />
          <span>Operating offline. Cached shell and catalogue active.</span>
        </div>
      )}

      {!isAdmin && <BagMotionLayer />}
      {!isAdmin && <SiteHeader />}

      <main id="main-content" className="flex-1 w-full">
        <Outlet />
      </main>

      {!isAdmin && <ShoppingBag />}
      {!isAdmin && <SiteFooter />}
      </div>
    </MotionConfig>
  )
}
