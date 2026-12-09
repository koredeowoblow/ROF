import React, { useState, useEffect } from 'react'
import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { z } from 'zod'
import { ShieldCheck, CreditCard, Landmark, Truck, ChevronDown, ChevronUp, UserCheck } from 'lucide-react'
import { Pane } from '@/components/Pane'
import { Mast } from '@/components/Mast'
import { Button } from '@/components/Button'
import { useBagStore } from '@/features/bag/bagStore'
import { formatNaira } from '@/lib/money'
import { NIGERIAN_STATES } from '@/lib/states'
import { api, getCustomerSession } from '@/api/client'
import { CustomerInfo, PaymentMethod } from '@/api/types'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/checkout')({
  component: CheckoutPage,
})

const checkoutSchema = z.object({
  name: z.string().min(3, 'Enter your full name'),
  phone: z.string().min(10, 'Enter a valid Nigerian phone number (+234 or 080...)'),
  email: z.string().email('Enter a valid email address'),
  address: z.string().min(5, 'Enter street address'),
  city: z.string().min(2, 'Enter town or city'),
  state: z.string().min(1, 'Select your state'),
  notes: z.string().optional(),
})

const CUSTOMER_SAVED_KEY = 'rof_saved_customer'

function CheckoutPage() {
  const navigate = useNavigate()
  const items = useBagStore((s) => s.items)
  const subtotal = useBagStore((s) => s.subtotal())
  const clearBag = useBagStore((s) => s.clearBag)

  const [formData, setFormData] = useState<CustomerInfo>({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: 'Lagos',
    notes: '',
  })

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('paystack')
  const [discountCode, setDiscountCode] = useState('')
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0)
  const [discountMsg, setDiscountMsg] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false)

  // Optional collector account binding
  const [customerSession, setCustomerSession] = useState(() => getCustomerSession())
  const [showOptionalSignIn, setShowOptionalSignIn] = useState(false)
  const [inlineAuthMode, setInlineAuthMode] = useState<'login' | 'register'>('login')
  const [authPassword, setAuthPassword] = useState('')
  const [authError, setAuthError] = useState<string | null>(null)
  const [authLoading, setAuthLoading] = useState(false)

  useEffect(() => {
    const session = getCustomerSession()
    if (session?.authenticated) {
      setCustomerSession(session)
      setFormData((prev) => ({
        ...prev,
        name: session.user.name || prev.name,
        email: session.user.email || prev.email,
        phone: session.user.phone || prev.phone,
        address: session.user.address || prev.address,
        city: session.user.city || prev.city,
        state: session.user.state || prev.state || 'Lagos',
      }))
      return
    }
    try {
      const saved = localStorage.getItem(CUSTOMER_SAVED_KEY)
      if (saved) {
        setFormData(JSON.parse(saved))
      }
    } catch {
      // ignore storage read errors
    }
  }, [])

  const isLagos = formData.state.toLowerCase().includes('lagos')
  const deliveryFee = isLagos ? 2500 : 4500
  const total = Math.max(0, subtotal + deliveryFee - appliedDiscount)

  // Keep payment method valid if user switches out of Lagos
  useEffect(() => {
    if (!isLagos && paymentMethod === 'delivery') {
      setPaymentMethod('paystack')
    }
  }, [isLagos, paymentMethod])

  const validateField = (field: keyof CustomerInfo, value: string) => {
    const fieldSchema = checkoutSchema.shape[field]
    const parsed = fieldSchema.safeParse(value)
    setErrors((prev) => {
      const next = { ...prev }
      if (parsed.success) {
        delete next[field]
      } else {
        next[field] = parsed.error.errors[0]?.message || 'Invalid value'
      }
      return next
    })
  }

  const handleApplyDiscount = async () => {
    const code = discountCode.trim().toUpperCase()
    if (!code) return
    try {
      const res = await api.validateDiscount(code, subtotal)
      if (res.valid) {
        setAppliedDiscount(res.discountAmount)
        setDiscountMsg(res.message || `${formatNaira(res.discountAmount)} discount applied.`)
      } else {
        setAppliedDiscount(0)
        setDiscountMsg(res.message || 'Invalid or ineligible discount code.')
      }
    } catch (err: any) {
      setAppliedDiscount(0)
      setDiscountMsg(err?.message || 'Invalid discount code.')
    }
  }

  const handleInlineAuth = async () => {
    setAuthError(null)
    if (!formData.email || !authPassword) {
      setAuthError('Enter your email and password.')
      return
    }
    setAuthLoading(true)
    try {
      const nextSession =
        inlineAuthMode === 'login'
          ? await api.loginCustomer(formData.email, authPassword)
          : await api.registerCustomer({
              name: formData.name || 'ROF Collector',
              email: formData.email,
              phone: formData.phone || '08000000000',
              password: authPassword,
              address: formData.address,
              city: formData.city,
              state: formData.state,
            })
      setCustomerSession(nextSession)
      setFormData((prev) => ({
        ...prev,
        name: nextSession.user.name || prev.name,
        email: nextSession.user.email || prev.email,
        phone: nextSession.user.phone || prev.phone,
        address: nextSession.user.address || prev.address,
        city: nextSession.user.city || prev.city,
        state: nextSession.user.state || prev.state || 'Lagos',
      }))
    } catch (err: any) {
      setAuthError(err?.message || 'Authentication failed.')
    } finally {
      setAuthLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError(null)

    if (items.length === 0) {
      setSubmitError('Your bag is empty. Add a piece before checking out.')
      return
    }

    const result = checkoutSchema.safeParse(formData)
    if (!result.success) {
      const fieldErrors: Record<string, string> = {}
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0].toString()] = err.message
        }
      })
      setErrors(fieldErrors)
      return
    }

    setErrors({})
    setIsSubmitting(true)

    try {
      localStorage.setItem(CUSTOMER_SAVED_KEY, JSON.stringify(formData))

      const paymentRef = `ROF-PAY-${Date.now()}`
      const newOrder = await api.createOrder({
        customer: formData,
        items,
        subtotal,
        fee: deliveryFee,
        discount: appliedDiscount,
        discountCode: appliedDiscount > 0 ? discountCode.trim().toUpperCase() : undefined,
        total,
        payment: {
          method: paymentMethod,
          status: 'pending',
          reference: paymentRef,
        },
        notes: formData.notes,
      })

      const paymentInit = await api.initializePayment(newOrder.id, paymentMethod)
      if (
        ['paystack', 'stripe', 'flutterwave'].includes(paymentMethod) &&
        paymentInit?.reference
      ) {
        await api.verifyPayment(paymentInit.reference)
      }

      clearBag()
      navigate({ to: '/order/$id', params: { id: newOrder.id } })
    } catch (err: any) {
      setSubmitError(err?.message || 'Could not complete order. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const inputClass = (hasError?: boolean) =>
    cn(
      'w-full h-12 px-4 text-sm sm:text-base font-sans bg-[var(--rof-ivory-soft)] border rounded-[2px] text-[var(--rof-charcoal)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--rof-pine)] transition-colors',
      hasError ? 'border-[var(--rof-crimson)]' : 'border-[var(--hairline)]'
    )

  return (
    <div className="flex flex-col w-full">
      <Mast
        badge="Direct Checkout"
        title="Check*out*"
        lead="Enter your delivery coordinates and select a payment method. All totals are shown in Nigerian Naira prior to confirmation."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Shop', href: '/shop' },
          { label: 'Checkout' },
        ]}
      />

      <div className="w-full border-b border-[var(--hairline)] grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT: Customer & Delivery Form on Warm Ivory */}
        <Pane
          tone="bone"
          className="lg:col-span-7 p-6 sm:p-10 lg:p-14 border-b lg:border-b-0 lg:border-r border-[var(--hairline)]"
        >
          <form onSubmit={handleSubmit} noValidate className="max-w-xl mx-auto space-y-8">
            {/* Optional Account Status / Binding */}
            <div className="p-4 border border-[var(--hairline)] bg-[var(--rof-ivory-soft)] rounded-[4px]">
              {customerSession?.authenticated ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <UserCheck className="h-4 w-4 text-[var(--rof-pine)] shrink-0" aria-hidden="true" />
                    <div className="text-xs font-sans">
                      <p className="font-semibold text-[var(--rof-charcoal)]">
                        Signed in as {customerSession.user.name}
                      </p>
                      <p className="text-[var(--muted)]">
                        Order will sync automatically to your account.
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/account"
                    className="text-xs font-sans font-medium text-[var(--rof-pine)] underline underline-offset-4 shrink-0"
                  >
                    Account
                  </Link>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-sans text-[var(--rof-charcoal)]">
                      Checking out as guest. Have an account?
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowOptionalSignIn((v) => !v)}
                      className="text-xs font-sans font-semibold text-[var(--rof-pine)] underline underline-offset-4 cursor-pointer"
                    >
                      {showOptionalSignIn ? 'Hide Sign In' : 'Sign In (Optional)'}
                    </button>
                  </div>

                  {showOptionalSignIn && (
                    <div className="mt-4 pt-4 border-t border-[var(--hairline)] space-y-3">
                      <div className="flex gap-2 text-xs font-mono">
                        <button
                          type="button"
                          onClick={() => setInlineAuthMode('login')}
                          className={cn(
                            'px-3 py-1.5 border rounded-[2px] cursor-pointer',
                            inlineAuthMode === 'login'
                              ? 'bg-[var(--rof-pine)] text-[var(--rof-ivory)] border-[var(--rof-pine)]'
                              : 'border-[var(--hairline)] text-[var(--muted)]'
                          )}
                        >
                          Sign In
                        </button>
                        <button
                          type="button"
                          onClick={() => setInlineAuthMode('register')}
                          className={cn(
                            'px-3 py-1.5 border rounded-[2px] cursor-pointer',
                            inlineAuthMode === 'register'
                              ? 'bg-[var(--rof-pine)] text-[var(--rof-ivory)] border-[var(--rof-pine)]'
                              : 'border-[var(--hairline)] text-[var(--muted)]'
                          )}
                        >
                          Create Account
                        </button>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="Email address"
                          className="flex-1 h-11 px-3 text-sm bg-[var(--rof-ivory)] border border-[var(--hairline)] rounded-[2px] text-[var(--rof-charcoal)]"
                        />
                        <input
                          type="password"
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          placeholder="Password"
                          className="flex-1 h-11 px-3 text-sm bg-[var(--rof-ivory)] border border-[var(--hairline)] rounded-[2px] text-[var(--rof-charcoal)]"
                        />
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          loading={authLoading}
                          onClick={handleInlineAuth}
                        >
                          {inlineAuthMode === 'login' ? 'Sign In' : 'Save'}
                        </Button>
                      </div>
                      {authError && (
                        <p role="alert" className="text-xs font-sans text-[var(--rof-crimson)]">
                          {authError}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Step 1: Contact & Delivery Address */}
            <fieldset className="space-y-4">
              <legend className="w-full pb-2 mb-4 border-b border-[var(--hairline)] flex items-center justify-between">
                <span className="label-caps text-[var(--rof-pine)]">01. Contact &amp; Delivery Address</span>
              </legend>

              <div>
                <label htmlFor="checkout-name" className="block text-xs font-mono uppercase tracking-[0.06em] text-[var(--rof-charcoal)] mb-1.5">
                  Full Name *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  maxLength={100}
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'checkout-name-error' : undefined}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  onBlur={(e) => validateField('name', e.target.value)}
                  placeholder="e.g. Babatunde Adeleke"
                  className={inputClass(Boolean(errors.name))}
                />
                {errors.name && (
                  <p id="checkout-name-error" role="alert" className="mt-1.5 text-xs font-sans text-[var(--rof-crimson)]">
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="checkout-phone" className="block text-xs font-mono uppercase tracking-[0.06em] text-[var(--rof-charcoal)] mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    maxLength={25}
                    inputMode="tel"
                    autoComplete="tel"
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'checkout-phone-error' : undefined}
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    onBlur={(e) => validateField('phone', e.target.value)}
                    placeholder="e.g. +234 802 345 6789"
                    className={inputClass(Boolean(errors.phone))}
                  />
                  {errors.phone && (
                    <p id="checkout-phone-error" role="alert" className="mt-1.5 text-xs font-sans text-[var(--rof-crimson)]">
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-email" className="block text-xs font-mono uppercase tracking-[0.06em] text-[var(--rof-charcoal)] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    required
                    maxLength={120}
                    inputMode="email"
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'checkout-email-error' : undefined}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    onBlur={(e) => validateField('email', e.target.value)}
                    placeholder="e.g. adeleke@example.ng"
                    className={inputClass(Boolean(errors.email))}
                  />
                  {errors.email && (
                    <p id="checkout-email-error" role="alert" className="mt-1.5 text-xs font-sans text-[var(--rof-crimson)]">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="checkout-address" className="block text-xs font-mono uppercase tracking-[0.06em] text-[var(--rof-charcoal)] mb-1.5">
                  Street Address *
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  required
                  maxLength={200}
                  autoComplete="street-address"
                  aria-invalid={Boolean(errors.address)}
                  aria-describedby={errors.address ? 'checkout-address-error' : undefined}
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  onBlur={(e) => validateField('address', e.target.value)}
                  placeholder="House number, street name, apartment or building"
                  className={inputClass(Boolean(errors.address))}
                />
                {errors.address && (
                  <p id="checkout-address-error" role="alert" className="mt-1.5 text-xs font-sans text-[var(--rof-crimson)]">
                    {errors.address}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="checkout-city" className="block text-xs font-mono uppercase tracking-[0.06em] text-[var(--rof-charcoal)] mb-1.5">
                    City / Area *
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    required
                    maxLength={80}
                    aria-invalid={Boolean(errors.city)}
                    aria-describedby={errors.city ? 'checkout-city-error' : undefined}
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    onBlur={(e) => validateField('city', e.target.value)}
                    placeholder="e.g. Lekki, Ikeja, Garki"
                    className={inputClass(Boolean(errors.city))}
                  />
                  {errors.city && (
                    <p id="checkout-city-error" role="alert" className="mt-1.5 text-xs font-sans text-[var(--rof-crimson)]">
                      {errors.city}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-state" className="block text-xs font-mono uppercase tracking-[0.06em] text-[var(--rof-charcoal)] mb-1.5">
                    State *
                  </label>
                  <select
                    id="checkout-state"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className={cn(inputClass(false), 'cursor-pointer')}
                  >
                    {NIGERIAN_STATES.map((state) => (
                      <option key={state.code} value={state.name}>
                        {state.name} ({state.isLagos ? `Lagos ${formatNaira(2500)}` : `Interstate ${formatNaira(4500)}`})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="checkout-notes" className="block text-xs font-mono uppercase tracking-[0.06em] text-[var(--rof-charcoal)] mb-1.5">
                  Delivery Notes (Optional)
                </label>
                <input
                  id="checkout-notes"
                  type="text"
                  maxLength={250}
                  value={formData.notes || ''}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Gate code, landmark, or courier instructions"
                  className={inputClass(false)}
                />
              </div>
            </fieldset>

            {/* Step 2: Delivery Method Summary */}
            <div className="p-4 border border-[var(--hairline)] bg-[var(--rof-ivory-soft)] rounded-[4px] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Truck className="h-5 w-5 text-[var(--rof-pine)] shrink-0" aria-hidden="true" />
                <div className="text-xs font-sans">
                  <p className="font-semibold text-[var(--rof-charcoal)]">
                    {isLagos ? 'Lagos Express Courier (1–2 business days)' : 'Interstate Express Dispatch (3–5 business days)'}
                  </p>
                  <p className="text-[var(--muted)]">
                    Dispatched from our Lagos studio with SMS tracking.
                  </p>
                </div>
              </div>
              <span className="font-sans font-semibold text-sm text-[var(--rof-pine)] shrink-0">
                {formatNaira(deliveryFee)}
              </span>
            </div>

            {/* Step 3: Payment Method */}
            <fieldset className="space-y-3">
              <legend className="w-full pb-2 mb-3 border-b border-[var(--hairline)]">
                <span className="label-caps text-[var(--rof-pine)]">02. Payment Method</span>
              </legend>

              <div role="radiogroup" aria-label="Payment method" className="space-y-3">
                <label
                  className={cn(
                    'flex items-start gap-4 p-4 border rounded-[4px] cursor-pointer transition-colors',
                    paymentMethod === 'paystack'
                      ? 'border-[var(--rof-pine)] bg-[var(--rof-ivory-soft)]'
                      : 'border-[var(--hairline)] hover:border-[var(--rof-pine)]'
                  )}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="paystack"
                    checked={paymentMethod === 'paystack'}
                    onChange={() => setPaymentMethod('paystack')}
                    className="mt-1 accent-[var(--rof-pine)]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 font-semibold text-sm text-[var(--rof-charcoal)]">
                      <CreditCard className="h-4 w-4 text-[var(--rof-pine)]" aria-hidden="true" />
                      <span>Card / USSD / Bank (Paystack)</span>
                    </div>
                    <p className="text-xs text-[var(--muted)] mt-1 font-sans">
                      Pay online with Mastercard, Visa, Verve, or USSD transfer.
                    </p>
                  </div>
                </label>

                <label
                  className={cn(
                    'flex items-start gap-4 p-4 border rounded-[4px] cursor-pointer transition-colors',
                    paymentMethod === 'bank_transfer'
                      ? 'border-[var(--rof-pine)] bg-[var(--rof-ivory-soft)]'
                      : 'border-[var(--hairline)] hover:border-[var(--rof-pine)]'
                  )}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="bank_transfer"
                    checked={paymentMethod === 'bank_transfer'}
                    onChange={() => setPaymentMethod('bank_transfer')}
                    className="mt-1 accent-[var(--rof-pine)]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 font-semibold text-sm text-[var(--rof-charcoal)]">
                      <Landmark className="h-4 w-4 text-[var(--rof-pine)]" aria-hidden="true" />
                      <span>Direct Studio Bank Transfer</span>
                    </div>
                    <p className="text-xs text-[var(--muted)] mt-1 font-sans">
                      Receive official ROF account details immediately upon order confirmation.
                    </p>
                  </div>
                </label>

                <label
                  className={cn(
                    'flex items-start gap-4 p-4 border rounded-[4px] transition-colors',
                    !isLagos
                      ? 'opacity-45 cursor-not-allowed border-[var(--hairline)]'
                      : paymentMethod === 'delivery'
                      ? 'border-[var(--rof-pine)] bg-[var(--rof-ivory-soft)] cursor-pointer'
                      : 'border-[var(--hairline)] hover:border-[var(--rof-pine)] cursor-pointer'
                  )}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="delivery"
                    disabled={!isLagos}
                    checked={paymentMethod === 'delivery'}
                    onChange={() => isLagos && setPaymentMethod('delivery')}
                    className="mt-1 accent-[var(--rof-pine)]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 font-semibold text-sm text-[var(--rof-charcoal)]">
                      <Truck className="h-4 w-4 text-[var(--rof-pine)]" aria-hidden="true" />
                      <span>Pay on Delivery</span>
                      {!isLagos && (
                        <span className="text-[11px] font-mono text-[var(--muted)]">(Lagos Only)</span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--muted)] mt-1 font-sans">
                      Available within Lagos via POS or transfer upon courier arrival.
                    </p>
                  </div>
                </label>
              </div>
            </fieldset>

            {submitError && (
              <p
                role="alert"
                className="p-3 border border-[var(--rof-crimson)]/40 bg-[var(--rof-ivory-soft)] text-xs font-sans text-[var(--rof-crimson)] rounded-[2px]"
              >
                {submitError}
              </p>
            )}

            <div className="pt-2 space-y-3">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                withArrow
                loading={isSubmitting}
                disabled={items.length === 0}
              >
                {isSubmitting ? 'Confirming Order' : `Place Order — ${formatNaira(total)}`}
              </Button>
              <p className="text-center text-xs text-[var(--muted)] font-sans flex items-center justify-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[var(--rof-pine)]" aria-hidden="true" />
                <span>Packaged with original ROF tags and protective sleeve</span>
              </p>
            </div>
          </form>
        </Pane>

        {/* RIGHT: Order Summary on Pine Green */}
        <Pane tone="ink" className="lg:col-span-5 p-6 sm:p-10 lg:p-14">
          <div className="lg:sticky lg:top-24 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--hairline)]">
              <h2 className="font-display text-2xl text-[var(--rof-ivory)]">Order Summary</h2>
              <span className="text-xs font-mono text-[var(--rof-sage)]">
                {items.length} {items.length === 1 ? 'item' : 'items'}
              </span>
            </div>

            {/* Mobile toggle */}
            <div className="lg:hidden flex items-center justify-between py-2 border-b border-[var(--hairline)]">
              <button
                type="button"
                onClick={() => setMobileSummaryOpen(!mobileSummaryOpen)}
                className="min-h-[44px] text-xs font-mono uppercase tracking-[0.06em] text-[var(--rof-ivory)] flex items-center gap-2 cursor-pointer"
              >
                <span>{mobileSummaryOpen ? 'Hide items' : 'Show items'}</span>
                {mobileSummaryOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
              <span className="font-sans font-semibold text-base text-[var(--rof-ivory)]">
                {formatNaira(total)}
              </span>
            </div>

            {items.length === 0 ? (
              <div className="py-6 space-y-3 text-sm text-[var(--rof-sage)]">
                <p>Your bag is currently empty.</p>
                <Link to="/shop" className="text-[var(--rof-brass)] hover:underline inline-block">
                  Return to Shop &rarr;
                </Link>
              </div>
            ) : (
              <div className={cn('space-y-4', mobileSummaryOpen ? 'block' : 'hidden lg:block')}>
                {items.map((item) => (
                  <div
                    key={`${item.productId}-${item.size}`}
                    className="flex items-center justify-between gap-3 text-sm font-sans"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-12 w-12 shrink-0 bg-[var(--rof-ivory)] border border-[var(--hairline)] rounded-[2px] p-1 flex items-center justify-center">
                        <img
                          src={item.image || '/images/destined-cards-green.webp'}
                          alt=""
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-display text-base text-[var(--rof-ivory)] truncate">
                          {item.name}
                        </p>
                        <p className="text-[var(--rof-sage)] text-xs">
                          {item.colour} &bull; Size {item.size} &times; {item.qty}
                        </p>
                      </div>
                    </div>
                    <span className="text-[var(--rof-ivory)] font-medium shrink-0">
                      {formatNaira(item.unitPrice * item.qty)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Discount Code */}
            <div className="pt-4 border-t border-[var(--hairline)]">
              <label htmlFor="checkout-discount" className="label-caps text-[var(--rof-sage)] block mb-2">
                Discount Code
              </label>
              <div className="flex gap-2">
                <input
                  id="checkout-discount"
                  type="text"
                  placeholder="Enter code"
                  value={discountCode}
                  onChange={(e) => setDiscountCode(e.target.value)}
                  className="flex-1 h-11 px-3 text-xs font-mono bg-[var(--rof-pine-deep)] border border-[var(--hairline)] rounded-[2px] text-[var(--rof-ivory)] uppercase placeholder:text-[var(--rof-sage)]/70 focus:outline-none focus:border-[var(--rof-brass)]"
                />
                <Button type="button" variant="secondary" size="sm" onClick={handleApplyDiscount}>
                  Apply
                </Button>
              </div>
              {discountMsg && (
                <p
                  role="status"
                  className={cn(
                    'mt-2 text-xs font-sans',
                    appliedDiscount > 0 ? 'text-[var(--rof-brass)]' : 'text-[var(--rof-sage)]'
                  )}
                >
                  {discountMsg}
                </p>
              )}
            </div>

            {/* Totals Breakdown */}
            <div className="pt-4 border-t border-[var(--hairline)] space-y-2.5 text-sm font-sans">
              <div className="flex justify-between text-[var(--rof-sage)]">
                <span>Subtotal</span>
                <span className="text-[var(--rof-ivory)]">{formatNaira(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[var(--rof-sage)]">
                <span>Shipping ({isLagos ? 'Lagos Express' : 'Interstate'})</span>
                <span className="text-[var(--rof-ivory)]">{formatNaira(deliveryFee)}</span>
              </div>
              {appliedDiscount > 0 && (
                <div className="flex justify-between text-[var(--rof-brass)]">
                  <span>Discount</span>
                  <span>-{formatNaira(appliedDiscount)}</span>
                </div>
              )}
              <div className="pt-3 border-t border-[var(--hairline)] flex justify-between items-baseline">
                <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--rof-ivory)]">
                  Total Due
                </span>
                <span className="text-2xl font-display font-semibold text-[var(--rof-ivory)]">
                  {formatNaira(total)}
                </span>
              </div>
            </div>
          </div>
        </Pane>
      </div>
    </div>
  )
}
