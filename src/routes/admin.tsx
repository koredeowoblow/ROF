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
  AlertCircle,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  ExternalLink
} from 'lucide-react'
import { Logo, DiamondMark } from '@/components/Logo'
import { Button } from '@/components/Button'
import { ThemeToggle } from '@/components/ThemeToggle'
import { api, getAdminSession, getCustomerSession } from '@/api/client'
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
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    try {
      return window.localStorage.getItem('rof_admin_sidebar_collapsed') === 'true'
    } catch {
      return false
    }
  })
  const [authChecked, setAuthChecked] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [adminUser, setAdminUser] = useState(() => getAdminSession()?.user || null)

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev
      try {
        window.localStorage.setItem('rof_admin_sidebar_collapsed', String(next))
      } catch {}
      return next
    })
  }

  useEffect(() => {
    setMobileMenuOpen(false)
  }, [currentPath])

  // Auth check (supports unified session from /account or existing admin session)
  useEffect(() => {
    const checkSession = () => {
      const adminSession = getAdminSession()
      const customerSession = getCustomerSession()
      const activeUser =
        adminSession?.authenticated && isAdminRole(adminSession.user?.role)
          ? adminSession.user
          : customerSession?.authenticated && isAdminRole(customerSession.user?.role)
          ? customerSession.user
          : null

      setIsAuthenticated(Boolean(activeUser))
      setAdminUser(activeUser || null)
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

  // Redirect unauthenticated or non-admin users quietly to unified sign-in portal (/account)
  useEffect(() => {
    if (authChecked && !isAuthenticated && currentPath !== '/admin/login') {
      navigate({ to: '/account', replace: true })
    }
  }, [authChecked, isAuthenticated, currentPath, navigate])

  // Global Shortcuts: Cmd/Ctrl + K (Search), Cmd/Ctrl + B (Toggle Sidebar)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdOpen((prev) => !prev)
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault()
        toggleSidebar()
      }
      if (e.key === 'Escape') {
        setCmdOpen(false)
        setMobileMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleLogout = async () => {
    await api.adminLogout()
    setIsAuthenticated(false)
    navigate({ to: '/account', replace: true })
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
      {/* 1. DESKTOP COLLAPSIBLE RAIL (w-64 Expanded <-> w-[78px] Icon) */}
      {/* ============================================================ */}
      <aside
        className={`hidden lg:flex shrink-0 flex-col border-r border-[var(--border-soft)] bg-[var(--sidebar-bg)] sticky top-0 h-[100svh] z-30 transition-[width] duration-200 ease-out ${
          sidebarCollapsed ? 'w-[78px]' : 'w-64'
        }`}
      >
        {/* Rail Header with Brand Logo + Collapse Button */}
        <div
          className={`h-16 md:h-20 flex items-center border-b border-[var(--border-soft)] ${
            sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          {!sidebarCollapsed && (
            <Link to="/admin" className="flex items-center gap-2 min-w-0">
              <Logo size="sm" />
              <span className="text-[10px] font-sans font-semibold uppercase tracking-[0.2em] text-[var(--acc-adaptive)] truncate">
                Admin
              </span>
            </Link>
          )}
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={sidebarCollapsed ? 'Expand sidebar (Ctrl+B)' : 'Collapse sidebar (Ctrl+B)'}
            className="h-9 w-9 rounded-xl inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--card-subtle)] transition-colors cursor-pointer shrink-0"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Navigation Links - rounded tactile pills */}
        <nav className={`flex-1 overflow-y-auto py-5 space-y-1 ${sidebarCollapsed ? 'px-2.5' : 'px-3'}`}>
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = currentPath === item.href
            return (
              <Link
                key={item.href}
                to={item.href}
                title={sidebarCollapsed ? item.label : undefined}
                aria-label={item.label}
                className={`group relative flex items-center rounded-xl text-xs font-sans uppercase tracking-[0.14em] transition-all ${
                  sidebarCollapsed ? 'justify-center p-3' : 'gap-3 px-3.5 py-2.5'
                } ${
                  isActive
                    ? 'bg-[#2B3BFF] text-[#F4F4F0] font-semibold shadow-[0_8px_20px_-6px_rgba(43,59,255,0.45)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--card-subtle)]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-[#F4F4F0]' : 'text-[var(--acc-adaptive)]'
                  }`}
                />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </Link>
            )
          })}
        </nav>

        {/* Rail Footer with User & Store link */}
        <div className="p-3 border-t border-[var(--border-soft)] space-y-2.5">
          <Link
            to="/"
            target="_blank"
            title="Visit Storefront"
            className={`flex items-center rounded-xl py-2 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--card-subtle)] font-sans uppercase tracking-wider transition-colors ${
              sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-2.5'
            }`}
          >
            {!sidebarCollapsed && <span>Visit Storefront</span>}
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          </Link>

          <div
            className={`pt-2 border-t border-[var(--border-soft)] flex items-center ${
              sidebarCollapsed ? 'justify-center' : 'justify-between px-1'
            }`}
          >
            {!sidebarCollapsed && (
              <div className="flex flex-col min-w-0 pr-2">
                <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  {adminUser?.name || 'Studio Owner'}
                </span>
                <span className="text-[10px] text-[var(--text-muted)] truncate">
                  {adminUser?.role || 'Owner'} session
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
              className="rounded-xl text-[var(--text-muted)] hover:text-[#2B3BFF] hover:bg-[var(--card-subtle)] p-2 transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* ============================================================ */}
      {/* 2. MAIN ADMIN CONTENT CONTAINER (Full Width & Super Responsive) */}
      {/* ============================================================ */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-8">
        {/* Top Header Bar */}
        <header className="h-16 md:h-20 border-b border-[var(--border-soft)] bg-[var(--header-bg)] backdrop-blur-md sticky top-0 z-20 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
            {/* Mobile / Tablet Drawer Trigger (< lg) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open Studio navigation drawer"
              className="lg:hidden h-10 w-10 rounded-xl border border-[var(--border-soft)] bg-[var(--card-surface)] inline-flex items-center justify-center text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer shrink-0"
            >
              <Menu className="h-4 w-4" />
            </button>

            {/* Desktop Collapse Trigger in Header Too */}
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title="Toggle sidebar (Ctrl+B)"
              className="hidden lg:inline-flex h-10 w-10 rounded-xl border border-[var(--border-soft)] bg-[var(--card-surface)] items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer shrink-0"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            {/* Global Search Button / Trigger */}
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="flex items-center gap-2.5 px-3 sm:px-4 h-10 rounded-xl text-xs font-sans text-[var(--text-muted)] border border-[var(--border-soft)] bg-[var(--card-surface)] hover:border-[var(--border-strong)] transition-colors flex-1 max-w-md cursor-pointer min-w-0"
            >
              <Search className="h-3.5 w-3.5 text-[var(--acc-adaptive)] shrink-0" />
              <span className="truncate hidden sm:inline">Search admin (orders, pieces, actions)...</span>
              <span className="truncate sm:hidden">Search...</span>
              <kbd className="hidden md:inline-block ml-auto text-[10px] font-mono rounded-md border border-[var(--border-soft)] px-1.5 py-0.5 text-[var(--text-muted)] shrink-0">
                &#8984;K
              </kbd>
            </button>
          </div>

          {/* Theme Switcher + Quick Action */}
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle compact className="sm:hidden" />
            <ThemeToggle className="hidden sm:inline-flex" />
            <Link to="/admin/products">
              <Button variant="primary" size="sm" className="px-3 sm:px-4 h-10 min-h-[40px]">
                <Plus className="h-3.5 w-3.5 sm:mr-1" />
                <span className="hidden sm:inline">New Piece</span>
              </Button>
            </Link>
          </div>
        </header>

        {/* Child Page Outlet */}
        <main className="flex-1 w-full p-3.5 sm:p-6 lg:p-8 min-w-0">
          <Outlet />
        </main>
      </div>

      {/* ============================================================ */}
      {/* 3. MOBILE BOTTOM TAB BAR + RESPONSIVE SLIDE-OVER DRAWER */}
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
                className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-sans uppercase tracking-wider transition-colors ${
                  isActive
                    ? 'bg-[#2B3BFF]/15 text-[var(--acc-adaptive)] font-bold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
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
          className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-sans uppercase tracking-wider cursor-pointer transition-colors ${
            mobileMenuOpen
              ? 'bg-[#2B3BFF]/15 text-[var(--acc-adaptive)] font-bold'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Sliders className="h-4 w-4" />
          <span>Menu</span>
        </button>
      </nav>

      {/* Responsive Slide-Over Studio Drawer (< lg) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
              className="lg:hidden fixed inset-y-0 left-0 z-50 w-[84%] max-w-xs bg-[var(--sidebar-bg)] text-[var(--text-primary)] border-r border-[var(--border-soft)] flex flex-col shadow-2xl"
            >
              <div className="h-16 px-4 flex items-center justify-between border-b border-[var(--border-soft)] shrink-0">
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2"
                >
                  <Logo size="sm" />
                  <span className="text-[10px] font-sans font-semibold uppercase tracking-[0.2em] text-[var(--acc-adaptive)]">
                    Admin
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close drawer"
                  className="h-9 w-9 rounded-xl inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--card-subtle)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon
                  const isActive = currentPath === item.href
                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      onClick={() => setMobileMenuOpen(false)}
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
              </div>

              <div className="p-4 border-t border-[var(--border-soft)] space-y-3 shrink-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-[var(--text-muted)]">Appearance</span>
                  <ThemeToggle />
                </div>
                <div className="pt-2 border-t border-[var(--border-soft)] flex items-center justify-between">
                  <Link
                    to="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[var(--acc-adaptive)] hover:underline"
                  >
                    <span>Storefront</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 text-xs font-mono uppercase text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </motion.aside>
          </>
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
              <div className="flex items-center justify-between border-b border-[var(--border-soft)] pb-3">
                <div className="flex items-center gap-2.5 flex-1">
                  <Search className="h-4 w-4 text-[var(--acc-adaptive)] shrink-0" />
                  <input
                    type="text"
                    autoFocus
                    placeholder="Type an action or navigate..."
                    value={cmdQuery}
                    onChange={(e) => setCmdQuery(e.target.value)}
                    className="w-full bg-transparent text-sm font-sans focus:outline-none text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setCmdOpen(false)}
                  aria-label="Close search palette"
                  className="rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--card-subtle)] p-1.5 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-72 overflow-y-auto space-y-1">
                {filteredCommands.length === 0 ? (
                  <p className="p-4 text-xs text-[var(--text-muted)] text-center font-sans">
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
                      className="w-full text-left p-3 rounded-xl text-xs uppercase tracking-wider font-sans hover:bg-[var(--card-subtle)] text-[var(--text-primary)] transition-colors flex items-center justify-between group cursor-pointer"
                    >
                      <span>{cmd.label}</span>
                      <DiamondMark size={6} accent className="opacity-0 group-hover:opacity-100" />
                    </motion.button>
                  ))
                )}
              </div>

              <div className="pt-2 border-t border-[var(--border-soft)] text-[10px] text-[var(--text-muted)] flex justify-between font-mono">
                <span>Press Ctrl+B to collapse sidebar</span>
                <span>ESC to exit</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

