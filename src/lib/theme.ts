import { useEffect, useState, useCallback } from 'react'

export type ThemeMode = 'dark' | 'light'

const THEME_STORAGE_KEY = 'rof_theme_mode'

export function getStoredTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark'
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (raw === 'light' || raw === 'dark') return raw
  } catch {
    // Ignore storage read errors
  }
  return 'dark'
}

export function applyTheme(mode: ThemeMode): void {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.dataset.theme = mode
  root.dataset.tone = mode === 'dark' ? 'ink' : 'bone'
  root.style.colorScheme = mode

  const metaThemeColor = document.querySelector('meta[name="theme-color"]')
  if (metaThemeColor) {
    metaThemeColor.setAttribute('content', mode === 'dark' ? '#0B0C0F' : '#F4F4F0')
  }
}

export function setThemeMode(mode: ThemeMode): void {
  applyTheme(mode)
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode)
    } catch {
      // Ignore storage write errors
    }
    window.dispatchEvent(new Event('rof:theme-change'))
  }
}

export function initTheme(): ThemeMode {
  const mode = getStoredTheme()
  applyTheme(mode)
  return mode
}

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeMode>(() => getStoredTheme())

  useEffect(() => {
    const sync = () => setThemeState(getStoredTheme())
    sync()
    window.addEventListener('rof:theme-change', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('rof:theme-change', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeMode(mode)
    setThemeState(mode)
  }, [])

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = getStoredTheme() === 'dark' ? 'light' : 'dark'
    setThemeMode(next)
    setThemeState(next)
  }, [])

  return {
    theme,
    isDark: theme === 'dark',
    setTheme,
    toggleTheme,
  }
}
