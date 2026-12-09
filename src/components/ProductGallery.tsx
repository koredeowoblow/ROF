import React, { useState, useRef } from 'react'
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface ProductGalleryProps {
  images: string[]
  productName: string
  colour: string
  position?: number
  zoomOrigin?: string
  className?: string
}

/**
 * ProductGallery
 * - Consistent neutral photography surface
 * - Swipeable on mobile + keyboard accessible prev/next indicators
 * - Print detail zoom toggle
 */
export const ProductGallery: React.FC<ProductGalleryProps> = ({
  images,
  productName,
  colour,
  position,
  zoomOrigin = '50% 42%',
  className,
}) => {
  const safeImages = images.length > 0 ? images : ['/images/destined-cards-green.webp']
  // Always provide a primary full view and at least a print detail view
  const [activeIndex, setActiveIndex] = useState(0)
  const [isZoomed, setIsZoomed] = useState(false)
  const touchStartX = useRef<number | null>(null)

  const currentSrc = safeImages[activeIndex] || safeImages[0]
  const hasMultiple = safeImages.length > 1

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + safeImages.length) % safeImages.length)
  }

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % safeImages.length)
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || !hasMultiple) return
    const diff = touchStartX.current - e.changedTouches[0].clientX
    if (Math.abs(diff) > 40) {
      if (diff > 0) handleNext()
      else handlePrev()
    }
    touchStartX.current = null
  }

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {/* Primary Image Stage */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative aspect-[4/5] w-full bg-[var(--rof-ivory-soft)] border border-[var(--hairline)] rounded-[4px] flex items-center justify-center p-6 sm:p-10 overflow-hidden"
      >
        {position !== undefined && (
          <span className="absolute top-4 left-4 z-10 font-mono text-xs uppercase tracking-[0.08em] text-[var(--rof-pine)] bg-[var(--rof-ivory)]/90 px-2.5 py-1 border border-[var(--hairline)] rounded-[2px]">
            Piece {String(position).padStart(2, '0')}
          </span>
        )}

        <button
          type="button"
          onClick={() => setIsZoomed((z) => !z)}
          aria-label={isZoomed ? 'Reset image zoom' : 'Zoom in on garment print'}
          aria-pressed={isZoomed}
          className="absolute top-4 right-4 z-10 h-11 px-3 inline-flex items-center gap-1.5 bg-[var(--rof-ivory)]/95 border border-[var(--hairline)] hover:border-[var(--rof-pine)] rounded-[2px] text-xs font-mono text-[var(--rof-pine)] cursor-pointer transition-colors"
        >
          {isZoomed ? (
            <>
              <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </>
          ) : (
            <>
              <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Detail</span>
            </>
          )}
        </button>

        <img
          src={currentSrc}
          alt={`${productName} in ${colour} — view ${activeIndex + 1}`}
          width={640}
          height={800}
          loading="eager"
          decoding="async"
          style={{ transformOrigin: zoomOrigin }}
          className={cn(
            'w-full h-full object-contain transition-transform duration-300 ease-out select-none',
            isZoomed ? 'scale-[1.45]' : 'scale-100'
          )}
        />

        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous product image"
              className="absolute left-3 top-1/2 -translate-y-1/2 h-11 w-11 flex items-center justify-center bg-[var(--rof-ivory)]/90 border border-[var(--hairline)] hover:border-[var(--rof-pine)] rounded-[2px] text-[var(--rof-pine)] cursor-pointer transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next product image"
              className="absolute right-3 top-1/2 -translate-y-1/2 h-11 w-11 flex items-center justify-center bg-[var(--rof-ivory)]/90 border border-[var(--hairline)] hover:border-[var(--rof-pine)] rounded-[2px] text-[var(--rof-pine)] cursor-pointer transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Image Navigation Indicators & Thumbnails */}
      <div className="flex items-center justify-between gap-4">
        {hasMultiple ? (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {safeImages.map((src, idx) => {
              const active = idx === activeIndex
              return (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx)
                    setIsZoomed(false)
                  }}
                  aria-label={`View image ${idx + 1} of ${safeImages.length}`}
                  aria-pressed={active}
                  className={cn(
                    'h-16 w-14 p-1 bg-[var(--rof-ivory-soft)] border rounded-[2px] cursor-pointer transition-colors shrink-0',
                    active ? 'border-[var(--rof-pine)] ring-1 ring-[var(--rof-pine)]' : 'border-[var(--hairline)] hover:border-[var(--rof-pine)]/60'
                  )}
                >
                  <img src={src} alt="" className="w-full h-full object-contain" />
                </button>
              )
            })}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsZoomed(false)}
              className={cn(
                'min-h-[44px] px-3 text-xs font-mono uppercase tracking-[0.06em] border rounded-[2px] cursor-pointer transition-colors',
                !isZoomed
                  ? 'bg-[var(--rof-pine)] text-[var(--rof-ivory)] border-[var(--rof-pine)]'
                  : 'bg-transparent text-[var(--rof-charcoal)] border-[var(--hairline)]'
              )}
            >
              Full Garment
            </button>
            <button
              type="button"
              onClick={() => setIsZoomed(true)}
              className={cn(
                'min-h-[44px] px-3 text-xs font-mono uppercase tracking-[0.06em] border rounded-[2px] cursor-pointer transition-colors',
                isZoomed
                  ? 'bg-[var(--rof-pine)] text-[var(--rof-ivory)] border-[var(--rof-pine)]'
                  : 'bg-transparent text-[var(--rof-charcoal)] border-[var(--hairline)]'
              )}
            >
              Print Detail
            </button>
          </div>
        )}

        <span className="text-xs font-mono text-[var(--muted)] shrink-0">
          {activeIndex + 1} / {safeImages.length}
        </span>
      </div>
    </div>
  )
}
