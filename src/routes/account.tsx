import React, { useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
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
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Shield,
} from 'lucide-react'
import { Pane } from '@/components/Pane'
import { Mast } from '@/components/Mast'
import { Button } from '@/components/Button'
import { api, getCustomerSession } from '@/api/client'
import { isAdminRole } from '@/api/types'
import { formatNaira } from '@/lib/money'

export const Route = createFileRoute('/account')({
  component: CustomerAccountPage,
})

function CustomerAccountPage() {
  const navigate = useNavigate()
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
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('Lagos')
  const [stateName, setStateName] = useState('Lagos')
  const [authError, setAuthError] = useState<string | null>(null)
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

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError(null)

    const trimmedEmail = email.trim().toLowerCase()
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setAuthError('Please enter a valid email address.')
      return
    }
    if (!password) {
      setAuthError('Please enter your password.')
      return
    }
    if (authMode === 'register') {
      if (name.trim().length < 2) {
        setAuthError('Please enter your full name.')
        return
      }
      if (password.length < 6) {
        setAuthError('Password must be at least 6 characters.')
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
      setAuthError(err?.message || 'Authentication failed. Please check your credentials.')
    } finally {
      setAuthLoading(false)
    }
  }

  const handleLogout = async () => {
    await api.logoutCustomer()
    setSession(null)
    queryClient.clear()
  }

  if (!session?.authenticated) {
    return (
      <div className="flex flex-col w-full">
        <Mast
          badge="Account Portal"
          title={authMode === 'login' ? 'Account *Sign In*' : 'Create *Account*'}
          lead="Sign in with your email and password to view your order dispatches, saved pieces, and account ledger."
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Account', href: '/account' },
          ]}
        />

        <Pane tone="bone" className="min-h-[75vh] py-12 px-4 md:px-8 flex items-start justify-center">
          <div className="w-full max-w-lg border border-[var(--border-soft)] bg-[var(--card-surface)] p-6 sm:p-10 shadow-xl rounded-2xl">
            {/* Mode Switcher */}
            <div className="grid grid-cols-2 border border-[var(--border-soft)] rounded-xl p-1 mb-8 bg-[var(--card-subtle)]">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login')
                  setAuthError(null)
                }}
                className={`py-2.5 rounded-lg text-xs font-mono uppercase tracking-widest transition-colors cursor-pointer ${
                  authMode === 'login'
                    ? 'bg-[#2B3BFF] text-[#F4F4F0] font-bold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register')
                  setAuthError(null)
                }}
                className={`py-2.5 rounded-lg text-xs font-mono uppercase tracking-widest transition-colors cursor-pointer ${
                  authMode === 'register'
                    ? 'bg-[#2B3BFF] text-[#F4F4F0] font-bold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} noValidate className="space-y-4">
              {authMode === 'register' && (
                <>
                  <div>
                    <label
                      htmlFor="account-full-name"
                      className="block text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1"
                    >
                      Full Name *
                    </label>
                    <input
                      id="account-full-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Chidi Okonkwo"
                      className="w-full h-11 px-3 rounded-xl text-sm bg-[var(--card-subtle)] border border-[var(--border-soft)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--acc-adaptive)]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="account-phone"
                      className="block text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1"
                    >
                      Nigerian Phone Number *
                    </label>
                    <input
                      id="account-phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0803 123 4567"
                      className="w-full h-11 px-3 rounded-xl text-sm bg-[var(--card-subtle)] border border-[var(--border-soft)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--acc-adaptive)]"
                    />
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="account-email"
                  className="block text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1"
                >
                  Email Address *
                </label>
                <input
                  id="account-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-11 px-3 rounded-xl text-sm bg-[var(--card-subtle)] border border-[var(--border-soft)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--acc-adaptive)]"
                />
              </div>

              <div>
                <label
                  htmlFor="account-password"
                  className="block text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1"
                >
                  Password *
                </label>
                <div className="relative">
                  <input
                    id="account-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full h-11 pl-3 pr-11 rounded-xl text-sm bg-[var(--card-subtle)] border border-[var(--border-soft)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--acc-adaptive)]"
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

              {authMode === 'register' && (
                <div className="pt-2 space-y-4 border-t border-[var(--border-soft)]">
                  <div>
                    <label
                      htmlFor="account-address"
                      className="block text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1"
                    >
                      Default Delivery Street Address (Optional)
                    </label>
                    <input
                      id="account-address"
                      type="text"
                      autoComplete="street-address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="14 Admiralty Way, Lekki Phase 1"
                      className="w-full h-11 px-3 rounded-xl text-sm bg-[var(--card-subtle)] border border-[var(--border-soft)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--acc-adaptive)]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="account-city"
                        className="block text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1"
                      >
                        City
                      </label>
                      <input
                        id="account-city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl text-sm bg-[var(--card-subtle)] border border-[var(--border-soft)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--acc-adaptive)]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="account-state"
                        className="block text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1"
                      >
                        State
                      </label>
                      <input
                        id="account-state"
                        type="text"
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl text-sm bg-[var(--card-subtle)] border border-[var(--border-soft)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--acc-adaptive)]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {authError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl border border-[#2B3BFF]/40 bg-[#2B3BFF]/10 text-xs text-[var(--acc-adaptive)] font-mono"
                >
                  {authError}
                </div>
              )}

              <Button type="submit" variant="primary" fullWidth size="lg" loading={authLoading}>
                {authLoading
                  ? 'Signing In...'
                  : authMode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
              </Button>
            </form>
          </div>
        </Pane>
      </div>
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

