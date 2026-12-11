import React, { useState, useEffect } from 'react'
import { Link, useRouterState } from '@tanstack/react-router'
import { motion, useReducedMotion } from 'motion/react'
import { Menu, ShoppingBag, User, Heart } from 'lucide-react'
import { Logo, DiamondMark } from './Logo'
import { MobileNavigation } from './MobileNavigation'
import { ThemeToggle } from './ThemeToggle'
import { useBagStore } from '@/features/bag/bagStore'
import { getCustomerSession } from '@/api/client'
import { cn } from '@/lib/utils'

const NAV_LINKS = [
  { label: 'Shop', href: '/shop' },
  { label: 'Capsules', href: '/categories' },
  { label: 'Story', href: '/story' },
  { label: 'Track Order', href: '/track' },
  { label: 'Contact', href: '/contact' },
]

/**
 * SiteHeader
 * Shining Dull White (#F4F4F0) header with Carbon typography (#0A0A0A),
 * muted ash links (#5A5B63), and Electric Cobalt Blue (#1F3BFF) accents.
 */
export const SiteHeader: React.FC = () => {
  const prefersReduced = useReducedMotion()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const bagOpen = useBagStore((s) => s.isOpen)
  const setBagOpen = useBagStore((s) => s.setIsOpen)
  const totalPieces = useBagStore((s) => s.totalPieces())
  const [customerSession, setCustomerSession] = useState(() => getCustomerSession())

  const routerState = useRouterState()
  const currentPath = routerState.location.pathname

  useEffect(() => {
    setMenuOpen(false)
  }, [currentPath])

  useEffect(() => {
    const syncAuth = () => setCustomerSession(getCustomerSession())
    const onScroll = () => setScrolled(window.scrollY > 12)

    syncAuth()
    onScroll()
    window.addEventListener('storage', syncAuth)
    window.addEventListener('rof:auth-change', syncAuth)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('storage', syncAuth)
      window.removeEventListener('rof:auth-change', syncAuth)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-[70] focus:px-4 focus:py-2.5 focus:bg-[var(--rof-ink)] focus:text-[var(--rof-stone)] focus:font-sans focus:text-xs focus:font-semibold focus:uppercase focus:tracking-wider focus:rounded-[2px]"
      >
        Skip to main content
      </a>

      <header
        className={cn(
          'sticky top-0 left-0 right-0 z-40 w-full bg-[var(--header-bg)] backdrop-blur-md text-[var(--text-primary)] border-b border-[var(--border-soft)] transition-all duration-200',
          scrolled && 'shadow-[0_10px_30px_rgba(0,0,0,0.12)]'
        )}
      >
        <div className="mx-auto max-w-[var(--max-content)] h-16 md:h-[72px] px-4 sm:px-6 lg:px-8 grid grid-cols-[auto_1fr_auto] items-center gap-4">
          {/* Left: Brand Lockup */}
          <Link
            to="/"
            aria-label="Roof of Fame (ROF RAGE) Home"
            className="flex items-center gap-3 group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--acc-adaptive)] shrink-0"
          >
            <Logo size="md" className="h-7 md:h-8 w-auto text-[var(--text-primary)]" />
            <div className="flex flex-col pl-2.5 sm:pl-3 text-left">
              <span className="font-display text-sm sm:text-base font-bold tracking-tight text-[var(--text-primary)] leading-tight">
                Roof of Fame
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)] leading-tight">
                (ROF RAGE) &bull; Lagos
              </span>
            </div>
          </Link>

          {/* Desktop Center: Main Navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center justify-center gap-6 lg:gap-8"
          >
            {NAV_LINKS.map((link) => {
              const isActive = currentPath === link.href
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'relative py-2 inline-flex items-center gap-1.5 text-[13px] font-sans font-semibold tracking-[0.06em] uppercase transition-colors',
                    isActive
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  )}
                >
                  {isActive && <DiamondMark size={5} filled className="text-[var(--acc-adaptive)]" />}
                  <span>{link.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId={prefersReduced ? undefined : 'headerActiveNavBar'}
                      aria-hidden="true"
                      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                      className="absolute bottom-0.5 left-0 right-0 h-[2px] rounded-full bg-[var(--acc-adaptive)]"
                    />
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Mobile spacer */}
          <div className="md:hidden" />

          {/* Right: Rounded Controls + Theme Switcher */}
          <div className="flex items-center justify-end gap-2">
            <ThemeToggle compact />

            <Link
              to="/wishlist"
              aria-label="Saved Wishlist"
              className="group/heart hidden md:inline-flex h-10 w-10 items-center justify-center rounded-full bg-transparent hover:bg-[var(--card-subtle)] text-[var(--text-primary)] transition-colors active:scale-95"
            >
              <Heart className="h-4 w-4 stroke-[2]" aria-hidden="true" />
            </Link>

            <Link
              to="/account"
              aria-label={
                customerSession?.authenticated
                  ? `Customer account (${customerSession.user.name})`
                  : 'Sign in to customer account'
              }
              className="hidden md:inline-flex h-10 items-center gap-2 px-3 rounded-full bg-transparent hover:bg-[var(--card-subtle)] text-[var(--text-primary)] transition-colors active:scale-95"
            >
              <User className="h-4 w-4 stroke-[2]" aria-hidden="true" />
              <span className="hidden lg:inline text-[12px] font-sans font-semibold uppercase tracking-[0.06em] max-w-[96px] truncate">
                {customerSession?.authenticated
                  ? customerSession.user.name.split(' ')[0]
                  : 'Account'}
              </span>
            </Link>

            <button
              id="rof-header-bag-btn"
              type="button"
              onClick={() => setBagOpen(!bagOpen)}
              aria-label={`Shopping bag with ${totalPieces} ${totalPieces === 1 ? 'item' : 'items'}`}
              className="group/bag relative h-10 min-w-[44px] inline-flex items-center justify-center gap-2 px-3.5 rounded-full bg-[var(--card-subtle)] hover:bg-[#2B3BFF] hover:text-[#F4F4F0] text-[var(--text-primary)] transition-colors active:scale-95 cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4 stroke-[2]" aria-hidden="true" />
              <span className="hidden sm:inline text-[12px] font-sans font-semibold uppercase tracking-[0.06em]">
                Bag
              </span>
              {totalPieces > 0 && (
                <motion.span
                  key={totalPieces}
                  initial={prefersReduced ? false : { scale: 1.55 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 16 }}
                  className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#2B3BFF] px-1.5 text-[11px] font-mono font-bold text-[#F4F4F0] leading-none"
                >
                  {totalPieces}
                </motion.span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation-drawer"
              className="md:hidden h-10 w-10 inline-flex items-center justify-center rounded-full bg-[var(--card-subtle)] text-[var(--text-primary)] cursor-pointer transition-colors"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <MobileNavigation
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        navLinks={NAV_LINKS}
        currentPath={currentPath}
        customerName={customerSession?.authenticated ? customerSession.user.name.split(' ')[0] : null}
      />
    </>
  )
}

export const Header = SiteHeader
