import React from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, RefreshCw } from 'lucide-react'
import { CollectionHero } from '@/components/CollectionHero'
import { Ticker } from '@/components/Ticker'
import { EditorialSection } from '@/components/EditorialSection'
import { ProductCard } from '@/components/ProductCard'
import { BrandStorySection } from '@/components/BrandStorySection'
import { ShippingSelector } from '@/components/ShippingSelector'
import { Pane } from '@/components/Pane'
import { Button } from '@/components/Button'
import { api } from '@/api/client'
import { initialContentConfig, type ContentConfig } from '@/content/config'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products', { published: true }],
    queryFn: () => api.getProducts({ published: true }),
  })

  const { data: content } = useQuery({
    queryKey: ['content'],
    queryFn: () => api.getContent<ContentConfig>(),
  })

  const { data: categories = [] } = useQuery({
    queryKey: ['categories', { activeOnly: true }],
    queryFn: () => api.getCategories(true),
  })

  return (
    <div className="flex flex-col w-full overflow-x-clip">
      {/* 1. COLLECTION 01 HERO */}
      <CollectionHero />

      {/* 2. EDITORIAL BRAND & GARMENT CAROUSEL STRIP */}
      <Ticker items={content?.hero?.tickerItems} products={products} />

      {/* 3. COLLECTION 01 — FIVE PIECES SHOWCASE (Dull White #F4F4F0 + Cobalt #1F3BFF Accent) */}
      <EditorialSection
        id="collection-chapters"
        tone="bone"
        eyebrow="Collection 01"
        heading="Five essential pieces"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-4 mb-8">
          <p className="text-sm sm:text-base text-[var(--muted)] font-sans max-w-xl">
            Every garment is cut from heavyweight 320 GSM combed cotton and finished with original ROF RAGE screenprints.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-xs font-sans font-semibold uppercase tracking-[0.08em] text-[var(--rof-accent-on-light)] hover:underline underline-offset-4 shrink-0 py-2"
          >
            <span>Open Full Shop</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="aspect-[4/4.25] bg-[var(--card-subtle)] rounded-2xl"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5">
            {products.map((product, idx) => (
              <ProductCard key={product.id} product={product} idx={idx} showBlurb />
            ))}
          </div>
        )}

        {/* Optional Capsule Links when backend returns active capsules */}
        {categories.length > 0 && (
          <div className="mt-12 pt-8 border-t border-[var(--hairline)]">
            <div className="flex items-center justify-between gap-4 mb-5">
              <span className="label-caps text-[var(--rof-accent-on-light)]">Shop by Capsule</span>
              <Link
                to="/categories"
                className="text-xs font-sans font-medium text-[var(--rof-ink)] hover:text-[var(--rof-accent-on-light)] hover:underline underline-offset-4"
              >
                All Capsules &rarr;
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to="/categories/$slug"
                  params={{ slug: cat.slug }}
                  data-tone="bone"
                  className="group px-4 py-3.5 bg-[var(--card-subtle)]/80 hover:bg-[#2B3BFF]/10 text-[var(--text-primary)] rounded-2xl flex items-center justify-between gap-4 transition-colors"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)] block">
                      {cat.productCount || 0} Pieces
                    </span>
                    <h3 className="font-display text-lg font-semibold text-[var(--text-primary)] group-hover:text-[var(--acc-adaptive)] truncate mt-0.5">
                      {cat.name}
                    </h3>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[var(--acc-adaptive)] shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        )}
      </EditorialSection>

      {/* 4. EDITORIAL BRAND STORY */}
      <BrandStorySection />

      {/* 5. DELIVERY & EXCHANGES (Compact, clear, actionable) */}
      <section
        aria-label="Shipping and exchanges"
        className="w-full grid grid-cols-1 lg:grid-cols-12 border-b border-[var(--hairline)]"
      >
        {/* Delivery & Shipping (7 cols on Warm Ivory) */}
        <Pane
          tone="bone"
          className="lg:col-span-7 p-8 sm:p-12 border-b lg:border-b-0 lg:border-r border-[var(--hairline)]"
        >
          <ShippingSelector />
        </Pane>

        {/* Compact Exchanges & Returns Block (5 cols on Pine Green) */}
        <Pane
          tone="ink"
          className="lg:col-span-5 p-8 sm:p-12 flex flex-col justify-between gap-6"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <RefreshCw className="h-5 w-5 text-[var(--rof-brass)]" aria-hidden="true" />
              <h3 className="font-display text-2xl sm:text-3xl font-medium text-[var(--rof-ivory)]">
                Exchanges &amp; Returns
              </h3>
            </div>

            <p className="text-sm text-[var(--rof-sage)] font-sans leading-relaxed">
              {initialContentConfig.delivery.exchangePolicy.value}
            </p>

            <ul className="space-y-2 text-xs font-sans text-[var(--rof-ivory)]/90 border-t border-[var(--hairline)] pt-4">
              <li>&bull; 7-day exchange window from delivery</li>
              <li>&bull; Unworn, unwashed garments with original hangtags attached</li>
              <li>&bull; Returned in original protective ROF packaging</li>
              <li>&bull; Initiate via email ({initialContentConfig.contact.email.value}) or Contact page</li>
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/help"
              hash="returns"
              className="inline-flex items-center gap-2 text-xs font-sans font-medium uppercase tracking-[0.06em] text-[var(--rof-terracotta-light)] hover:underline underline-offset-4 py-1"
            >
              <span>Complete Exchange Policy</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link to="/help" hash="size-guide">
              <Button variant="secondary" size="sm">
                Size Guide
              </Button>
            </Link>
          </div>
        </Pane>
      </section>
    </div>
  )
}
