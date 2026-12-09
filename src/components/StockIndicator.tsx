import React from 'react'
import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface StockIndicatorProps {
  stock: number | null
  selectedSize?: string | null
  lowStockThreshold?: number
  className?: string
}

/**
 * StockIndicator
 * Strictly connected to backend variant stock rules (no fabricated scarcity).
 * Uses icon + text label in addition to colour for WCAG 2.2 AA compliance.
 */
export const StockIndicator: React.FC<StockIndicatorProps> = ({
  stock,
  selectedSize,
  lowStockThreshold = 5,
  className,
}) => {
  if (selectedSize === null || selectedSize === undefined || stock === null) {
    return (
      <div className={cn('flex items-center gap-2 text-xs font-mono text-[var(--muted)]', className)}>
        <span>Select a size to verify live studio stock</span>
      </div>
    )
  }

  if (stock <= 0) {
    return (
      <div
        role="status"
        className={cn(
          'inline-flex items-center gap-2 text-xs font-mono text-[var(--rof-coral)] font-medium',
          className
        )}
      >
        <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Out of stock in size {selectedSize}</span>
      </div>
    )
  }

  if (stock <= lowStockThreshold) {
    return (
      <div
        role="status"
        className={cn(
          'inline-flex items-center gap-2 px-2.5 py-1 rounded-[2px] bg-[var(--rof-coral)]/15 border border-[var(--rof-coral)]/60 text-xs font-mono text-[var(--fg)]',
          className
        )}
      >
        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[var(--rof-coral)]" aria-hidden="true" />
        <span>
          Low stock: {stock} {stock === 1 ? 'piece' : 'pieces'} left in size {selectedSize}
        </span>
      </div>
    )
  }

  return (
    <div
      role="status"
      className={cn(
        'inline-flex items-center gap-2 text-xs font-mono text-[var(--fg)]',
        className
      )}
    >
      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--acc)]" aria-hidden="true" />
      <span>
        In stock ({stock} available in size {selectedSize})
      </span>
    </div>
  )
}
