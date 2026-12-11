import React, { useState, useEffect } from 'react'
import { createFileRoute, Outlet, Link, useNavigate, useRouterState } from '@tanstack/react-router'
import { motion, AnimatePresence } from 'motion/react'
import {
  LayoutDashboard,
  ShoppingBag,
  Shirt,
  Users,
  MessageSquare,
  Boxes,
  FileText,
  Sliders,
  History,
  Search,
  Plus,
  LogOut,
  X,
  Bell,
  CheckCircle,
  AlertCircle
} from 'lucide-react'
import { Logo, DiamondMark } from '@/components/Logo'
import { Button } from '@/components/Button'
import { ThemeToggle } from '@/components/ThemeToggle'
import { api, getAdminSession } from '@/api/client'
import { isAdminRole } from '@/api/types'

export const Route = createFileRoute('/admin')({
  component: AdminLayout,
})

function AdminLayout() {
  const navigate = useNavigate()
  const routerState = useRouterState()
  const currentPath = routerState.location.pathname

  const [cmdOpen, setCmdOpen] = useState(false)
  const [cmdQuery, setCmdQuery] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [authChecked, setAuthChecked] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    setMobileMenuOpen(false)
  }, [currentPath])

  // Auth check
  useEffect(() => {
    const checkSession = () => {
      const session = getAdminSession()
      setIsAuthenticated(
        Boolean(session?.authenticated && (!session.user?.role || isAdminRole(session.user.role))),
      )
      setAuthChecked(true)
    }

    checkSession()
    window.addEventListener('rof:auth-change', checkSession)
    window.addEventListener('storage', checkSession)
    return () => {
      window.removeEventListener('rof:auth-change', checkSession)
      window.removeEventListener('storage', checkSession)
    }
  }, [currentPath])

  // Redirect to login if unauthenticated (unless already on login)
  useEffect(() => {
    if (authChecked && !isAuthenticated && currentPath !== '/admin/login') {
      navigate({ to: '/admin/login' })
    }
  }, [authChecked, isAuthenticated, currentPath, navigate])

  // Global Command Palette Shortcut: Cmd/Ctrl + K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setCmdOpen((prev) => !prev)
      }
      if (e.key === 'Escape') {
        setCmdOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleLogout = async () => {
    await api.adminLogout()
    setIsAuthenticated(false)
    navigate({ to: '/admin/login' })
  }

  // Login page bypasses the admin shell
  if (currentPath === '/admin/login') {
    return <Outlet />
  }

  // Block protected shell rendering until session verifies and redirect runs
  if (!authChecked || !isAuthenticated) {
    return null
  }

  const navItems = [
    { label: 'Overview', href: '/admin', icon: LayoutDashboard },
    { label: 'Orders', href: '/admin/orders', icon: ShoppingBag },
    { label: 'Products', href: '/admin/products', icon: Shirt },
    { label: 'Inventory', href: '/admin/inventory', icon: Boxes },
    { label: 'Customers', href: '/admin/customers', icon: Users },
    { label: 'Messages', href: '/admin/messages', icon: MessageSquare },
    { label: 'Content', href: '/admin/content', icon: FileText },
    { label: 'Discounts', href: '/admin/discounts', icon: Sliders },
    { label: 'Settings', href: '/admin/settings', icon: Sliders },
    { label: 'Audit Log', href: '/admin/audit', icon: History },
  ]

  const mobileTabs = [
    { label: 'Overview', href: '/admin', icon: LayoutDashboard },
    { label: 'Orders', href: '/admin/orders', icon: ShoppingBag },
    { label: 'Products', href: '/admin/products', icon: Shirt },
    { label: 'Customers', href: '/admin/customers', icon: Users },
    { label: 'Content', href: '/admin/content', icon: FileText },
  ]

  const commandItems = [
    { label: 'New Product', href: '/admin/products', action: () => navigate({ to: '/admin/products' }) },
    { label: 'View Recent Orders', href: '/admin/orders', action: () => navigate({ to: '/admin/orders' }) },
    { label: 'Inventory Adjustment', href: '/admin/inventory', action: () => navigate({ to: '/admin/inventory' }) },
    { label: 'Customer Directory', href: '/admin/customers', action: () => navigate({ to: '/admin/customers' }) },
    { label: 'Edit Store Content', href: '/admin/content', action: () => navigate({ to: '/admin/content' }) },
    { label: 'Brand & Dispatch Settings', href: '/admin/settings', action: () => navigate({ to: '/admin/settings' }) },
    { label: 'Audit Trail', href: '/admin/audit', action: () => navigate({ to: '/admin/audit' }) },
    { label: 'Go to Storefront', href: '/', action: () => navigate({ to: '/' }) },
  ]

  const filteredCommands = commandItems.filter((item) =>
    item.label.toLowerCase().includes(cmdQuery.toLowerCase())
  )

  return (
    <div className="admin-studio-shell flex min-h-[100svh] w-full bg-[var(--page-bg)] text-[var(--text-primary)] transition-colors duration-200">
      {/* ============================================================ */}
      {/* 1. DESKTOP LEFT STICKY RAIL (Zero fixed/pl-64 double-gap bug) */}
      {/* ============================================================ */}
      <aside className="hidden lg:flex w-60 xl:w-64 shrink-0 flex-col border-r border-[var(--border-soft)] bg-[var(--sidebar-bg)] sticky top-0 h-[100svh] z-30">
        {/* Rail Header with Brand Logo */}
        <div className="h-16 md:h-20 px-5 flex items-center justify-between border-b border-[var(--border-soft)]">
          <Link to="/admin" className="flex items-center gap-2">
            <Logo size="sm" />
            <span className="text-[10px] font-sans font-semibold uppercase tracking-[0.2em] text-[var(--acc-adaptive)]">
              Admin
            </span>
          </Link>
          <DiamondMark size={8} accent filled />
        </div>

        {/* Navigation Links - rounded tactile pills */}
        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = currentPath === item.href
            return (
              <Link
                key={item.href}
                to={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-sans uppercase tracking-[0.14em] transition-all ${
                  isActive
                    ? 'bg-[#2B3BFF] text-[#F4F4F0] font-semibold shadow-[0_8px_20px_-6px_rgba(43,59,255,0.45)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--card-subtle)]'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#F4F4F0]' : 'text-[var(--acc-adaptive)]'}`} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Rail Footer with User & Store link */}
        <div className="p-4 border-t border-[var(--border-soft)] space-y-3">
          <Link
            to="/"
            target="_blank"
            className="flex items-center justify-between text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] font-sans uppercase tracking-wider"
          >
            <span>Visit Storefront</span>
            <span>&#8599;</span>
          </Link>
          <div className="pt-2 border-t border-[var(--border-soft)] flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-[var(--text-primary)]">Owner Studio</span>
              <span className="text-[10px] text-[var(--text-muted)]">Admin session active</span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              className="rounded-lg text-[var(--text-muted)] hover:text-[var(--acc-adaptive)] hover:bg-[var(--card-subtle)] p-2 transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* ============================================================ */}
      {/* 2. MAIN ADMIN CONTENT CONTAINER (Full Width — Zero Side Gaps) */}
      {/* ============================================================ */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-8">
        {/* Top Header Bar */}
        <header className="h-16 md:h-20 border-b border-[var(--border-soft)] bg-[var(--header-bg)] backdrop-blur-md sticky top-0 z-20 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Global Search Button / Trigger */}
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-sans text-[var(--text-muted)] border border-[var(--border-soft)] bg-[var(--card-surface)] hover:border-[var(--border-strong)] transition-colors w-full max-w-sm md:max-w-lg cursor-pointer"
          >
            <Search className="h-3.5 w-3.5 text-[var(--acc-adaptive)]" />
            <span className="truncate">Search admin (orders, pieces, actions)...</span>
            <kbd className="hidden sm:inline-block ml-auto text-[10px] font-mono rounded-md border border-[var(--border-soft)] px-1.5 py-0.5 text-[var(--text-muted)]">
              &#8984;K
            </kbd>
          </button>

          {/* Theme Switcher + Quick Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />
            <Link to="/admin/products">
              <Button variant="primary" size="sm">
                <Plus className="h-3.5 w-3.5 mr-1" />
                <span>New Piece</span>
              </Button>
            </Link>
          </div>
        </header>

        {/* Child Page Outlet */}
        <main className="flex-1 w-full p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      {/* ============================================================ */}
      {/* 3. MOBILE BOTTOM TAB BAR + FULL ADMIN DRAWER */}
      {/* ============================================================ */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--header-bg)] backdrop-blur-md border-t border-[var(--border-soft)] px-2 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] flex items-center justify-around">
        {mobileTabs.slice(0, 4).map((tab) => {
          const Icon = tab.icon
          const isActive = currentPath === tab.href
          return (
            <motion.div
              key={tab.href}
              whileTap={{ scale: 0.9 }}
              transition={{ duration: 0.1 }}
            >
              <Link
                to={tab.href}
                className={`flex flex-col items-center gap-1 p-2 text-[10px] font-sans uppercase tracking-wider ${
                  isActive ? 'text-[var(--acc)] font-bold' : 'text-[var(--muted)] hover:text-[var(--bone)]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </Link>
            </motion.div>
          )
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className={`flex flex-col items-center gap-1 p-2 text-[10px] font-sans uppercase tracking-wider cursor-pointer ${
            mobileMenuOpen ? 'text-[var(--acc)] font-bold' : 'text-[var(--muted)] hover:text-[var(--bone)]'
          }`}
        >
          <Sliders className="h-4 w-4" />
          <span>All (10)</span>
        </button>
      </nav>

      {/* Mobile Full Admin Sheet */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden fixed inset-0 z-30 bg-[var(--ink)] text-[var(--bone)] pt-20 pb-24 px-5 overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--hairline)]">
              <span className="label-caps text-[var(--acc)]">All Studio Sections</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-[var(--muted)] hover:text-[var(--bone)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = currentPath === item.href
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2.5 p-3.5 border text-xs font-mono uppercase tracking-wider ${
                      isActive
                        ? 'bg-[var(--bone)] text-[var(--ink)] border-[var(--bone)] font-bold'
                        : 'border-[var(--hairline)] text-[var(--bone)]/80 hover:border-[var(--acc)]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                )
              })}
            </div>
            <div className="mt-6 pt-4 border-t border-[var(--hairline)] flex items-center justify-between">
              <Link
                to="/"
                className="text-xs font-mono uppercase tracking-wider text-[var(--acc)] underline"
              >
                Visit Live Storefront ↗
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-xs font-mono uppercase text-[var(--muted)] hover:text-[var(--bone)]"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ============================================================ */}
      {/* 4. COMMAND PALETTE (CMD+K / CTRL+K) */}
      {/* ============================================================ */}
      <AnimatePresence>
        {cmdOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center pt-20 px-4"
          >
            <motion.div
              initial={{ scale: 0.97, y: -8, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.97, y: -8, opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-xl rounded-2xl bg-[var(--card-surface)] border border-[var(--border-strong)] shadow-2xl p-5 text-[var(--text-primary)] space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-3">
                <div className="flex items-center gap-2 flex-1">
                  <Search className="h-4 w-4 text-[var(--acc)]" />
                  <input
                    type="text"
                    autoFocus
                    placeholder="Type an action or navigate..."
                    value={cmdQuery}
                    onChange={(e) => setCmdQuery(e.target.value)}
                    className="w-full bg-transparent text-sm font-sans focus:outline-none text-[var(--bone)] placeholder:text-[var(--muted)]"
                  />
                </div>
                <button
                  onClick={() => setCmdOpen(false)}
                  className="text-[var(--muted)] hover:text-[var(--bone)] p-1 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-72 overflow-y-auto space-y-1">
                {filteredCommands.length === 0 ? (
                  <p className="p-4 text-xs text-[var(--muted)] text-center font-sans">
                    No commands matching "{cmdQuery}"
                  </p>
                ) : (
                  filteredCommands.map((cmd) => (
                    <motion.button
                      key={cmd.label}
                      whileHover={{ x: 2 }}
                      transition={{ duration: 0.1 }}
                      onClick={() => {
                        setCmdOpen(false)
                        cmd.action()
                      }}
                      className="w-full text-left p-3 text-xs uppercase tracking-wider font-sans hover:bg-[var(--bone)] hover:text-[var(--ink)] transition-colors flex items-center justify-between group cursor-pointer"
                    >
                      <span>{cmd.label}</span>
                      <DiamondMark size={6} accent className="opacity-0 group-hover:opacity-100" />
                    </motion.button>
                  ))
                )}
              </div>

              <div className="pt-2 border-t border-[var(--hairline)] text-[10px] text-[var(--muted)] flex justify-between font-mono">
                <span>Navigate with arrow keys</span>
                <span>ESC to exit</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

