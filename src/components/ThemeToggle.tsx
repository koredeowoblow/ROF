import React from 'react'
import { Sun, Moon } from 'lucide-react'
import { useTheme } from '@/lib/theme'
import { cn } from '@/lib/utils'

interface ThemeToggleProps {
  compact?: boolean
  className?: string
}

/**
 * Adaptive Dark / Light Mode Toggle
 * Defaults to the signature Dark Look and transitions cleanly across Storefront and Admin Studio.
 */
export const ThemeToggle: React.FC<ThemeToggleProps> = ({ compact = false, className }) => {
  const { theme, toggleTheme, isDark } = useTheme()

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={!isDark}
      title={isDark ? 'Dark look active — click for light mode' : 'Light mode active — click for dark look'}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border-soft)] bg-[var(--card-subtle)] hover:bg-[var(--card-hover)] text-[var(--text-primary)] transition-all duration-150 cursor-pointer active:scale-95',
        compact ? 'h-10 w-10' : 'h-10 px-3.5 text-xs font-mono uppercase tracking-[0.08em]',
        className
      )}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-[var(--acc-adaptive)] shrink-0" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 text-[var(--acc-adaptive)] shrink-0" aria-hidden="true" />
      )}
      {!compact && <span>{theme === 'dark' ? 'Dark' : 'Light'}</span>}
    </button>
  )
}
