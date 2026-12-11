import React, { useEffect, useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { Lock, Mail, ShieldAlert, Eye, EyeOff, ArrowLeft } from 'lucide-react'
import { Logo, DiamondMark } from '@/components/Logo'
import { Button } from '@/components/Button'
import { ThemeToggle } from '@/components/ThemeToggle'
import { api, getAdminSession } from '@/api/client'
import { isAdminRole } from '@/api/types'

export const Route = createFileRoute('/admin/login')({
  component: AdminLoginPage,
})

function AdminLoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('owner@rofrage.com')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [twoFactorCode, setTwoFactorCode] = useState('')
  const [error, setError] = useState('')
  const [isLocked, setIsLocked] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const existing = getAdminSession()
    if (existing?.authenticated && isAdminRole(existing.user?.role)) {
      navigate({ to: '/admin' })
    }
  }, [navigate])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isLocked) return

    setLoading(true)
    setError('')

    try {
      const res = await api.adminLogin(
        email.trim().toLowerCase(),
        password,
        twoFactorCode.trim() || undefined,
      )
      if (res.success) {
        navigate({ to: '/admin' })
      }
    } catch (err: any) {
      const message = String(
        err?.message || 'Authentication failed. Check your studio credentials.',
      )
      if (message.toLowerCase().includes('locked')) {
        setIsLocked(true)
      }
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-[100svh] w-full flex flex-col items-center justify-center p-4 sm:p-6 bg-[var(--page-bg)] text-[var(--text-primary)] grain-overlay relative transition-colors duration-200"
    >
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20">
        <ThemeToggle />
      </div>
      {/* Background Ghost Watermark */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.04] overflow-hidden">
        <Logo size="hero" ghost />
      </div>

      <div className="relative z-10 w-full max-w-md space-y-6">
        {/* Top Brand Lockup */}
        <div className="flex flex-col items-center text-center space-y-2.5">
          <Link to="/" aria-label="Return to ROF RAGE homepage" className="inline-block">
            <Logo size="lg" animated />
          </Link>
          <div className="flex items-center gap-2 pt-1">
            <DiamondMark size={8} accent filled />
            <span className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--acc-adaptive)]">
              Admin Studio Terminal
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)] font-sans">
            Owner and dispatch staff sign-in for inventory, orders, and storefront publishing.
          </p>
        </div>

        {/* Sculpted Sign-In Panel */}
        <div className="p-6 sm:p-8 rounded-2xl bg-[var(--card-surface)] text-[var(--text-primary)] border border-[var(--border-soft)] shadow-[0_24px_48px_-12px_rgba(0,0,0,0.28)] space-y-6">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-login-email"
                className="block text-[11px] font-mono uppercase tracking-[0.1em] font-bold text-[var(--text-primary)] mb-1.5"
              >
                Studio Email *
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
                <input
                  id="admin-login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  disabled={isLocked || loading}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@rofrage.com"
                  className="w-full h-11 pl-10 pr-3 rounded-xl text-sm font-sans bg-[var(--card-subtle)] border border-[var(--border-soft)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--acc-adaptive)] disabled:opacity-50"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-login-password"
                className="block text-[11px] font-mono uppercase tracking-[0.1em] font-bold text-[var(--text-primary)] mb-1.5"
              >
                Studio Password *
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
                <input
                  id="admin-login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  disabled={isLocked || loading}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter studio password"
                  className="w-full h-11 pl-10 pr-11 rounded-xl text-sm font-sans bg-[var(--card-subtle)] border border-[var(--border-soft)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--acc-adaptive)] disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 h-9 w-9 rounded-lg inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-login-2fa"
                className="block text-[11px] font-mono uppercase tracking-[0.1em] font-bold text-[var(--text-muted)] mb-1.5"
              >
                Two-Factor Code (Optional)
              </label>
              <input
                id="admin-login-2fa"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="6-digit authenticator code if enabled"
                value={twoFactorCode}
                disabled={isLocked || loading}
                onChange={(e) => setTwoFactorCode(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl text-sm font-mono bg-[var(--card-subtle)] border border-[var(--border-soft)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--acc-adaptive)] disabled:opacity-50"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-[#2B3BFF]/15 border border-[#2B3BFF] text-xs text-[var(--acc-adaptive)] font-mono flex items-start gap-2"
              >
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              fullWidth
              size="lg"
              withArrow
              disabled={loading || isLocked}
            >
              {loading ? 'Authenticating...' : 'Sign In to Admin Studio'}
            </Button>
          </form>

          <div className="pt-4 border-t border-[var(--border-soft)] flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <Link
              to="/account"
              className="text-[var(--text-primary)] hover:text-[var(--acc-adaptive)] underline underline-offset-4 transition-colors"
            >
              Customer Sign In &rarr;
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Storefront</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
