import React from 'react'
import { useNavigate } from '@tanstack/react-router'
import { RotateCcw } from 'lucide-react'
import { Sheet } from '@/components/Sheet'
import { Button } from '@/components/Button'
import { CartItem } from '@/components/CartItem'
import { DiamondMark } from '@/components/Logo'
import { useBagStore } from '@/features/bag/bagStore'
import { formatNaira } from '@/lib/money'

/**
 * ShoppingBag
 * Slide-over shopping bag drawer displaying real thumbnails, colour, size,
 * quantity controls, subtotal, undo removal, and direct checkout.
 */
export const ShoppingBag: React.FC = () => {
  const isOpen = useBagStore((s) => s.isOpen)
  const setIsOpen = useBagStore((s) => s.setIsOpen)
  const items = useBagStore((s) => s.items)
  const removeItem = useBagStore((s) => s.removeItem)
  const updateQty = useBagStore((s) => s.updateQty)
  const undoRemove = useBagStore((s) => s.undoRemove)
  const lastRemoved = useBagStore((s) => s.lastRemoved)
  const subtotal = useBagStore((s) => s.subtotal())
  const totalPieces = useBagStore((s) => s.totalPieces())
  const navigate = useNavigate()

  const handleCheckout = () => {
    setIsOpen(false)
    navigate({ to: '/checkout' })
  }

  return (
    <Sheet
      open={isOpen}
      onOpenChange={setIsOpen}
      title={
        <span className="flex items-center gap-2">
          <span>Your Bag</span>
          <span className="text-xs text-[var(--rof-sage)] font-mono">
            ({totalPieces} {totalPieces === 1 ? 'piece' : 'pieces'})
          </span>
        </span>
      }
      description="Selected garments ready for checkout"
    >
      <div className="flex flex-col h-full justify-between">
        <div>
          {lastRemoved && (
            <div
              role="status"
              className="mb-4 flex items-center justify-between bg-[#2B3BFF]/15 text-[#F4F4F0] border border-[#2B3BFF]/45 p-3 rounded-xl text-xs font-sans"
            >
              <span>Removed {lastRemoved.item.name}</span>
              <button
                type="button"
                onClick={undoRemove}
                className="inline-flex items-center gap-1.5 font-semibold text-[#8DA2FF] hover:text-[#F4F4F0] hover:underline cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Undo</span>
              </button>
            </div>
          )}

          {items.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <DiamondMark size={14} accent filled className="opacity-60 mx-auto" />
              <p className="font-display text-3xl text-[var(--rof-ivory)]">Your bag is empty.</p>
              <p className="text-sm text-[var(--rof-sage)] font-sans max-w-xs mx-auto">
                Explore Collection 01 to select your garment and size.
              </p>
              <div className="pt-2">
                <Button
                  variant="accent"
                  withArrow
                  onClick={() => {
                    setIsOpen(false)
                    navigate({ to: '/shop' })
                  }}
                >
                  Shop the Collection
                </Button>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-[var(--hairline)]">
              {items.map((item) => (
                <CartItem
                  key={`${item.productId}-${item.size}`}
                  item={item}
                  onUpdateQty={updateQty}
                  onRemove={removeItem}
                />
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="mt-6 border-t border-[var(--hairline)] pt-5 space-y-4">
            <div className="space-y-2 text-xs font-sans">
              <div className="flex justify-between text-[var(--rof-sage)]">
                <span>Subtotal</span>
                <span className="text-[var(--rof-ivory)] font-medium">{formatNaira(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[var(--rof-sage)] gap-4">
                <span>Delivery</span>
                <span className="text-right">
                  Lagos {formatNaira(2500)} / Interstate {formatNaira(4500)}
                </span>
              </div>
            </div>

            <div className="border-t border-[var(--hairline)] pt-3 flex justify-between items-baseline">
              <span className="text-xs font-mono uppercase tracking-[0.08em] text-[var(--rof-ivory)]">
                Subtotal
              </span>
              <span className="text-2xl font-display font-semibold text-[var(--rof-ivory)]">
                {formatNaira(subtotal)}
              </span>
            </div>

            <Button
              variant="accent"
              fullWidth
              size="lg"
              withArrow
              onClick={handleCheckout}
            >
              Proceed to Checkout
            </Button>
          </div>
        )}
      </div>
    </Sheet>
  )
}
