import React from 'react'
import { Link } from '@tanstack/react-router'
import { Check } from 'lucide-react'
import { Product } from '@/api/types'
import { cn } from '@/lib/utils'

export interface ProductVariantSelectorProps {
  currentProduct: Product
  pairedProduct?: Product | null
  className?: string
}

/**
 * ProductVariantSelector
 * Displays active colourway swatch and links cleanly to paired colourway if available.
 */
export const ProductVariantSelector: React.FC<ProductVariantSelectorProps> = ({
  currentProduct,
  pairedProduct,
  className,
}) => {
  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center justify-between text-xs font-sans">
        <span className="label-caps text-[var(--muted)]">Colourway</span>
        <span className="font-medium text-[var(--fg)]">{currentProduct.colour}</span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {/* Active Swatch */}
        <div
          aria-label={`Selected colour: ${currentProduct.colour}`}
          className="inline-flex items-center gap-2.5 px-3 py-2 min-h-[44px] border-2 border-[var(--fg)] rounded-[2px]"
        >
          <span
            className="h-5 w-5 border border-[var(--hairline)] rounded-[2px] shrink-0"
            style={{ backgroundColor: currentProduct.swatch }}
          />
          <span className="text-xs font-sans font-medium text-[var(--fg)]">
            {currentProduct.colour}
          </span>
          <Check className="h-3.5 w-3.5 text-[var(--acc)]" aria-hidden="true" />
        </div>

        {/* Paired Alternate Colourway */}
        {pairedProduct && (
          <Link
            to="/product/$id"
            params={{ id: pairedProduct.slug }}
            className="inline-flex items-center gap-2.5 px-3 py-2 min-h-[44px] border border-[var(--hairline)] hover:border-[var(--fg)] rounded-[2px] transition-colors"
          >
            <span
              className="h-5 w-5 border border-[var(--hairline)] rounded-[2px] shrink-0"
              style={{ backgroundColor: pairedProduct.swatch }}
            />
            <span className="text-xs font-sans text-[var(--muted)] hover:text-[var(--fg)]">
              {pairedProduct.colour}
            </span>
          </Link>
        )}
      </div>
    </div>
  )
}
