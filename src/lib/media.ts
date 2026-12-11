/**
 * Resolves relative `/images/...` product and showroom URLs against the configured backend origin
 * when deployed across separate frontend/backend domains. In local Vite dev (`vite.config.ts`
 * proxies `/images` -> backend) and unit tests, relative `/images/...` paths pass straight through.
 */
export function resolveMediaUrl(url?: string, backendOverride?: string): string {
  if (!url) return ''
  if (/^(https?:)?\/\//i.test(url) || url.startsWith('data:') || url.startsWith('blob:')) {
    return url
  }

  const rawBackend = (
    backendOverride !== undefined
      ? backendOverride
      : import.meta.env?.VITE_BACKEND_URL ||
        (import.meta.env?.VITE_API_URL
          ? String(import.meta.env.VITE_API_URL).replace(/\/api\/v1\/?$/, '')
          : '')
  )
    .toString()
    .trim()
    .replace(/\/+$/, '')

  if (!rawBackend || typeof window === 'undefined') {
    return url
  }

  // On localhost dev, Vite proxies `/images` directly to `VITE_BACKEND_URL`.
  const isLocalBackend = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(rawBackend)
  if (isLocalBackend) {
    return url
  }

  const normalized = url.startsWith('/') ? url : `/${url}`
  return `${rawBackend}${normalized}`
}
