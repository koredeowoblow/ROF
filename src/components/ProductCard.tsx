import React, { useState, useEffect } from 'react'
import { Link } from '@tanstack/react-router'
import { motion } from 'motion/react'
import { Heart, ArrowRight } from 'lucide-react'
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
  idx = 0,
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
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.42,
        delay: Math.min((idx % 5) * 0.045, 0.22),
        ease: [0.19, 1, 0.22, 1],
      }}
      className="group flex flex-col h-full bg-transparent"
    >
      {/* Borderless Tonal Plinth: Single Clean Layer + Optical Hover Gleam */}
      <div className="relative aspect-[4/4.25] w-full rounded-2xl bg-[var(--card-subtle)]/80 flex items-center justify-center p-3 sm:p-4 overflow-hidden transition-colors duration-300 group-hover:bg-[var(--card-subtle)]">
        {/* Specular Diagonal Sheen Sweep on Card Hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:translate-x-[360%] transition-transform duration-700 ease-out"
        />

        {/* Whisper-Minimal Collection Number + NEW Tag */}
        <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--text-primary)] bg-[var(--card-surface)]/80 px-2 py-0.5 rounded-full font-semibold">
            {String(product.position).padStart(2, '0')}
          </span>
          {product.isNewArrival && (
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] bg-[#2B3BFF] text-[#F4F4F0] px-2 py-0.5 rounded-full">
              NEW
            </span>
          )}
        </div>

        {/* Tactile Wishlist Action */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.84 }}
          onClick={handleToggleWishlist}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          aria-pressed={isWishlisted}
          className="group/heart absolute top-2 right-2 z-10 h-9 w-9 flex items-center justify-center rounded-full text-[var(--text-primary)] hover:text-[#2B3BFF] hover:bg-[var(--card-surface)]/90 transition-colors cursor-pointer"
        >
          <Heart
            className={cn(
              'h-4 w-4 transition-transform duration-200 group-hover/heart:scale-110',
              isWishlisted
                ? 'fill-[#2B3BFF] text-[#2B3BFF] scale-110'
                : 'text-[var(--text-primary)] group-hover/heart:text-[#2B3BFF]'
            )}
            aria-hidden="true"
          />
        </motion.button>

        <Link
          to="/product/$id"
          params={{ id: product.slug }}
          className="w-full h-full flex items-center justify-center focus-visible:outline-2 focus-visible:outline-[var(--acc-adaptive)]"
        >
          <img
            src={primaryImage}
            alt={`${product.name} in ${product.colour}`}
            width={360}
            height={380}
            loading="lazy"
            decoding="async"
            onLoad={() => setImgLoaded(true)}
            className={cn(
              'w-full h-full object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.2)] transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.07] group-hover:-translate-y-1',
              imgLoaded ? 'opacity-100' : 'opacity-95'
            )}
          />
        </Link>

        {/* Quick View Slide-Up Editorial Affordance */}
        <div className="pointer-events-none absolute inset-x-3 bottom-2.5 z-10 flex justify-center opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 ease-[cubic-bezier(0.19,1,0.22,1)]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#13161E]/90 text-[#F4F4F0] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] shadow-md backdrop-blur-sm">
            <span>Inspect Piece</span>
            <ArrowRight className="h-3 w-3 text-[#8DA2FF]" aria-hidden="true" />
          </span>
        </div>

        {isOutOfStock && (
          <span className="absolute bottom-2.5 left-2.5 z-10 px-2 py-0.5 bg-[#0A0A0A]/85 text-[#F4F4F0] font-mono text-[10px] uppercase tracking-[0.08em] rounded-full">
            Sold Out
          </span>
        )}
      </div>

      {/* Compact Borderless Editorial Info Row */}
      <div className="pt-2.5 px-0.5 flex flex-col flex-1 justify-between gap-1.5">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5 truncate">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full border border-[var(--border-strong)] shrink-0"
                style={{ backgroundColor: product.swatch }}
              />
              <span className="truncate">{product.colour}</span>
            </span>
            {hasCrimsonPrint && (
              <span
                aria-hidden="true"
                title="Crimson graphic edition"
                className="h-1.5 w-1.5 rounded-full bg-[#2B3BFF] shrink-0"
              />
            )}
          </div>

          <div className="mt-1 flex items-baseline justify-between gap-2">
            <Link
              to="/product/$id"
              params={{ id: product.slug }}
              className="min-w-0 group-hover:underline decoration-[var(--acc-adaptive)] underline-offset-4"
            >
              <h3 className="font-display text-sm sm:text-base font-semibold text-[var(--text-primary)] leading-snug truncate">
                {product.name}
              </h3>
            </Link>
            <span
              className="text-sm sm:text-[15px] font-sans font-extrabold text-[var(--text-primary)] shrink-0"
              aria-label={formatNairaAria(product.price)}
            >
              {formatNaira(product.price)}
            </span>
          </div>

          {showBlurb && (
            <p className="mt-1 text-xs text-[var(--text-muted)] font-sans line-clamp-1 leading-relaxed">
              {product.blurb}
            </p>
          )}
        </div>
      </div>
    </motion.article>
  )
}
