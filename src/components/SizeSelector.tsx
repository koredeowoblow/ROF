import React, { useState } from 'react'
import { Ruler, AlertCircle } from 'lucide-react'
import { Variant } from '@/api/types'
import { SizeGuide } from './SizeGuide'
import { DiamondMark } from './Logo'
import { cn } from '@/lib/utils'

export type SizeCode = Variant['size']

export interface SizeSelectorProps {
  variants: Variant[]
  selectedSize: SizeCode | null
  onSelectSize: (size: SizeCode) => void
  validationError?: string | null
  className?: string
}

/**
 * SizeSelector
 * - Does not auto-select a size on initial render unless controlled by parent
 * - Clearly distinguishes unavailable sizes (strikethrough + Sold out label)
 * - Displays accessible validation message when no size is selected
 * - Includes an accessible Size Guide modal trigger
 */
export const SizeSelector: React.FC<SizeSelectorProps> = ({
  variants,
  selectedSize,
  onSelectSize,
  validationError,
  className,
}) => {
  const [guideOpen, setGuideOpen] = useState(false)

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="label-caps text-[var(--muted)]">
          Select Size {selectedSize ? `— ${selectedSize}` : ''}
        </span>
        <button
          type="button"
          onClick={() => setGuideOpen(true)}
          className="inline-flex items-center gap-1.5 text-xs font-sans font-medium text-[var(--fg)] underline underline-offset-4 hover:opacity-80 cursor-pointer min-h-[36px]"
        >
          <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Size Guide</span>
        </button>
      </div>

      <div
        role="radiogroup"
        aria-label="Garment size"
        aria-invalid={Boolean(validationError) || undefined}
        className="grid grid-cols-5 gap-2"
      >
        {variants.map((variant) => {
          const isOutOfStock = variant.stock <= 0
          const isSelected = selectedSize === variant.size
          const isLow = variant.stock > 0 && variant.stock <= 5

          return (
            <button
              key={variant.size}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-disabled={isOutOfStock}
              aria-label={
                isOutOfStock
                  ? `Size ${variant.size} — Out of stock`
                  : isLow
                  ? `Size ${variant.size} — ${variant.stock} left`
                  : `Size ${variant.size}`
              }
              disabled={isOutOfStock}
              onClick={() => onSelectSize(variant.size)}
              className={cn(
                'relative min-h-[48px] px-2 py-2 flex flex-col items-center justify-center rounded-xl border transition-colors cursor-pointer',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
                isSelected
                  ? 'bg-[var(--fg)] text-[var(--bg)] border-[var(--fg)] font-semibold'
                  : 'bg-[var(--card-subtle)] text-[var(--fg)] border-[var(--border-soft)] hover:border-[var(--acc-adaptive)]',
                isOutOfStock && 'opacity-40 cursor-not-allowed hover:border-[var(--border-soft)]'
              )}
            >
              <span className={cn('text-sm font-sans flex items-center gap-1', isOutOfStock && 'line-through')}>
                <span>{variant.size}</span>
                {isSelected && <DiamondMark size={4} accent filled />}
              </span>
              {isOutOfStock ? (
                <span className="text-[10px] font-mono uppercase tracking-tight text-[var(--rof-coral)]">Out</span>
              ) : isLow ? (
                <span className={cn('text-[10px] font-mono', isSelected ? 'opacity-90' : 'text-[var(--rof-coral)]')}>
                  {variant.stock} left
                </span>
              ) : null}
            </button>
          )
        })}
      </div>

      {validationError && (
        <p
          role="alert"
          className="flex items-center gap-1.5 text-xs font-sans font-medium text-[var(--rof-crimson)] bg-[var(--rof-ivory-soft)]/80 px-3 py-2 border border-[var(--rof-crimson)]/40 rounded-[2px]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{validationError}</span>
        </p>
      )}

      <SizeGuide open={guideOpen} onOpenChange={setGuideOpen} />
    </div>
  )
}
