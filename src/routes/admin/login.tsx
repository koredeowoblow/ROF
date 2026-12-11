import React, { useEffect, useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { Lock, Mail, ShieldAlert, Eye, EyeOff, ArrowLeft } from 'lucide-react'
import { Logo, DiamondMark } from '@/components/Logo'
import { Button } from '@/components/Button'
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
      data-tone="ink"
      className="min-h-[100svh] w-full flex flex-col items-center justify-center p-4 sm:p-6 bg-[#0A0A0A] text-[#F4F4F0] grain-overlay relative"
    >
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
            <span className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#2B3BFF]">
              Admin Studio Terminal
            </span>
          </div>
          <p className="text-xs text-[#F4F4F0]/70 font-sans">
            Owner and dispatch staff sign-in for inventory, orders, and storefront publishing.
          </p>
        </div>

        {/* Bone Sign-In Panel */}
        <div className="p-6 sm:p-8 bg-[#F4F4F0] text-[#0A0A0A] border-2 border-[#0A0A0A] shadow-[8px_8px_0_#2B3BFF] space-y-6">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-login-email"
                className="block text-[11px] font-mono uppercase tracking-[0.1em] font-bold text-[#0A0A0A] mb-1.5"
              >
                Studio Email *
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#3A3A3A]" />
                <input
                  id="admin-login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  disabled={isLocked || loading}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@rofrage.com"
                  className="w-full h-11 pl-10 pr-3 text-sm font-sans bg-transparent border border-[#0A0A0A]/30 text-[#0A0A0A] focus:outline-none focus:border-[#2B3BFF] disabled:opacity-50"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-login-password"
                className="block text-[11px] font-mono uppercase tracking-[0.1em] font-bold text-[#0A0A0A] mb-1.5"
              >
                Studio Password *
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#3A3A3A]" />
                <input
                  id="admin-login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  disabled={isLocked || loading}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter studio password"
                  className="w-full h-11 pl-10 pr-11 text-sm font-sans bg-transparent border border-[#0A0A0A]/30 text-[#0A0A0A] focus:outline-none focus:border-[#2B3BFF] disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 h-9 w-9 inline-flex items-center justify-center text-[#3A3A3A] hover:text-[#0A0A0A] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-login-2fa"
                className="block text-[11px] font-mono uppercase tracking-[0.1em] font-bold text-[#3A3A3A] mb-1.5"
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
                className="w-full h-11 px-3 text-sm font-mono bg-transparent border border-[#0A0A0A]/30 text-[#0A0A0A] focus:outline-none focus:border-[#2B3BFF] disabled:opacity-50"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 bg-[#2B3BFF]/10 border border-[#2B3BFF] text-xs text-[#2B3BFF] font-mono flex items-start gap-2"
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

          <div className="pt-4 border-t border-[#0A0A0A]/15 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <Link
              to="/account"
              className="text-[#0A0A0A] hover:text-[#2B3BFF] underline underline-offset-4 transition-colors"
            >
              Customer Sign In &rarr;
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-[#3A3A3A] hover:text-[#0A0A0A] transition-colors"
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
