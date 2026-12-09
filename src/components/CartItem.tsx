import React from 'react'
import { Plus, Minus, Trash2 } from 'lucide-react'
import { BagItem } from '@/features/bag/bagStore'
import { formatNaira } from '@/lib/money'

export interface CartItemProps {
  item: BagItem
  onUpdateQty: (productId: string, size: string, nextQty: number) => void
  onRemove: (productId: string, size: string) => void
}

/**
 * CartItem
 * Displays real product thumbnail, name, selected colour, selected size,
 * quantity controls (>= 44px touch targets), unit price, line total, and remove action.
 */
export const CartItem: React.FC<CartItemProps> = ({
  item,
  onUpdateQty,
  onRemove,
}) => {
  const lineTotal = item.unitPrice * item.qty

  return (
    <div className="py-4 first:pt-0 flex gap-4 items-start">
      {/* Real Product Thumbnail */}
      <div className="h-20 w-20 shrink-0 bg-[var(--rof-ivory)] border border-[var(--hairline)] rounded-[4px] flex items-center justify-center p-1.5 overflow-hidden">
        <img
          src={item.image || '/images/destined-cards-green.webp'}
          alt={`${item.name} in ${item.colour}`}
          width={80}
          height={80}
          className="w-full h-full object-contain"
        />
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <h4 className="font-display text-lg font-medium text-[var(--rof-ivory)] leading-snug truncate">
          {item.name}
        </h4>
        <p className="text-xs font-sans text-[var(--rof-sage)] mt-0.5">
          {item.colour} &bull; Size {item.size}
        </p>
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-xs font-mono text-[var(--rof-sage)]">
            {formatNaira(item.unitPrice)} each
          </span>
          <span className="text-sm font-sans font-semibold text-[var(--rof-ivory)]">
            {formatNaira(lineTotal)}
          </span>
        </div>

        {/* Quantity Controls & Remove */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <div
            className="inline-flex items-center border border-[var(--hairline)] rounded-[2px]"
            role="group"
            aria-label={`Quantity for ${item.name} size ${item.size}`}
          >
            <button
              type="button"
              aria-label={`Decrease quantity of ${item.name}`}
              onClick={() => onUpdateQty(item.productId, item.size, item.qty - 1)}
              className="h-11 w-11 flex items-center justify-center text-[var(--rof-ivory)] hover:bg-[var(--surface-tint)] cursor-pointer transition-colors"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="w-8 text-center text-xs font-mono font-medium text-[var(--rof-ivory)]">
              {item.qty}
            </span>
            <button
              type="button"
              aria-label={`Increase quantity of ${item.name}`}
              onClick={() => onUpdateQty(item.productId, item.size, item.qty + 1)}
              className="h-11 w-11 flex items-center justify-center text-[var(--rof-ivory)] hover:bg-[var(--surface-tint)] cursor-pointer transition-colors"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            aria-label={`Remove ${item.name} size ${item.size} from bag`}
            onClick={() => onRemove(item.productId, item.size)}
            className="h-11 px-2.5 inline-flex items-center gap-1.5 text-xs font-sans text-[var(--rof-sage)] hover:text-[var(--rof-brass)] transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Remove</span>
          </button>
        </div>
      </div>
    </div>
  )
}
