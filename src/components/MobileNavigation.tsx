import React, { useEffect } from 'react'
import { Link } from '@tanstack/react-router'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { X, Heart, User, Shield } from 'lucide-react'
import { Logo, DiamondMark } from './Logo'
import { ThemeToggle } from './ThemeToggle'
import { cn } from '@/lib/utils'

export interface NavDestination {
  label: string
  href: string
}

export interface MobileNavigationProps {
  open: boolean
  onClose: () => void
  navLinks: NavDestination[]
  currentPath: string
  customerName?: string | null
}

/**
 * Accessible Mobile Navigation Drawer
 * Slides in cleanly from the right on mobile (<768px) with clear shopping & brand destinations.
 */
export const MobileNavigation: React.FC<MobileNavigationProps> = ({
  open,
  onClose,
  navLinks,
  currentPath,
  customerName,
}) => {
  const prefersReduced = useReducedMotion()

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0.01 : 0.2 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 z-50 bg-black/60 md:hidden"
          />

          <motion.div
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            data-tone="ink"
            initial={prefersReduced ? { opacity: 0 } : { x: '100%' }}
            animate={prefersReduced ? { opacity: 1 } : { x: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: prefersReduced ? 0.01 : 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-y-0 right-0 z-50 w-full max-w-sm bg-[var(--sidebar-bg)] text-[var(--text-primary)] border-l border-[var(--border-soft)] flex flex-col md:hidden overflow-y-auto"
          >
            {/* Top Bar */}
            <div className="h-16 px-5 flex items-center justify-between border-b border-[var(--border-soft)] shrink-0">
              <Link
                to="/"
                onClick={onClose}
                aria-label="Roof of Fame (ROF RAGE) Home"
                className="flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-[var(--acc-adaptive)]"
              >
                <Logo size="sm" />
                <span className="font-display text-base font-semibold tracking-wide text-[var(--text-primary)]">
                  Roof of Fame (ROF RAGE)
                </span>
              </Link>

              <div className="flex items-center gap-2">
                <ThemeToggle compact />
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close navigation menu"
                  className="h-10 w-10 flex items-center justify-center rounded-full border border-[var(--border-soft)] text-[var(--text-primary)] hover:border-[var(--acc-adaptive)] hover:text-[var(--acc-adaptive)] transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Primary Destinations */}
            <nav aria-label="Mobile navigation links" className="px-5 py-6 flex flex-col divide-y divide-[var(--border-soft)]">
              {navLinks.map((link) => {
                const isActive = currentPath === link.href
                return (
                  <Link
                    key={link.href}
                    to={link.href}
                    onClick={onClose}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'min-h-[52px] flex items-center justify-between py-3 font-display text-2xl transition-colors',
                      isActive
                        ? 'text-[var(--acc-adaptive)] font-semibold'
                        : 'text-[var(--text-primary)] hover:text-[var(--acc-adaptive)]'
                    )}
                  >
                    <span>{link.label}</span>
                    <DiamondMark size={8} accent={isActive} filled={isActive} className={isActive ? '' : 'opacity-40'} />
                  </Link>
                )
              })}
            </nav>

            {/* Account & Saved Actions */}
            <div className="px-5 py-4 border-t border-[var(--border-soft)] space-y-2.5">
              <span className="label-caps text-[var(--text-muted)] block mb-2">Collector Access</span>
              <Link
                to="/wishlist"
                onClick={onClose}
                className="min-h-[44px] px-3.5 flex items-center gap-3 border border-[var(--border-soft)] bg-[var(--card-subtle)] rounded-xl text-sm font-sans text-[var(--text-primary)] hover:border-[var(--acc-adaptive)] transition-colors"
              >
                <Heart className="h-4 w-4 text-[var(--acc-adaptive)]" />
                <span>Saved Wishlist</span>
              </Link>
              <Link
                to="/account"
                onClick={onClose}
                className="min-h-[44px] px-3.5 flex items-center gap-3 border border-[var(--border-soft)] bg-[var(--card-subtle)] rounded-xl text-sm font-sans text-[var(--text-primary)] hover:border-[var(--acc-adaptive)] transition-colors"
              >
                <User className="h-4 w-4 text-[var(--acc-adaptive)]" />
                <span>{customerName ? `Account (${customerName})` : 'Sign In / Create Account'}</span>
              </Link>
              <Link
                to="/admin/login"
                onClick={onClose}
                className="min-h-[44px] px-3.5 flex items-center gap-3 border border-[var(--border-soft)] bg-[var(--card-subtle)] rounded-xl text-sm font-sans text-[var(--text-primary)] hover:border-[var(--acc-adaptive)] transition-colors"
              >
                <Shield className="h-4 w-4 text-[var(--acc-adaptive)]" />
                <span>Admin Studio Login</span>
              </Link>
            </div>

            {/* Footer Note */}
            <div className="mt-auto px-5 py-6 border-t border-[var(--border-soft)] bg-[var(--card-surface)]">
              <p className="font-display italic text-lg text-[var(--acc-adaptive)]">
                Destined for riches.
              </p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
                Collection 01 • Lagos, Nigeria
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
