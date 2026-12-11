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
        <span className="label-caps text-[var(--text-muted)]">
          Select Size {selectedSize ? `— ${selectedSize}` : ''}
        </span>
        <button
          type="button"
          onClick={() => setGuideOpen(true)}
          className="inline-flex items-center gap-1.5 text-xs font-sans font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--acc-adaptive)] cursor-pointer min-h-[36px] transition-colors"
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
                'relative min-h-[48px] px-2 py-2 flex flex-col items-center justify-center rounded-xl border transition-all cursor-pointer',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
                isSelected
                  ? 'bg-[#2B3BFF] text-[#F4F4F0] border-[#2B3BFF] font-bold shadow-[0_10px_22px_-6px_rgba(43,59,255,0.45)]'
                  : 'bg-[var(--card-subtle)] text-[var(--text-primary)] border-[var(--border-strong)] hover:border-[#2B3BFF] hover:bg-[var(--card-hover)]',
                isOutOfStock && 'opacity-40 cursor-not-allowed hover:border-[var(--border-strong)] hover:bg-[var(--card-subtle)]'
              )}
            >
              <span className={cn('text-sm font-sans flex items-center gap-1', isOutOfStock && 'line-through')}>
                <span>{variant.size}</span>
                {isSelected && <DiamondMark size={4} className="text-[#F4F4F0]" filled />}
              </span>
              {isOutOfStock ? (
                <span className={cn('text-[10px] font-mono uppercase tracking-tight', isSelected ? 'text-[#F4F4F0]/90' : 'text-[var(--text-muted)]')}>
                  Out
                </span>
              ) : isLow ? (
                <span className={cn('text-[10px] font-mono font-semibold', isSelected ? 'text-[#F4F4F0]/90' : 'text-[var(--acc-adaptive)]')}>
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
          className="flex items-center gap-1.5 text-xs font-sans font-medium text-[var(--acc-adaptive)] bg-[#2B3BFF]/10 px-3 py-2 border border-[#2B3BFF]/40 rounded-xl"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{validationError}</span>
        </p>
      )}

      <SizeGuide open={guideOpen} onOpenChange={setGuideOpen} />
    </div>
  )
}
