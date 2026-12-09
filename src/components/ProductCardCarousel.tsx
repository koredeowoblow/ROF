import React, { useState, useRef } from 'react'
import { Link } from '@tanstack/react-router'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Product } from '@/api/types'
import { Button } from './Button'
import { SizeSelector, SizeCode } from './SizeSelector'
import { StockIndicator } from './StockIndicator'
import { useBagStore } from '@/features/bag/bagStore'
import { formatNaira } from '@/lib/money'
import { cn } from '@/lib/utils'

export interface ProductCardCarouselProps {
  products: Product[]
}

/**
 * ProductCardCarousel
 * Clean, keyboard- and touch-accessible lookbook carousel preserving the playing-card
 * editorial silhouette without cramped accordion spines or hardcoded stock.
 */
export const ProductCardCarousel: React.FC<ProductCardCarouselProps> = ({ products }) => {
  const [activeIndex, setActiveIndex] = useState(0)
  const [selectedSizes, setSelectedSizes] = useState<Record<string, SizeCode | null>>({})
  const [sizeError, setSizeError] = useState<string | null>(null)
  const [addedId, setAddedId] = useState<string | null>(null)
  const addItem = useBagStore((s) => s.addItem)
  const touchStartX = useRef<number | null>(null)

  if (!products.length) return null

  const activeProduct = products[activeIndex] || products[0]
  const activeSize = selectedSizes[activeProduct.id] ?? null
  const activeVariant = activeSize
    ? activeProduct.variants.find((v) => v.size === activeSize)
    : null

  const handlePrev = () => {
    setSizeError(null)
    setActiveIndex((prev) => (prev - 1 + products.length) % products.length)
  }

  const handleNext = () => {
    setSizeError(null)
    setActiveIndex((prev) => (prev + 1) % products.length)
  }

  const handleAdd = () => {
    if (!activeSize) {
      setSizeError('Please select a size before adding to your bag.')
      return
    }
    setSizeError(null)
    addItem({
      productId: activeProduct.id,
      name: activeProduct.name,
      colour: activeProduct.colour,
      size: activeSize,
      unitPrice: activeProduct.price,
      image: activeProduct.images[0],
    })
    setAddedId(activeProduct.id)
    setTimeout(() => {
      setAddedId((prev) => (prev === activeProduct.id ? null : prev))
    }, 1800)
  }

  return (
    <div
      className="w-full space-y-6"
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return
        const diff = touchStartX.current - e.changedTouches[0].clientX
        if (Math.abs(diff) > 45) {
          if (diff > 0) handleNext()
          else handlePrev()
        }
        touchStartX.current = null
      }}
    >
      {/* Active Playing-Card Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 border border-[var(--hairline)] rounded-[4px] overflow-hidden bg-[var(--rof-ivory)]">
        {/* Left: Product Image */}
        <div className="lg:col-span-6 bg-[var(--rof-ivory-soft)] p-8 sm:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[var(--hairline)]">
          <div className="flex items-center justify-between font-mono text-xs text-[var(--rof-pine)]">
            <span>LOOK {String(activeProduct.position).padStart(2, '0')} OF {String(products.length).padStart(2, '0')}</span>
            <span>{activeProduct.colour}</span>
          </div>

          <Link
            to="/product/$id"
            params={{ id: activeProduct.slug }}
            className="my-6 aspect-[4/5] max-h-[420px] w-full flex items-center justify-center"
          >
            <img
              src={activeProduct.images[0]}
              alt={`${activeProduct.name} in ${activeProduct.colour}`}
              className="w-full h-full object-contain"
            />
          </Link>

          <div className="flex items-center justify-between text-xs font-mono text-[var(--muted)]">
            <span>320 GSM Combed Cotton</span>
            <span>Collection 01</span>
          </div>
        </div>

        {/* Right: Product Info & Quick Purchase */}
        <div data-tone="bone" className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <span className="label-caps text-[var(--rof-pine)]">
              Piece {String(activeProduct.position).padStart(2, '0')}
            </span>
            <h3 className="font-display text-3xl sm:text-4xl font-medium text-[var(--rof-charcoal)] leading-tight">
              {activeProduct.name}
            </h3>
            <p className="text-2xl font-sans font-semibold text-[var(--rof-charcoal)]">
              {formatNaira(activeProduct.price)}
            </p>
            <p className="text-sm text-[var(--muted)] font-sans leading-relaxed">
              {activeProduct.blurb}
            </p>

            <div className="pt-2 space-y-3">
              <SizeSelector
                variants={activeProduct.variants}
                selectedSize={activeSize}
                onSelectSize={(size) => {
                  setSizeError(null)
                  setSelectedSizes((prev) => ({ ...prev, [activeProduct.id]: size }))
                }}
                validationError={sizeError}
              />
              <StockIndicator
                stock={activeVariant ? activeVariant.stock : null}
                selectedSize={activeSize}
              />
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[var(--hairline)]">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              withArrow={addedId !== activeProduct.id}
              onClick={handleAdd}
            >
              {addedId === activeProduct.id ? 'Added to Bag' : 'Add to Bag'}
            </Button>

            <Link
              to="/product/$id"
              params={{ id: activeProduct.slug }}
              className="w-full min-h-[44px] inline-flex items-center justify-center text-xs font-sans font-medium uppercase tracking-[0.06em] text-[var(--rof-pine)] hover:underline underline-offset-4"
            >
              View Full Product Details &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Navigation Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={handlePrev}
          className="min-h-[44px] px-4 inline-flex items-center gap-1.5 border border-[var(--hairline)] hover:border-[var(--rof-pine)] rounded-[2px] text-xs font-mono uppercase text-[var(--rof-charcoal)] cursor-pointer transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Previous</span>
        </button>

        <div className="flex items-center gap-2" role="tablist" aria-label="Select look">
          {products.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              aria-label={`View ${p.name}`}
              onClick={() => {
                setSizeError(null)
                setActiveIndex(idx)
              }}
              className={cn(
                'h-11 min-w-[44px] px-3 font-mono text-xs border rounded-[2px] cursor-pointer transition-colors',
                idx === activeIndex
                  ? 'bg-[var(--rof-pine)] text-[var(--rof-ivory)] border-[var(--rof-pine)] font-semibold'
                  : 'border-[var(--hairline)] text-[var(--muted)] hover:border-[var(--rof-pine)]'
              )}
            >
              {String(idx + 1).padStart(2, '0')}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleNext}
          className="min-h-[44px] px-4 inline-flex items-center gap-1.5 border border-[var(--hairline)] hover:border-[var(--rof-pine)] rounded-[2px] text-xs font-mono uppercase text-[var(--rof-charcoal)] cursor-pointer transition-colors"
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
