import React, { useState, useEffect } from 'react'
import { Link } from '@tanstack/react-router'
import { Heart } from 'lucide-react'
import { Product } from '@/api/types'
import { api, getCustomerSession } from '@/api/client'
import { formatNaira, formatNairaAria } from '@/lib/money'
import { cn } from '@/lib/utils'

const LOCAL_WISHLIST_KEY = 'rof_local_wishlist'

function getLocalWishlistIds(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(LOCAL_WISHLIST_KEY)
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}

function setLocalWishlistIds(ids: string[]): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(LOCAL_WISHLIST_KEY, JSON.stringify(ids))
    window.dispatchEvent(new Event('rof:wishlist-change'))
  } catch {
    // ignore storage errors
  }
}

export interface ProductCardProps {
  product: Product
  idx?: number
  showRating?: boolean
  showBlurb?: boolean
}

/**
 * ProductCard
 * Consistent 4:5 image ratio, neutral photography backdrop,
 * product name, price, colour swatch, optional collection label,
 * stock availability cue, and direct View Details link.
 */
export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  showBlurb = false,
}) => {
  const [imgLoaded, setImgLoaded] = useState(false)
  const [isWishlisted, setIsWishlisted] = useState<boolean>(() =>
    getLocalWishlistIds().includes(product.id)
  )

  useEffect(() => {
    const syncWishlist = () => {
      setIsWishlisted(getLocalWishlistIds().includes(product.id))
    }
    window.addEventListener('rof:wishlist-change', syncWishlist)
    window.addEventListener('storage', syncWishlist)
    return () => {
      window.removeEventListener('rof:wishlist-change', syncWishlist)
      window.removeEventListener('storage', syncWishlist)
    }
  }, [product.id])

  const primaryImage = product.images[0] || '/images/destined-cards-green.webp'
  const totalStock = product.variants?.reduce((sum, v) => sum + v.stock, 0) ?? 0
  const isOutOfStock = totalStock <= 0
  const hasCrimsonPrint =
    product.slug.includes('cards') || product.slug.includes('wave')

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const currentIds = getLocalWishlistIds()
    const nextSaved = !currentIds.includes(product.id)
    const nextIds = nextSaved
      ? [...currentIds, product.id]
      : currentIds.filter((id) => id !== product.id)

    setLocalWishlistIds(nextIds)
    setIsWishlisted(nextSaved)

    const session = getCustomerSession()
    if (session?.authenticated) {
      api.toggleWishlist(product.id).catch(() => {})
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('rof:toast', {
          detail: {
            id: `wish-${Date.now()}`,
            title: nextSaved ? 'Saved to Wishlist' : 'Removed from Wishlist',
            subtitle: `${product.name} (${product.colour})`,
            image: primaryImage,
          },
        })
      )
    }
  }

  return (
    <article
      data-tone="bone"
      className="group flex flex-col h-full bg-[#ECECE6] hover:-translate-y-1.5 hover:shadow-[0_18px_36px_rgba(10,10,10,0.12)] rounded-none overflow-hidden transition-all duration-200"
    >
      {/* Image Stage: Seamless #ECECE6 tonal plinth, zero wireframe borders */}
      <div className="relative aspect-[4/5] w-full bg-[#ECECE6] flex items-center justify-center p-6 overflow-hidden">
        {/* Top-left Collection Number + Optional NEW Badge */}
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5">
          <span className="font-mono text-xs uppercase tracking-[0.08em] text-[#0A0A0A] bg-[#F4F4F0] px-2 py-0.5 rounded-none font-bold">
            {String(product.position).padStart(2, '0')}
          </span>
          {product.isNewArrival && (
            <span className="font-mono text-xs font-bold uppercase tracking-[0.08em] bg-[#0A0A0A] text-[#F4F4F0] px-2 py-0.5 rounded-none">
              NEW
            </span>
          )}
        </div>

        {/* Top-right Wishlist Action (Electric Coral hover & active state) */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          aria-pressed={isWishlisted}
          className="group/heart absolute top-2 right-2 z-10 h-11 w-11 flex items-center justify-center rounded-[2px] text-[var(--rof-indigo)] hover:text-[var(--rof-coral)] hover:bg-[var(--rof-ivory)] transition-colors cursor-pointer"
        >
          <Heart
            className={cn(
              'h-4 w-4 transition-transform duration-200 group-hover/heart:scale-110 active:scale-125',
              isWishlisted
                ? 'fill-[var(--rof-coral)] text-[var(--rof-coral)] scale-110'
                : 'text-[var(--rof-indigo)] group-hover/heart:text-[var(--rof-coral)]'
            )}
            aria-hidden="true"
          />
        </button>

        <Link
          to="/product/$id"
          params={{ id: product.slug }}
          className="w-full h-full flex items-center justify-center focus-visible:outline-2 focus-visible:outline-[var(--rof-pine)]"
        >
          <img
            src={primaryImage}
            alt={`${product.name} in ${product.colour}`}
            width={400}
            height={500}
            loading="lazy"
            decoding="async"
            onLoad={() => setImgLoaded(true)}
            className={cn(
              'w-full h-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.06] group-hover:-translate-y-1',
              imgLoaded ? 'opacity-100' : 'opacity-95'
            )}
          />
        </Link>

        {isOutOfStock && (
          <span className="absolute bottom-3 left-3 z-10 px-2 py-0.5 bg-[var(--rof-charcoal)] text-[var(--rof-ivory)] font-mono text-[10px] uppercase tracking-[0.08em] rounded-[2px]">
            Sold Out
          </span>
        )}
      </div>

      {/* Product Information */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs font-mono text-[var(--muted)]">
            <span className="inline-flex items-center gap-1.5 truncate">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full border border-[var(--hairline)] shrink-0"
                style={{ backgroundColor: product.swatch }}
              />
              <span className="truncate">{product.colour}</span>
            </span>
            {hasCrimsonPrint && (
              <span
                aria-hidden="true"
                title="Crimson graphic edition"
                className="h-1.5 w-1.5 rounded-full bg-[var(--rof-crimson)] shrink-0"
              />
            )}
          </div>

          <Link
            to="/product/$id"
            params={{ id: product.slug }}
            className="block group-hover:underline decoration-[var(--rof-pine)] underline-offset-4"
          >
            <h3 className="font-display text-xl sm:text-2xl font-medium text-[#0A0A0A] leading-snug">
              {product.name}
            </h3>
          </Link>

          {showBlurb && (
            <p className="text-xs text-[var(--muted)] font-sans line-clamp-2 leading-relaxed">
              {product.blurb}
            </p>
          )}
        </div>

        <div className="pt-3 flex items-center justify-between gap-2">
          <span
            className="text-lg font-sans font-extrabold text-[#0A0A0A]"
            aria-label={formatNairaAria(product.price)}
          >
            {formatNaira(product.price)}
          </span>

          <Link
            to="/product/$id"
            params={{ id: product.slug }}
            className="text-xs font-mono font-bold uppercase tracking-[0.08em] text-[#0A0A0A] hover:underline underline-offset-4 inline-flex items-center gap-1 py-2"
          >
            <span>View Details</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </div>
    </article>
  )
}
