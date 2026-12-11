import React, { useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import {
  User,
  Package,
  MessageSquare,
  LogOut,
  ShieldCheck,
  ArrowRight,
  MapPin,
  Phone,
  Mail,
  Lock,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Shield,
  AlertCircle,
  Truck,
  Sparkles,
} from 'lucide-react'
import { Pane } from '@/components/Pane'
import { Mast } from '@/components/Mast'
import { Button } from '@/components/Button'
import { DiamondMark } from '@/components/Logo'
import { api, getCustomerSession } from '@/api/client'
import { isAdminRole } from '@/api/types'
import { formatNaira } from '@/lib/money'

export const Route = createFileRoute('/account')({
  component: CustomerAccountPage,
})

function CustomerAccountPage() {
  const navigate = useNavigate()
  const prefersReduced = useReducedMotion()
  const queryClient = useQueryClient()
  const [session, setSession] = useState(() => getCustomerSession())
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [activeTab, setActiveTab] = useState<'orders' | 'messages' | 'profile'>('orders')

  // Login / Register state
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [capsLockOn, setCapsLockOn] = useState(false)
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('Lagos')
  const [stateName, setStateName] = useState('Lagos')
  const [authError, setAuthError] = useState<string | null>(null)
  const [authShakeKey, setAuthShakeKey] = useState(0)
  const [authLoading, setAuthLoading] = useState(false)

  // Profile update state
  const [profileSaved, setProfileSaved] = useState(false)

  const { data: myOrders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ['my-orders'],
    queryFn: () => api.getMyOrders(),
    enabled: Boolean(session?.authenticated),
  })

  const { data: myMessages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ['my-messages'],
    queryFn: () => api.getMyMessages(),
    enabled: Boolean(session?.authenticated),
  })

  const updateProfileMutation = useMutation({
    mutationFn: (payload: {
      name?: string
      phone?: string
      address?: string
      city?: string
      state?: string
    }) => api.updateCustomerProfile(payload),
    onSuccess: (updatedUser) => {
      setSession(getCustomerSession())
      setProfileSaved(true)
      setTimeout(() => setProfileSaved(false), 2500)
      queryClient.invalidateQueries({ queryKey: ['customer-profile'] })
      void updatedUser
    },
  })

  const triggerAuthError = (msg: string) => {
    setAuthError(msg)
    setAuthShakeKey((k) => k + 1)
  }

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError(null)

    const trimmedEmail = email.trim().toLowerCase()
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      triggerAuthError('Please enter a valid email address.')
      return
    }
    if (!password) {
      triggerAuthError('Please enter your password.')
      return
    }
    if (authMode === 'register') {
      if (name.trim().length < 2) {
        triggerAuthError('Please enter your full name.')
        return
      }
      if (password.length < 6) {
        triggerAuthError('Password must be at least 6 characters.')
        return
      }
    }

    setAuthLoading(true)
    try {
      const nextSession =
        authMode === 'login'
          ? await api.loginCustomer(trimmedEmail, password)
          : await api.registerCustomer({
              name: name.trim(),
              email: trimmedEmail,
              phone: phone.trim(),
              password,
              address: address.trim(),
              city: city.trim(),
              state: stateName.trim(),
            })
      setSession(nextSession)
      queryClient.invalidateQueries({ queryKey: ['my-orders'] })
      queryClient.invalidateQueries({ queryKey: ['my-messages'] })
      queryClient.invalidateQueries({ queryKey: ['wishlist'] })

      if (isAdminRole(nextSession.user?.role)) {
        navigate({ to: '/admin', replace: true })
      }
    } catch (err: any) {
      triggerAuthError(err?.message || 'Authentication failed. Please check your credentials.')
    } finally {
      setAuthLoading(false)
    }
  }

  const handleLogout = async () => {
    await api.logoutCustomer()
    setSession(null)
    queryClient.clear()
  }

  const passwordScore =
    password.length === 0
      ? 0
      : Number(password.length >= 6) +
        Number(/[A-Z]/.test(password) && /[a-z]/.test(password)) +
        Number(/[0-9]|[^A-Za-z0-9]/.test(password))

  if (!session?.authenticated) {
    return (
      <section
        aria-label="Account Access Portal"
        className="w-full min-h-[calc(100svh-76px)] grid grid-cols-1 lg:grid-cols-12 bg-[var(--page-bg)] text-[var(--text-primary)] overflow-x-clip"
      >
        {/* LEFT ARCHITECTURAL ATELIER PANEL */}
        <div className="relative lg:col-span-6 bg-[#0B0D13] text-[#F4F4F0] flex flex-col justify-between p-6 sm:p-10 lg:p-14 xl:p-16 overflow-hidden border-b lg:border-b-0 lg:border-r border-[#F4F4F0]/10">
          {/* Subtle Architectural Grid + Cobalt Ambient Aura */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                'linear-gradient(to right, #F4F4F0 1px, transparent 1px), linear-gradient(to bottom, #F4F4F0 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
          />
          <motion.div
            aria-hidden="true"
            animate={
              prefersReduced
                ? undefined
                : { scale: [1, 1.08, 1], opacity: [0.22, 0.34, 0.22] }
            }
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -bottom-32 -right-28 w-[420px] h-[420px] rounded-full bg-[#2B3BFF] blur-[110px]"
          />

          {/* Ghosted Oversized Diamond Mark */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute right-[-8%] top-[14%] opacity-[0.04]"
          >
            <DiamondMark size={380} filled className="text-[#F4F4F0]" />
          </div>

          {/* Top Coordinates & Breadcrumb */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F4F4F0]/70"
          >
            <nav aria-label="Breadcrumb" className="flex items-center gap-2">
              <Link to="/" className="hover:text-[#F4F4F0] transition-colors">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-[#2B3BFF] font-bold">Account</span>
            </nav>
            <span className="inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2B3BFF]" aria-hidden="true" />
              Lagos Atelier &bull; 6.52&deg; N
            </span>
          </motion.div>

          {/* Editorial Headline & Architectural Pillars */}
          <div className="relative z-10 my-10 lg:my-auto py-4 space-y-8">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-4"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2B3BFF]/15 border border-[#2B3BFF]/40 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#8DA2FF]">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>Roof of Fame Vault</span>
              </div>
              <h1 className="font-display text-[clamp(2.5rem,4.8vw,4.5rem)] font-extrabold leading-[0.94] tracking-[-0.03em] text-[#F4F4F0]">
                Destined for{' '}
                <span className="italic text-[#2B3BFF] relative inline-block">
                  riches.
                </span>
              </h1>
              <p className="font-sans text-sm sm:text-base text-[#F4F4F0]/75 leading-relaxed max-w-md">
                Enter your Roof of Fame account ledger for live dispatch milestones, bound garments, and saved delivery coordinates.
              </p>
            </motion.div>

            {/* 3 Staggered Ledger Pillars */}
            <div className="space-y-3 border-t border-[#F4F4F0]/10 pt-6">
              {[
                {
                  num: '01',
                  icon: Truck,
                  title: 'Live Dispatch Ledger',
                  desc: 'Follow every order from Lekki pack to doorstep handoff.',
                },
                {
                  num: '02',
                  icon: ShieldCheck,
                  title: 'Bound Garment Provenance',
                  desc: 'Automatic receipt history, saved sizing, and wishlist sync.',
                },
                {
                  num: '03',
                  icon: MessageSquare,
                  title: 'Direct Concierge Thread',
                  desc: 'Private replies from the studio team and restock alerts.',
                },
              ].map((item, idx) => {
                const Icon = item.icon
                return (
                  <motion.div
                    key={item.num}
                    initial={prefersReduced ? false : { opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.5,
                      delay: 0.16 + idx * 0.1,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="group flex items-start gap-4 p-3.5 rounded-2xl bg-[#F4F4F0]/[0.03] border border-[#F4F4F0]/[0.07] hover:border-[#2B3BFF]/50 hover:bg-[#2B3BFF]/[0.06] transition-all"
                  >
                    <div className="h-9 w-9 rounded-xl bg-[#2B3BFF]/15 border border-[#2B3BFF]/30 flex items-center justify-center shrink-0 text-[#8DA2FF] group-hover:bg-[#2B3BFF] group-hover:text-[#F4F4F0] transition-colors">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#F4F4F0]">
                        <span className="text-[#8DA2FF]">{item.num}</span>
                        <span>{item.title}</span>
                      </div>
                      <p className="text-xs font-sans text-[#F4F4F0]/65 mt-0.5 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>

          {/* Bottom Collection 01 Signature Footer */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="relative z-10 pt-5 border-t border-[#F4F4F0]/10 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F4F4F0]/65"
          >
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center -space-x-1">
                <span className="h-3 w-3 rounded-full bg-[#1B382B] ring-2 ring-[#0B0D13]" />
                <span className="h-3 w-3 rounded-full bg-[#F4F3EF] ring-2 ring-[#0B0D13]" />
                <span className="h-3 w-3 rounded-full bg-[#161514] ring-2 ring-[#0B0D13]" />
              </span>
              <span>Collection 01 &bull; 320 GSM Cotton</span>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-[#F4F4F0] hover:text-[#8DA2FF] transition-colors font-bold"
            >
              <span>Browse Drop</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </motion.div>
        </div>

        {/* RIGHT INTERACTIVE ACCESS SURFACE */}
        <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10 lg:p-14 xl:p-16 bg-[var(--page-bg)]">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[460px] space-y-7"
          >
            {/* Portal Heading */}
            <div className="space-y-2">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#2B3BFF] animate-pulse" aria-hidden="true" />
                  ROF RAGE // Access
                </span>
                <span>Unified Ledger</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)]">
                {authMode === 'login' ? 'Welcome back.' : 'Claim your ledger.'}
              </h2>
              <p className="text-sm font-sans text-[var(--text-muted)]">
                {authMode === 'login'
                  ? 'Sign in with your account credentials to continue.'
                  : 'Create an account to bind dispatches, wishlist saves, and faster checkout.'}
              </p>
            </div>

            {/* Animated Pill Switcher */}
            <div className="relative grid grid-cols-2 border border-[var(--border-soft)] rounded-2xl p-1.5 bg-[var(--card-subtle)]">
              {(['login', 'register'] as const).map((mode) => {
                const isSelected = authMode === mode
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setAuthMode(mode)
                      setAuthError(null)
                    }}
                    className={`relative py-3 rounded-xl text-xs font-mono uppercase tracking-[0.14em] transition-colors cursor-pointer z-10 ${
                      isSelected
                        ? 'text-[#F4F4F0] font-bold'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId={prefersReduced ? undefined : 'account-auth-tab'}
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-xl bg-[#2B3BFF] -z-10 shadow-[0_8px_20px_-4px_rgba(43,59,255,0.45)]"
                      />
                    )}
                    <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
                  </button>
                )
              })}
            </div>

            {/* Unified Form Card */}
            <motion.form
              key={authShakeKey}
              initial={authShakeKey > 0 && !prefersReduced ? { x: -6 } : false}
              animate={authShakeKey > 0 && !prefersReduced ? { x: [0, -6, 6, -4, 4, 0] } : undefined}
              transition={{ duration: 0.36 }}
              onSubmit={handleAuthSubmit}
              noValidate
              className="space-y-4 rounded-2xl border border-[var(--border-soft)] bg-[var(--card-surface)] p-5 sm:p-7 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.16)]"
            >
              <AnimatePresence initial={false} mode="popLayout">
                {authMode === 'register' && (
                  <motion.div
                    key="register-top"
                    initial={prefersReduced ? false : { opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                  >
                    <div>
                      <label
                        htmlFor="account-full-name"
                        className="block text-[11px] font-mono uppercase tracking-[0.12em] font-semibold text-[var(--text-muted)] mb-1.5"
                      >
                        Full Name *
                      </label>
                      <div className="relative group">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)] group-focus-within:text-[#2B3BFF] transition-colors pointer-events-none" />
                        <input
                          id="account-full-name"
                          type="text"
                          required
                          autoComplete="name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Chidi Okonkwo"
                          className="w-full h-12 pl-10 pr-3.5 rounded-xl text-sm bg-[var(--card-subtle)] border border-[var(--border-soft)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:border-[#2B3BFF] focus:ring-2 focus:ring-[#2B3BFF]/20 transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="account-phone"
                        className="block text-[11px] font-mono uppercase tracking-[0.12em] font-semibold text-[var(--text-muted)] mb-1.5"
                      >
                        Nigerian Phone Number *
                      </label>
                      <div className="relative group">
                        <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)] group-focus-within:text-[#2B3BFF] transition-colors pointer-events-none" />
                        <input
                          id="account-phone"
                          type="tel"
                          required
                          autoComplete="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="0803 123 4567"
                          className="w-full h-12 pl-10 pr-3.5 rounded-xl text-sm bg-[var(--card-subtle)] border border-[var(--border-soft)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:border-[#2B3BFF] focus:ring-2 focus:ring-[#2B3BFF]/20 transition-all"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label
                  htmlFor="account-email"
                  className="block text-[11px] font-mono uppercase tracking-[0.12em] font-semibold text-[var(--text-muted)] mb-1.5"
                >
                  Email Address *
                </label>
                <div className="relative group">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)] group-focus-within:text-[#2B3BFF] transition-colors pointer-events-none" />
                  <input
                    id="account-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-12 pl-10 pr-3.5 rounded-xl text-sm bg-[var(--card-subtle)] border border-[var(--border-soft)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:border-[#2B3BFF] focus:ring-2 focus:ring-[#2B3BFF]/20 transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="account-password"
                    className="block text-[11px] font-mono uppercase tracking-[0.12em] font-semibold text-[var(--text-muted)]"
                  >
                    Password *
                  </label>
                  {capsLockOn && (
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#2B3BFF]">
                      Caps Lock On
                    </span>
                  )}
                </div>
                <div className="relative group">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)] group-focus-within:text-[#2B3BFF] transition-colors pointer-events-none" />
                  <input
                    id="account-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onKeyUp={(e) => setCapsLockOn(e.getModifierState('CapsLock'))}
                    onKeyDown={(e) => setCapsLockOn(e.getModifierState('CapsLock'))}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full h-12 pl-10 pr-11 rounded-xl text-sm bg-[var(--card-subtle)] border border-[var(--border-soft)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:border-[#2B3BFF] focus:ring-2 focus:ring-[#2B3BFF]/20 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 rounded-lg inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {authMode === 'register' && password.length > 0 && (
                  <div className="mt-2 flex items-center gap-1.5" aria-hidden="true">
                    {[1, 2, 3].map((level) => (
                      <span
                        key={level}
                        className={`h-1 flex-1 rounded-full transition-colors duration-200 ${
                          passwordScore >= level ? 'bg-[#2B3BFF]' : 'bg-[var(--border-soft)]'
                        }`}
                      />
                    ))}
                    <span className="ml-2 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      {passwordScore <= 1 ? 'Fair' : passwordScore === 2 ? 'Strong' : 'Vault Ready'}
                    </span>
                  </div>
                )}
              </div>

              {authMode === 'register' && (
                <div className="pt-2 space-y-4 border-t border-[var(--border-soft)]">
                  <div>
                    <label
                      htmlFor="account-address"
                      className="block text-[11px] font-mono uppercase tracking-[0.12em] font-semibold text-[var(--text-muted)] mb-1.5"
                    >
                      Default Delivery Street Address (Optional)
                    </label>
                    <div className="relative group">
                      <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)] group-focus-within:text-[#2B3BFF] transition-colors pointer-events-none" />
                      <input
                        id="account-address"
                        type="text"
                        autoComplete="street-address"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="14 Admiralty Way, Lekki Phase 1"
                        className="w-full h-12 pl-10 pr-3.5 rounded-xl text-sm bg-[var(--card-subtle)] border border-[var(--border-soft)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:border-[#2B3BFF] focus:ring-2 focus:ring-[#2B3BFF]/20 transition-all"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="account-city"
                        className="block text-[11px] font-mono uppercase tracking-[0.12em] font-semibold text-[var(--text-muted)] mb-1.5"
                      >
                        City
                      </label>
                      <input
                        id="account-city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl text-sm bg-[var(--card-subtle)] border border-[var(--border-soft)] text-[var(--text-primary)] focus:outline-none focus:border-[#2B3BFF] focus:ring-2 focus:ring-[#2B3BFF]/20 transition-all"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="account-state"
                        className="block text-[11px] font-mono uppercase tracking-[0.12em] font-semibold text-[var(--text-muted)] mb-1.5"
                      >
                        State
                      </label>
                      <input
                        id="account-state"
                        type="text"
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl text-sm bg-[var(--card-subtle)] border border-[var(--border-soft)] text-[var(--text-primary)] focus:outline-none focus:border-[#2B3BFF] focus:ring-2 focus:ring-[#2B3BFF]/20 transition-all"
                      />
                    </div>
                  </div>
                </div>
              )}

              <AnimatePresence>
                {authError && (
                  <motion.div
                    initial={prefersReduced ? false : { opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    role="alert"
                    className="p-3.5 rounded-xl border border-[#2B3BFF]/40 bg-[#2B3BFF]/10 text-xs text-[var(--acc-adaptive)] font-mono flex items-start gap-2.5"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{authError}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <Button type="submit" variant="primary" fullWidth size="lg" withArrow loading={authLoading}>
                {authLoading
                  ? 'Signing In...'
                  : authMode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
              </Button>
            </motion.form>

            {/* Quick Support Footer Line */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[var(--text-muted)] px-1">
              <span>Protected session ledger</span>
              <Link
                to="/track"
                className="text-[var(--text-primary)] hover:text-[var(--acc-adaptive)] underline underline-offset-4 transition-colors"
              >
                Track Guest Order &rarr;
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    )
  }

  return (
    <div className="flex flex-col w-full">
      <Mast
        badge="Authenticated Collector"
        title={`Welcome, *${session.user.name.split(' ')[0]}*`}
        lead="Inspect your real-time order dispatches, concierge replies, and saved delivery coordinates."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Account', href: '/account' },
        ]}
        rightContent={
          <div className="flex flex-wrap items-center gap-4">
            {isAdminRole(session.user.role) && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#2B3BFF] text-[#F4F4F0] text-xs font-mono font-bold uppercase tracking-wider hover:opacity-90 transition-opacity"
              >
                <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Open Admin Studio</span>
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[var(--acc)] hover:underline cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        }
      />

      <Pane tone="bone" className="min-h-[75vh] py-10 px-4 md:px-8">
        <div className="mx-auto max-w-[var(--max-content)] space-y-8">
          {/* Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-[var(--hairline)] pb-4">
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-mono uppercase tracking-wider border rounded-xl cursor-pointer transition-colors ${
                activeTab === 'orders'
                  ? 'bg-[#2B3BFF] text-[#F4F4F0] border-[#2B3BFF] font-bold'
                  : 'border-[var(--border-soft)] bg-[var(--card-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              <Package className="h-4 w-4" />
              <span>My Orders ({myOrders.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('messages')}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-mono uppercase tracking-wider border rounded-xl cursor-pointer transition-colors ${
                activeTab === 'messages'
                  ? 'bg-[#2B3BFF] text-[#F4F4F0] border-[#2B3BFF] font-bold'
                  : 'border-[var(--border-soft)] bg-[var(--card-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              <MessageSquare className="h-4 w-4" />
              <span>Concierge Messages ({myMessages.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-mono uppercase tracking-wider border rounded-xl cursor-pointer transition-colors ${
                activeTab === 'profile'
                  ? 'bg-[#2B3BFF] text-[#F4F4F0] border-[#2B3BFF] font-bold'
                  : 'border-[var(--border-soft)] bg-[var(--card-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              <User className="h-4 w-4" />
              <span>Profile & Delivery Coordinates</span>
            </button>
          </div>

          {/* TAB 1: MY ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              {ordersLoading ? (
                <div className="py-12 text-center font-mono text-xs uppercase tracking-widest text-[var(--muted)]">
                  Loading your order ledger...
                </div>
              ) : myOrders.length === 0 ? (
                <div className="p-12 border border-[var(--hairline)] text-center space-y-4">
                  <p className="font-serif text-2xl text-[var(--ink)]">
                    No orders recorded under your account yet.
                  </p>
                  <p className="text-xs text-[var(--muted)]">
                    Any order placed while signed in is automatically tracked here.
                  </p>
                  <Link to="/shop">
                    <Button variant="primary" withArrow>
                      Explore the Collection
                    </Button>
                  </Link>
                </div>
              ) : (
                myOrders.map((order) => (
                  <div
                    key={order.id}
                    className="p-6 border border-[var(--border-soft)] bg-[var(--card-surface)] rounded-2xl space-y-5 hover:border-[var(--border-strong)] transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--hairline)] pb-4">
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-lg font-bold text-[var(--ink)]">
                            {order.id}
                          </span>
                          <span className="px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-widest border border-[var(--hairline)] bg-[var(--ink)] text-[var(--bone)]">
                            {order.status.replace(/_/g, ' ')}
                          </span>
                          <span className="px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-widest border border-[var(--hairline)] text-[var(--muted)]">
                            Payment: {order.payment.status}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--muted)] font-mono mt-1">
                          Placed on{' '}
                          {new Date(order.createdAt).toLocaleDateString('en-NG', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}{' '}
                          • {order.customer.city}, {order.customer.state}
                        </p>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="font-serif text-xl font-bold text-[var(--ink)]">
                          {formatNaira(order.total)}
                        </span>
                        <Link to="/order/$id" params={{ id: order.id }}>
                          <Button variant="secondary" size="sm">
                            <span>View Dossier</span>
                            <ArrowRight className="h-3.5 w-3.5 ml-1" />
                          </Button>
                        </Link>
                      </div>
                    </div>

                    {/* 5-Stage Progress Bar if available */}
                    {order.tracking && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider">
                          <span className="text-[var(--ink)] font-bold">
                            Dispatch Progress: {order.tracking.progressPercentage}%
                          </span>
                          <span className="text-[var(--muted)]">
                            Est. Delivery: {order.tracking.estimatedDelivery}
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-[var(--hairline)] overflow-hidden">
                          <div
                            className="h-full bg-[var(--acc-on-bone)] transition-all duration-500"
                            style={{ width: `${order.tracking.progressPercentage}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Items strip */}
                    <div className="flex flex-wrap gap-4 pt-2">
                      {order.items.map((item, idx) => (
                        <div
                          key={`${item.productId}-${idx}`}
                          className="flex items-center gap-3 p-2 border border-[var(--hairline)] bg-[var(--bone-muted)]/30 pr-4"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-12 w-12 object-contain bg-[var(--ink)] p-1"
                          />
                          <div>
                            <p className="text-xs font-serif font-bold text-[var(--ink)]">
                              {item.name}
                            </p>
                            <p className="text-[10px] font-mono uppercase text-[var(--muted)]">
                              Size {item.size} × {item.qty} • {formatNaira(item.unitPrice)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 2: CONCIERGE MESSAGES & REPLIES */}
          {activeTab === 'messages' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <p className="text-xs text-[var(--muted)] font-sans">
                  Inquiries sent from your email ({session.user.email}) and official responses from the Lagos studio.
                </p>
                <Link to="/contact">
                  <Button variant="secondary" size="sm">
                    New Concierge Inquiry
                  </Button>
                </Link>
              </div>

              {messagesLoading ? (
                <div className="py-12 text-center font-mono text-xs uppercase tracking-widest text-[var(--muted)]">
                  Loading messages...
                </div>
              ) : myMessages.length === 0 ? (
                <div className="p-12 border border-[var(--hairline)] text-center space-y-3">
                  <p className="font-serif text-xl text-[var(--ink)]">No concierge inquiries yet.</p>
                  <Link to="/contact">
                    <Button variant="primary" size="sm">
                      Contact Studio Concierge
                    </Button>
                  </Link>
                </div>
              ) : (
                myMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="p-6 border border-[var(--border-soft)] bg-[var(--card-surface)] space-y-4 rounded-2xl"
                  >
                    <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-serif font-bold text-base text-[var(--ink)]">
                          {msg.subject || 'Studio Concierge Inquiry'}
                        </span>
                        {msg.orderId && (
                          <span className="px-2 py-0.5 border border-[var(--hairline)] text-[10px] font-mono uppercase">
                            Order: {msg.orderId}
                          </span>
                        )}
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-wider ${
                          msg.handled
                            ? 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/30'
                            : 'bg-amber-500/10 text-amber-700 border border-amber-500/30'
                        }`}
                      >
                        {msg.handled ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" /> Responded
                          </>
                        ) : (
                          <>
                            <Clock className="h-3 w-3" /> In Review
                          </>
                        )}
                      </span>
                    </div>

                    <p className="text-sm text-[var(--ink)] font-sans whitespace-pre-line">
                      {msg.message}
                    </p>

                    {msg.replies && msg.replies.length > 0 && (
                      <div className="pl-4 border-l-2 border-[var(--acc-on-bone)] space-y-3 pt-2">
                        {msg.replies.map((rep, i) => (
                          <div key={i} className="bg-[var(--bone-muted)]/50 p-3.5 rounded-xs">
                            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[var(--acc-on-bone)] mb-1">
                              <span>{rep.sender} • ROF Studio Concierge</span>
                              <span>
                                {new Date(rep.timestamp).toLocaleDateString('en-NG', {
                                  day: 'numeric',
                                  month: 'short',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                            <p className="text-xs sm:text-sm text-[var(--ink)] font-sans">
                              {rep.message}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 3: PROFILE & DELIVERY COORDINATES */}
          {activeTab === 'profile' && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                const formData = new FormData(e.currentTarget)
                updateProfileMutation.mutate({
                  name: String(formData.get('name') || session.user.name),
                  phone: String(formData.get('phone') || session.user.phone || ''),
                  address: String(formData.get('address') || ''),
                  city: String(formData.get('city') || ''),
                  state: String(formData.get('state') || ''),
                })
              }}
              className="max-w-2xl p-6 sm:p-8 border border-[var(--border-soft)] bg-[var(--card-surface)] space-y-5 rounded-2xl"
            >
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--acc-on-bone)]">
                <ShieldCheck className="h-4 w-4" />
                <span>Saved Checkout Pre-fill Coordinates</span>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-[var(--muted)] mb-1">
                  Full Name
                </label>
                <input
                  name="name"
                  defaultValue={session.user.name}
                  className="w-full h-11 px-3 text-sm bg-transparent border border-[var(--hairline)] text-[var(--ink)]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-[var(--muted)] mb-1">
                    Email (Account ID)
                  </label>
                  <input
                    disabled
                    value={session.user.email}
                    className="w-full h-11 px-3 text-sm bg-[var(--bone-muted)]/50 border border-[var(--hairline)] text-[var(--muted)]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-[var(--muted)] mb-1">
                    Phone Number
                  </label>
                  <input
                    name="phone"
                    defaultValue={session.user.phone || ''}
                    className="w-full h-11 px-3 text-sm bg-transparent border border-[var(--hairline)] text-[var(--ink)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-[var(--muted)] mb-1">
                  Street Address
                </label>
                <input
                  name="address"
                  defaultValue={session.user.address || ''}
                  placeholder="14 Admiralty Way, Lekki Phase 1"
                  className="w-full h-11 px-3 text-sm bg-transparent border border-[var(--hairline)] text-[var(--ink)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-[var(--muted)] mb-1">
                    City
                  </label>
                  <input
                    name="city"
                    defaultValue={session.user.city || 'Lagos'}
                    className="w-full h-11 px-3 text-sm bg-transparent border border-[var(--hairline)] text-[var(--ink)]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-[var(--muted)] mb-1">
                    State
                  </label>
                  <input
                    name="state"
                    defaultValue={session.user.state || 'Lagos'}
                    className="w-full h-11 px-3 text-sm bg-transparent border border-[var(--hairline)] text-[var(--ink)]"
                  />
                </div>
              </div>

              {profileSaved && (
                <p className="text-xs font-mono text-emerald-700">
                  ✓ Collector coordinates updated.
                </p>
              )}

              <Button
                type="submit"
                variant="primary"
                disabled={updateProfileMutation.isPending}
              >
                {updateProfileMutation.isPending ? 'Saving...' : 'Save Coordinates'}
              </Button>
            </form>
          )}
        </div>
      </Pane>
    </div>
  )
}

