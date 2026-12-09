import React from 'react'
import { Check, ArrowRight } from 'lucide-react'
import { useNavigate } from '@tanstack/react-router'
import { Button } from './Button'
import { formatNaira } from '@/lib/money'

export interface AddToCartButtonProps {
  price: number
  quantity: number
  selectedSize: string | null
  isOutOfStock: boolean
  isAdded: boolean
  onAdd: () => void
  onContinueShopping?: () => void
  className?: string
}

/**
 * AddToCartButton
 * Primary purchase action on Product Detail Page.
 * Displays confirmation with direct "Proceed to Checkout" and "Continue Shopping" options after adding.
 */
export const AddToCartButton: React.FC<AddToCartButtonProps> = ({
  price,
  quantity,
  selectedSize,
  isOutOfStock,
  isAdded,
  onAdd,
  onContinueShopping,
  className,
}) => {
  const navigate = useNavigate()

  return (
    <div className={className}>
      <Button
        variant="primary"
        size="lg"
        fullWidth
        withArrow={!isAdded && !isOutOfStock}
        disabled={isOutOfStock}
        onClick={onAdd}
      >
        {isOutOfStock ? (
          'Out of Stock'
        ) : isAdded ? (
          <span className="inline-flex items-center gap-2">
            <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            <span>Added to Bag</span>
          </span>
        ) : selectedSize ? (
          `Add to Bag — ${formatNaira(price * quantity)}`
        ) : (
          `Add to Bag — ${formatNaira(price * quantity)}`
        )}
      </Button>

      {isAdded && (
        <div
          role="status"
          className="mt-3 p-3 border border-[var(--hairline)] bg-[var(--surface-tint)] rounded-[2px] flex flex-wrap items-center justify-between gap-2 text-xs font-sans"
        >
          <span className="text-[var(--fg)] font-medium">
            Added size {selectedSize} to your shopping bag.
          </span>
          <div className="flex items-center gap-3">
            {onContinueShopping && (
              <button
                type="button"
                onClick={onContinueShopping}
                className="text-[var(--muted)] hover:text-[var(--fg)] underline underline-offset-4 cursor-pointer"
              >
                Continue shopping
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate({ to: '/checkout' })}
              className="inline-flex items-center gap-1 font-semibold text-[var(--fg)] hover:underline underline-offset-4 cursor-pointer"
            >
              <span>Checkout</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
