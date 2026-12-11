import React, { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Logo, DiamondMark } from './Logo'
import { Button } from './Button'
import { api } from '@/api/client'
import { initialContentConfig } from '@/content/config'

/**
 * SiteFooter
 * Structured Pine Green footer with ROF RAGE logo, brand statement, shop links,
 * brand story, shipping & exchange policies, contact information, social links,
 * newsletter signup, and copyright notice.
 */
export const SiteFooter: React.FC = React.memo(() => {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const { contact } = initialContentConfig
  const year = new Date().getFullYear()

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !email.includes('@')) return

    setStatus('loading')
    try {
      await api.joinNewsletter(email)
      setStatus('success')
      setEmail('')
    } catch {
      setStatus('error')
    }
  }

  return (
    <footer
      data-tone="ink"
      className="relative w-full border-t border-[var(--hairline)] bg-[var(--rof-pine)] text-[var(--rof-ivory)] content-visibility-auto"
    >
      <div className="mx-auto max-w-[var(--max-content)] px-4 sm:px-6 lg:px-8 pt-12 md:pt-16 pb-10">
        {/* Top Row: Brand Statement & Private List */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start pb-10 border-b border-[var(--hairline)]">
          <div className="lg:col-span-6 space-y-3">
            <span className="label-caps text-[var(--rof-terracotta-light)]">Private Access</span>
            <h2 className="font-display text-3xl sm:text-4xl text-[var(--rof-ivory)] leading-[1.15]">
              First call on new drops and <span className="italic text-[var(--rof-terracotta)]">restocks.</span>
            </h2>
            <p className="text-sm text-[var(--rof-sage)] max-w-md font-sans">
              Receive dispatch updates on upcoming collections and studio releases from Lagos.
            </p>
          </div>

          <div className="lg:col-span-6">
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Email address for release updates
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                inputMode="email"
                autoComplete="email"
                className="min-h-[46px] flex-1 px-4 text-sm font-sans bg-[var(--rof-pine-deep)] border border-[var(--hairline)] rounded-xl text-[var(--rof-ivory)] placeholder:text-[var(--rof-sage)]/75 focus:outline-none focus:border-[var(--rof-brass)] transition-colors"
              />
              <Button type="submit" variant="accent" loading={status === 'loading'}>
                {status === 'loading' ? 'Joining' : 'Subscribe'}
              </Button>
            </form>

            {status === 'success' && (
              <p role="status" className="mt-2.5 text-xs text-[var(--rof-ivory)] flex items-center gap-2 font-sans">
                <DiamondMark size={7} accent filled />
                <span>You are on the list. Destined for riches.</span>
              </p>
            )}
            {status === 'error' && (
              <p role="alert" className="mt-2.5 text-xs text-[var(--rof-brass)] font-sans">
                Unable to subscribe right now. Please try again.
              </p>
            )}
          </div>
        </div>

        {/* Structured Navigation Grid */}
        <div className="py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 text-sm font-sans">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" aria-label="Roof of Fame (ROF RAGE) Home" className="inline-flex items-center gap-3">
              <Logo size="sm" />
              <div className="flex flex-col">
                <span className="font-display text-lg font-semibold tracking-[0.04em] text-[var(--rof-ivory)] leading-tight">
                  Roof of Fame
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--rof-sage)]">
                  (ROF RAGE)
                </span>
              </div>
            </Link>
            <p className="font-display italic text-lg text-[var(--rof-terracotta-light)]">
              Destined for riches.
            </p>
            <p className="text-xs text-[var(--rof-sage)] leading-relaxed max-w-xs">
              Modern luxury streetwear shaped in Lagos, Nigeria. Engineered from 320GSM combed cotton for ambition, discipline, and distinction.
            </p>
          </div>

          {/* Shop Links */}
          <div className="lg:col-span-2">
            <h3 className="label-caps text-[var(--rof-ivory)] mb-4">Shop</h3>
            <ul className="space-y-2.5 text-xs text-[var(--rof-sage)]">
              <li>
                <Link to="/shop" className="hover:text-[var(--rof-ivory)] transition-colors py-1 inline-block">
                  Collection 01
                </Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-[var(--rof-ivory)] transition-colors py-1 inline-block">
                  Capsules
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-[var(--rof-ivory)] transition-colors py-1 inline-block">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-[var(--rof-ivory)] transition-colors py-1 inline-block">
                  Customer Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Brand & Policies */}
          <div className="lg:col-span-3">
            <h3 className="label-caps text-[var(--rof-ivory)] mb-4">Brand &amp; Policies</h3>
            <ul className="space-y-2.5 text-xs text-[var(--rof-sage)]">
              <li>
                <Link to="/story" className="hover:text-[var(--rof-ivory)] transition-colors py-1 inline-block">
                  Brand Story
                </Link>
              </li>
              <li>
                <Link to="/help" hash="delivery" className="hover:text-[var(--rof-ivory)] transition-colors py-1 inline-block">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link to="/help" hash="returns" className="hover:text-[var(--rof-ivory)] transition-colors py-1 inline-block">
                  Exchange Policy
                </Link>
              </li>
              <li>
                <Link to="/help" hash="size-guide" className="hover:text-[var(--rof-ivory)] transition-colors py-1 inline-block">
                  Size Guide
                </Link>
              </li>
              <li>
                <Link to="/legal" className="hover:text-[var(--rof-ivory)] transition-colors py-1 inline-block">
                  Privacy &amp; Terms
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Social */}
          <div className="lg:col-span-3">
            <h3 className="label-caps text-[var(--rof-ivory)] mb-4">Contact</h3>
            <ul className="space-y-2.5 text-xs text-[var(--rof-sage)]">
              <li>
                <a href={`mailto:${contact.email.value}`} className="hover:text-[var(--rof-ivory)] transition-colors">
                  {contact.email.value}
                </a>
              </li>
              <li>
                <a href={`tel:${contact.phone.value}`} className="hover:text-[var(--rof-ivory)] transition-colors">
                  {contact.phone.value}
                </a>
              </li>
              <li>Instagram: {contact.instagram.value}</li>
              <li>{contact.location.value}</li>
              <li className="pt-1 flex items-center gap-4">
                <Link to="/track" className="text-[var(--rof-terracotta-light)] hover:underline">
                  Track Order
                </Link>
                <Link to="/contact" className="text-[var(--rof-terracotta-light)] hover:underline">
                  Send Inquiry
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Accepted Channels */}
        <div className="pt-8 border-t border-[var(--hairline)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[var(--rof-sage)]">
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
            <span>&copy; {year} Roof of Fame (ROF RAGE)</span>
            <span aria-hidden="true">&bull;</span>
            <span>All rights reserved</span>
            <span aria-hidden="true">&bull;</span>
            <Link to="/admin/login" className="hover:text-[var(--rof-ivory)] transition-colors">
              Admin Studio
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em]">
            <span>Payments:</span>
            <span className="px-2.5 py-0.5 border border-[var(--hairline)] rounded-full text-[var(--rof-ivory)]">
              Paystack
            </span>
            <span className="px-2.5 py-0.5 border border-[var(--hairline)] rounded-full text-[var(--rof-ivory)]">
              Bank Transfer
            </span>
            <span className="px-2.5 py-0.5 border border-[var(--hairline)] rounded-full text-[var(--rof-ivory)]">
              Lagos Delivery
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
})

SiteFooter.displayName = 'SiteFooter'

export const Footer = SiteFooter
