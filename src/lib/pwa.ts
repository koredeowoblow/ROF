import { registerSW } from 'virtual:pwa-register'

const RELOAD_GUARD_KEY = 'rof:deploy_reload_ts'
const RELOAD_COOLDOWN_MS = 15_000
let isRefreshing = false

async function clearRuntimeCaches(): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return
  try {
    const names = await window.caches.keys()
    await Promise.all(names.map((name) => window.caches.delete(name)))
  } catch {
    // Ignore cache API errors
  }
}

async function performCleanReload(): Promise<void> {
  if (typeof window === 'undefined' || isRefreshing) return

  try {
    const lastTs = Number(window.sessionStorage.getItem(RELOAD_GUARD_KEY) || '0')
    if (Date.now() - lastTs < RELOAD_COOLDOWN_MS) {
      return
    }
    window.sessionStorage.setItem(RELOAD_GUARD_KEY, String(Date.now()))
  } catch {
    // Ignore storage errors
  }

  isRefreshing = true
  await clearRuntimeCaches()
  window.location.reload()
}

async function checkDeployedVersion(
  currentBuildId: string,
  registration?: ServiceWorkerRegistration,
): Promise<void> {
  if (typeof window === 'undefined' || !currentBuildId || currentBuildId === 'dev') return
  try {
    const res = await fetch(`/version.json?t=${Date.now()}`, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return
    const data = (await res.json().catch(() => null)) as { buildId?: string } | null
    if (data?.buildId && String(data.buildId) !== currentBuildId) {
      await registration?.update().catch(() => {})
      await performCleanReload()
    }
  } catch {
    // Offline or version file absent in local dev
  }
}

/**
 * Initializes automatic PWA, chunk-mismatch recovery, and live build-version reload checks.
 * Ensures every new deploy loads fresh chunks and data without manual hard refreshes.
 */
export function initPwaAutoUpdate(): void {
  if (typeof window === 'undefined') {
    return
  }

  const currentBuildId = typeof __APP_BUILD_ID__ !== 'undefined' ? __APP_BUILD_ID__ : 'dev'

  // Recover automatically if a lazy-loaded chunk from a previous deploy 404s or returns wrong MIME
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault()
    void performCleanReload()
  })

  if (!('serviceWorker' in navigator)) {
    const fallbackInterval = window.setInterval(() => {
      void checkDeployedVersion(currentBuildId)
    }, 60 * 1000)
    const onCheck = () => {
      if (document.visibilityState === 'visible') {
        void checkDeployedVersion(currentBuildId)
      }
    }
    window.addEventListener('focus', onCheck)
    document.addEventListener('visibilitychange', onCheck)
    window.addEventListener('pagehide', () => {
      window.clearInterval(fallbackInterval)
      window.removeEventListener('focus', onCheck)
      document.removeEventListener('visibilitychange', onCheck)
    })
    return
  }

  // When a newly activated service worker takes control of the page,
  // reload the window once so the user immediately runs the fresh bundle.
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    void performCleanReload()
  })

  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      // Instantly trigger skipWaiting on the new worker
      void clearRuntimeCaches().then(() => updateSW(true))
    },
    onRegisteredSW(_swUrl, registration) {
      const runUpdateChecks = () => {
        void registration?.update().catch(() => {})
        void checkDeployedVersion(currentBuildId, registration)
      }

      // Check shortly after boot in case browser opened from a cached tab
      runUpdateChecks()

      // 1. Periodically check for new deploys (every 60 seconds)
      const intervalId = window.setInterval(runUpdateChecks, 60 * 1000)

      // 2. Proactively check whenever visitor focuses or switches back to tab
      const onFocusOrVisibility = () => {
        if (document.visibilityState === 'visible') {
          runUpdateChecks()
        }
      }
      window.addEventListener('focus', onFocusOrVisibility)
      document.addEventListener('visibilitychange', onFocusOrVisibility)

      // 3. Check when regaining internet connection
      window.addEventListener('online', runUpdateChecks)

      // Cleanup if window unloads
      window.addEventListener('pagehide', () => {
        window.clearInterval(intervalId)
        window.removeEventListener('focus', onFocusOrVisibility)
        document.removeEventListener('visibilitychange', onFocusOrVisibility)
        window.removeEventListener('online', runUpdateChecks)
      })
    },
    onRegisterError(error) {
      console.warn('[ROF PWA] Registration warning:', error)
    },
  })
}

