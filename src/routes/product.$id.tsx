import React, { useState, useEffect, useRef } from 'react'
import { createFileRoute, Link, notFound, useNavigate } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Minus, Shield, Truck, Heart, Star, ShieldCheck, ArrowRight } from 'lucide-react'
import { Pane } from '@/components/Pane'
import { Tape } from '@/components/Tape'
import { Button } from '@/components/Button'
import { ProductGallery } from '@/components/ProductGallery'
import { ProductVariantSelector } from '@/components/ProductVariantSelector'
import { SizeSelector, SizeCode } from '@/components/SizeSelector'
import { StockIndicator } from '@/components/StockIndicator'
import { AddToCartButton } from '@/components/AddToCartButton'
import { ProductDetails } from '@/components/ProductDetails'
import { ProductCard } from '@/components/ProductCard'
import { api, getCustomerSession } from '@/api/client'
import { formatNaira, formatNairaAria } from '@/lib/money'
import { useBagStore } from '@/features/bag/bagStore'
import { formatAccentText } from '@/components/Mast'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/product/$id')({
  loader: async ({ params }) => {
    const product = await api.getProductBySlug(params.id)
    if (!product) {
      throw notFound()
    }
    return product
  },
  component: ProductPage,
})

function ProductPage() {
  const product = Route.useLoaderData()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const addItem = useBagStore((s) => s.addItem)

  // Do not pre-select size automatically — require deliberate selection
  const [selectedSize, setSelectedSize] = useState<SizeCode | null>(null)
  const [sizeError, setSizeError] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [isAddedFeedback, setIsAddedFeedback] = useState(false)

  // Mobile sticky purchase bar visibility (appears only after main CTA scrolls out of view)
  const purchaseAreaRef = useRef<HTMLDivElement>(null)
  const sizeSectionRef = useRef<HTMLDivElement>(null)
  const [showStickyBar, setShowStickyBar] = useState(false)

  // Review form state
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewTitle, setReviewTitle] = useState('')
  const [reviewComment, setReviewComment] = useState('')
  const [reviewSize, setReviewSize] = useState<SizeCode>('L')
  const [reviewMessage, setReviewMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const customerSession = getCustomerSession()

  // Reset size selection if switching to a different product
  useEffect(() => {
    setSelectedSize(null)
    setSizeError(null)
    setQuantity(1)
    setIsAddedFeedback(false)
  }, [product.id])

  // Observe main Add-to-Cart area + footer so sticky bar never overlaps them
  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return

    let mainPurchaseInView = true
    let footerInView = false

    const syncBar = () => {
      setShowStickyBar(!mainPurchaseInView && !footerInView)
    }

    const purchaseEl = purchaseAreaRef.current
    const footerEl = document.querySelector('footer')

    const purchaseObserver = new IntersectionObserver(
      ([entry]) => {
        mainPurchaseInView = entry.isIntersecting
        syncBar()
      },
      { threshold: 0.1 }
    )

    const footerObserver = new IntersectionObserver(
      ([entry]) => {
        footerInView = entry.isIntersecting
        syncBar()
      },
      { threshold: 0.05 }
    )

    if (purchaseEl) purchaseObserver.observe(purchaseEl)
    if (footerEl) footerObserver.observe(footerEl)

    return () => {
      purchaseObserver.disconnect()
      footerObserver.disconnect()
    }
  }, [product.id])

  const { data: allProducts = [] } = useQuery({
    queryKey: ['products', { published: true }],
    queryFn: () => api.getProducts({ published: true }),
  })

  const { data: reviewsData } = useQuery({
    queryKey: ['product-reviews', product.slug],
    queryFn: () => api.getProductReviews(product.slug),
  })

  const { data: wishlistData } = useQuery({
    queryKey: ['wishlist'],
    queryFn: () => api.getWishlist(),
    enabled: Boolean(customerSession?.authenticated),
  })

  const isSavedInWishlist = Boolean(wishlistData?.productIds?.includes(product.id))

  const toggleWishlistMutation = useMutation({
    mutationFn: () => api.toggleWishlist(product.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] })
    },
  })

  const createReviewMutation = useMutation({
    mutationFn: () =>
      api.createProductReview(product.slug, {
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
        sizePurchased: reviewSize,
      }),
    onSuccess: () => {
      setReviewTitle('')
      setReviewComment('')
      setReviewMessage({ type: 'success', text: 'Your review has been published.' })
      queryClient.invalidateQueries({ queryKey: ['product-reviews', product.slug] })
    },
    onError: (err: Error) => {
      setReviewMessage({ type: 'error', text: err.message })
    },
  })

  const pairedProduct = product.pairId
    ? allProducts.find((p) => p.id === product.pairId)
    : null

  const relatedPieces = allProducts.filter((p) => p.id !== product.id).slice(0, 3)

  const selectedVariant = selectedSize
    ? product.variants.find((v) => v.size === selectedSize) || null
    : null

  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0)
  const isProductOutOfStock = totalStock <= 0
  const maxQty = selectedVariant ? Math.max(1, selectedVariant.stock) : 10

  const handleAddToBag = () => {
    if (!selectedSize) {
      setSizeError('Please select a size before adding to your bag.')
      sizeSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    if (selectedVariant && selectedVariant.stock <= 0) {
      setSizeError(`Size ${selectedSize} is currently out of stock.`)
      return
    }

    setSizeError(null)
    addItem(
      {
        productId: product.id,
        name: product.name,
        colour: product.colour,
        size: selectedSize,
        unitPrice: product.price,
        image: product.images[0],
      },
      quantity
    )
    setIsAddedFeedback(true)
  }

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.blurb,
    brand: {
      '@type': 'Brand',
      name: 'ROF RAGE',
    },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'NGN',
      price: product.price,
      availability: isProductOutOfStock
        ? 'https://schema.org/OutOfStock'
        : 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  }

  return (
    <div className="flex flex-col w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      <Tape
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Shop', href: '/shop' },
          { label: product.name },
        ]}
        rightContent={<span>Piece {String(product.position).padStart(2, '0')} of 05</span>}
      />

      {/* Main Split: Warm Ivory Photography Gallery (6 cols) + Pine Green Product Info (6 cols) */}
      <div className="w-full border-b border-[var(--hairline)] grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT: Product Photography on Warm Ivory */}
        <Pane
          tone="bone"
          className="lg:col-span-6 p-5 sm:p-8 lg:p-12 border-b lg:border-b-0 lg:border-r border-[var(--hairline)]"
        >
          <div className="max-w-xl mx-auto">
            <ProductGallery
              images={product.images}
              productName={product.name}
              colour={product.colour}
              position={product.position}
              zoomOrigin={product.zoomOrigin}
            />
          </div>
        </Pane>

        {/* RIGHT: Product Information & Purchase Controls on Pine Green */}
        <Pane
          tone="ink"
          className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-between"
        >
          <div className="max-w-xl space-y-6">
            {/* Collection Number, Name & Price */}
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <span className="label-caps text-[var(--rof-lavender)]">
                  Collection 01 &bull; Piece {String(product.position).padStart(2, '0')}
                </span>
                {product.isNewArrival && (
                  <span className="px-2 py-0.5 rounded-[2px] bg-[var(--rof-accent-solid)] text-[var(--rof-parchment)] font-mono text-[10px] font-semibold uppercase tracking-[0.08em]">
                    NEW
                  </span>
                )}
              </div>
              <h1 className="font-display text-[clamp(2rem,3vw,2.75rem)] font-medium text-[var(--rof-parchment)] leading-[1.1]">
                {product.name}
              </h1>
              <p
                className="text-2xl font-sans font-semibold text-[var(--rof-accent-on-dark)] pt-1"
                aria-label={formatNairaAria(product.price)}
              >
                {formatNaira(product.price)}
              </p>
            </div>

            {/* Description */}
            <p className="text-[15px] sm:text-base text-[var(--rof-sage)] font-sans leading-relaxed">
              {product.blurb}
            </p>

            {/* Colour / Variant Selector */}
            <div className="py-4 border-t border-b border-[var(--hairline)]">
              <ProductVariantSelector
                currentProduct={product}
                pairedProduct={pairedProduct}
              />
            </div>

            {/* Size Selector & Live Stock Indicator */}
            <div ref={sizeSectionRef} className="space-y-3">
              <SizeSelector
                variants={product.variants}
                selectedSize={selectedSize}
                onSelectSize={(size) => {
                  setSizeError(null)
                  setIsAddedFeedback(false)
                  setSelectedSize(size)
                  const matched = product.variants.find((v) => v.size === size)
                  if (matched && quantity > matched.stock) {
                    setQuantity(Math.max(1, matched.stock))
                  }
                }}
                validationError={sizeError}
              />

              <StockIndicator
                stock={selectedVariant ? selectedVariant.stock : null}
                selectedSize={selectedSize}
              />
            </div>

            {/* Quantity & Primary Purchase CTA */}
            <div ref={purchaseAreaRef} className="space-y-4 pt-2">
              <div className="flex items-center gap-4">
                <div
                  className="inline-flex items-center border border-[var(--hairline)] rounded-[2px]"
                  role="group"
                  aria-label="Quantity"
                >
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="h-12 w-12 flex items-center justify-center text-[var(--rof-ivory)] hover:bg-[var(--surface-tint)] disabled:opacity-35 cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-mono font-medium text-[var(--rof-ivory)]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={quantity >= maxQty}
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    className="h-12 w-12 flex items-center justify-center text-[var(--rof-ivory)] hover:bg-[var(--surface-tint)] disabled:opacity-35 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!customerSession?.authenticated) {
                      navigate({ to: '/account' })
                      return
                    }
                    toggleWishlistMutation.mutate()
                  }}
                  aria-label={isSavedInWishlist ? 'Remove from Wishlist' : 'Save to Wishlist'}
                  aria-pressed={isSavedInWishlist}
                  className={cn(
                    'h-12 px-4 border rounded-[2px] inline-flex items-center gap-2 text-xs font-sans uppercase tracking-[0.06em] cursor-pointer transition-colors',
                    isSavedInWishlist
                      ? 'border-[var(--rof-coral)] text-[var(--rof-coral)]'
                      : 'border-[var(--hairline)] text-[var(--rof-ivory)] hover:border-[var(--rof-coral)] hover:text-[var(--rof-coral)]'
                  )}
                >
                  <Heart className={cn('h-4 w-4', isSavedInWishlist && 'fill-current')} aria-hidden="true" />
                  <span>{isSavedInWishlist ? 'Saved' : 'Save'}</span>
                </button>
              </div>

              <AddToCartButton
                price={product.price}
                quantity={quantity}
                selectedSize={selectedSize}
                isOutOfStock={isProductOutOfStock}
                isAdded={isAddedFeedback}
                onAdd={handleAddToBag}
                onContinueShopping={() => navigate({ to: '/shop' })}
              />
            </div>

            {/* Product Specs */}
            <ProductDetails product={product} />

            {/* Trust Guarantees */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-[var(--rof-sage)]">
              <span className="inline-flex items-center gap-2">
                <Truck className="h-4 w-4 text-[var(--rof-brass)]" aria-hidden="true" />
                <span>Express Nigerian Dispatch</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <Shield className="h-4 w-4 text-[var(--rof-brass)]" aria-hidden="true" />
                <span>7-Day Size Exchange</span>
              </span>
            </div>
          </div>
        </Pane>
      </div>

      {/* Mobile Sticky Purchase Bar (only visible after main Add-to-Cart scrolls out of view) */}
      {showStickyBar && (
        <div
          data-tone="ink"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--rof-pine-deep)] border-t border-[var(--rof-brass)]/50 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-4"
        >
          <div className="min-w-0">
            <span className="text-xs font-mono text-[var(--rof-sage)] block truncate">
              {selectedSize ? `Size ${selectedSize}` : 'Select a size'}
            </span>
            <span className="text-base font-sans font-semibold text-[var(--rof-ivory)]">
              {formatNaira(product.price)}
            </span>
          </div>

          <Button
            variant="accent"
            size="md"
            onClick={handleAddToBag}
            disabled={isProductOutOfStock}
            className="shrink-0"
          >
            {selectedSize ? 'Add to Bag' : 'Choose Size'}
          </Button>
        </div>
      )}

      {/* Collector Reviews Section (Warm Ivory) */}
      <Pane tone="bone" className="w-full py-14 px-5 md:px-8 border-b border-[var(--hairline)]">
        <div className="mx-auto max-w-[var(--max-content)] grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="label-caps text-[var(--rof-pine)]">Collector Notes</span>
              <h2 className="font-display text-3xl text-[var(--rof-charcoal)] mt-2">
                {formatAccentText('Piece *Reviews*')}
              </h2>
              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center gap-1 text-[var(--rof-brass)]">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={cn(
                        'h-4 w-4',
                        n <= Math.round(reviewsData?.summary?.averageRating || product.ratingAverage || 5)
                          ? 'fill-current'
                          : 'opacity-30'
                      )}
                    />
                  ))}
                </div>
                <span className="text-sm font-mono font-semibold text-[var(--rof-charcoal)]">
                  {(reviewsData?.summary?.averageRating || product.ratingAverage || 5).toFixed(1)} / 5.0
                </span>
                <span className="text-xs text-[var(--muted)] font-mono">
                  ({reviewsData?.summary?.totalReviews ?? product.reviewCount ?? 0} reviews)
                </span>
              </div>
            </div>

            {customerSession?.authenticated ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!reviewComment.trim()) return
                  createReviewMutation.mutate()
                }}
                className="p-6 border border-[var(--hairline)] bg-[var(--rof-ivory-soft)] space-y-4 rounded-[4px]"
              >
                <h3 className="font-display text-xl font-medium text-[var(--rof-charcoal)]">
                  Leave a Collector Review
                </h3>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase text-[var(--muted)]">Rating</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        aria-label={`Rate ${star} stars`}
                        onClick={() => setReviewRating(star)}
                        className="p-1.5 text-[var(--rof-brass)] cursor-pointer"
                      >
                        <Star
                          className={cn(
                            'h-5 w-5',
                            star <= reviewRating ? 'fill-current' : 'opacity-30'
                          )}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-mono uppercase text-[var(--muted)] mb-1.5">
                    Size Acquired
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(['S', 'M', 'L', 'XL', 'XXL'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setReviewSize(sz)}
                        className={cn(
                          'min-h-[36px] px-3 text-xs font-mono border rounded-xl cursor-pointer transition-colors',
                          reviewSize === sz
                            ? 'bg-[#2B3BFF] text-[#F4F4F0] border-[#2B3BFF] font-semibold'
                            : 'bg-[var(--card-subtle)] border-[var(--border-strong)] text-[var(--text-primary)] hover:border-[#2B3BFF]'
                        )}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="review-title" className="block text-xs font-mono uppercase text-[var(--text-muted)] mb-1">
                    Headline
                  </label>
                  <input
                    id="review-title"
                    type="text"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="Heavyweight drape & crisp print"
                    className="w-full h-11 px-3 text-sm bg-[var(--card-subtle)] border border-[var(--border-strong)] rounded-xl text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70"
                  />
                </div>

                <div>
                  <label htmlFor="review-notes" className="block text-xs font-mono uppercase text-[var(--text-muted)] mb-1">
                    Review Notes *
                  </label>
                  <textarea
                    id="review-notes"
                    rows={3}
                    required
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share your thoughts on fabric weight, fit, and print..."
                    className="w-full p-3 text-sm bg-[var(--card-subtle)] border border-[var(--border-strong)] rounded-xl text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70"
                  />
                </div>

                {reviewMessage && (
                  <p
                    role="status"
                    className={cn(
                      'text-xs font-sans font-medium',
                      reviewMessage.type === 'success'
                        ? 'text-[var(--acc-adaptive)]'
                        : 'text-[var(--text-primary)]'
                    )}
                  >
                    {reviewMessage.text}
                  </p>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  loading={createReviewMutation.isPending}
                >
                  Publish Review
                </Button>
              </form>
            ) : (
              <div className="p-6 border border-[var(--hairline)] bg-[var(--rof-ivory-soft)] space-y-3 rounded-[4px]">
                <p className="text-sm text-[var(--rof-charcoal)] font-sans">
                  Sign in to your ROF collector account to leave a verified review.
                </p>
                <Link to="/account">
                  <Button variant="secondary" size="sm">
                    Sign In to Review
                  </Button>
                </Link>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-4">
            {!reviewsData?.items?.length ? (
              <div className="p-10 border border-[var(--hairline)] rounded-[4px] text-center text-xs font-mono uppercase tracking-[0.08em] text-[var(--muted)]">
                Be the first collector to review {product.name}.
              </div>
            ) : (
              reviewsData.items.map((rev) => (
                <div
                  key={rev.id}
                  className="p-6 border border-[var(--hairline)] bg-[var(--rof-ivory-soft)] space-y-3 rounded-[4px]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display font-semibold text-lg text-[var(--rof-charcoal)]">
                        {rev.authorName || (rev as { customerName?: string }).customerName || 'ROF Collector'}
                      </span>
                      {rev.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[var(--rof-pine)] text-[var(--rof-ivory)] text-[10px] font-mono uppercase rounded-[2px]">
                          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                          <span>Verified</span>
                        </span>
                      )}
                      {rev.sizePurchased && (
                        <span className="text-[11px] font-mono text-[var(--muted)] border border-[var(--hairline)] px-2 py-0.5 rounded-[2px]">
                          Size {rev.sizePurchased}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-mono text-[var(--muted)]">
                      {new Date(rev.createdAt).toLocaleDateString('en-NG', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-[var(--rof-brass)]">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={cn('h-3.5 w-3.5', s <= rev.rating ? 'fill-current' : 'opacity-25')}
                      />
                    ))}
                  </div>

                  {rev.title && (
                    <h4 className="font-sans font-semibold text-sm text-[var(--rof-charcoal)]">
                      {rev.title}
                    </h4>
                  )}
                  <p className="text-sm text-[var(--muted)] font-sans leading-relaxed">
                    {rev.comment}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </Pane>

      {/* Related Pieces (Pine Green) */}
      {relatedPieces.length > 0 && (
        <Pane tone="ink" className="w-full py-14 px-5 md:px-8">
          <div className="mx-auto max-w-[var(--max-content)]">
            <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-4 mb-8">
              <h2 className="font-display text-3xl sm:text-4xl text-[var(--rof-ivory)]">
                {formatAccentText('More from *Collection 01*')}
              </h2>
              <Link
                to="/shop"
                className="text-xs font-sans font-medium uppercase tracking-[0.06em] text-[var(--rof-terracotta-light)] hover:underline inline-flex items-center gap-1.5"
              >
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedPieces.map((p, idx) => (
                <ProductCard key={p.id} product={p} idx={idx} />
              ))}
            </div>
          </div>
        </Pane>
      )}
    </div>
  )
}
