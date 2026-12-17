import React, { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Product } from '@/api/types'
import { DiamondMark } from './Logo'
import { formatNaira } from '@/lib/money'
import { cn } from '@/lib/utils'

interface TickerProps {
  items?: string[]
  products?: Product[]
  className?: string
  speed?: 'normal' | 'fast'
}

const defaultItems = [
  'Roof of Fame (ROF RAGE)',
  'Collection 01 — Five Pieces',
  'Destined for riches',
  '320 GSM Combed Cotton',
  'Lagos, Nigeria',
]

/**
 * Editorial Dual Runway Carousel Ribbon
 * Top band: Manifesto ticker gliding right (click to swap direction).
 * Bottom band: Continuous interactive garment carousel strip gliding left (pauses on hover).
 */
export const Ticker: React.FC<TickerProps> = React.memo(({
  items = defaultItems,
  products = [],
  className,
  speed = 'normal',
}) => {
  const [reverse, setReverse] = useState(false)
  const repeated = [...items, ...items, ...items, ...items]
  const repeatedProducts =
    products.length > 0 ? [...products, ...products, ...products, ...products] : []
  const animDuration = speed === 'fast' ? '18s' : '26s'
  const productAnimDuration = speed === 'fast' ? '22s' : '32s'

  return (
    <div
      className={cn('group relative w-full overflow-hidden select-none', className)}
      role="region"
      aria-label="Collection 01 Runway Carousel and Brand Highlights"
    >
      <style>{`
        @keyframes rofContinuousTicker {
          0% { transform: translate3d(0%, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .rof-ticker-track {
          display: flex;
          width: max-content;
          align-items: center;
          will-change: transform;
          animation: rofContinuousTicker ${animDuration} linear infinite;
        }
        .rof-ticker-track-reverse {
          display: flex;
          width: max-content;
          align-items: center;
          will-change: transform;
          animation: rofContinuousTicker ${animDuration} linear infinite reverse;
        }
        .rof-carousel-strip {
          display: flex;
          width: max-content;
          align-items: center;
          will-change: transform;
          animation: rofContinuousTicker ${productAnimDuration} linear infinite;
        }
        .rof-carousel-strip-reverse {
          display: flex;
          width: max-content;
          align-items: center;
          will-change: transform;
          animation: rofContinuousTicker ${productAnimDuration} linear infinite reverse;
        }
        .group:hover .rof-ticker-track,
        .group:hover .rof-ticker-track-reverse,
        .group:hover .rof-carousel-strip,
        .group:hover .rof-carousel-strip-reverse {
          animation-play-state: paused;
        }
      `}</style>

      {/* Top Row: Electric Blue (#2B3BFF) scrolling right — Click to reverse direction */}
      <button
        type="button"
        onClick={() => setReverse((r) => !r)}
        title="Click to swap carousel direction"
        className="w-full bg-[#2B3BFF] text-[#F4F4F0] py-2.5 overflow-hidden block cursor-pointer text-left"
      >
        <div className={cn(reverse ? 'rof-ticker-track' : 'rof-ticker-track-reverse')}>
          {repeated.map((phrase, idx) => (
            <div key={`blue-${idx}`} className="flex items-center shrink-0 gap-7 pr-7">
              <span className="text-xs sm:text-sm font-mono font-bold uppercase tracking-[0.14em] text-[#F4F4F0]">
                {phrase}
              </span>
              <DiamondMark size={6} className="text-[#F4F4F0]" filled />
            </div>
          ))}
        </div>
      </button>

      {/* Bottom Row: Interactive Garment Runway Carousel scrolling left */}
      <div className="bg-[#0A0A0A] text-[#F4F4F0] py-3.5 overflow-hidden border-t border-[#F4F4F0]/10">
        {repeatedProducts.length > 0 ? (
          <div className={cn(reverse ? 'rof-carousel-strip-reverse' : 'rof-carousel-strip')}>
            {repeatedProducts.map((product, idx) => (
              <Link
                key={`slide-${product.id}-${idx}`}
                to="/product/$id"
                params={{ id: product.slug }}
                className="group/chip flex items-center shrink-0 gap-3.5 pr-8 mr-8 border-r border-[#F4F4F0]/15 hover:text-[#8DA2FF] transition-colors"
              >
                <span className="h-10 w-10 rounded-xl bg-[#1A1D26] p-1 flex items-center justify-center shrink-0 overflow-hidden ring-1 ring-[#F4F4F0]/10 group-hover/chip:ring-[#2B3BFF] transition-all">
                  <img
                    src={product.images[0] || '/images/destined-cards-green.webp'}
                    alt=""
                    loading="lazy"
                    className="w-full h-full object-contain group-hover/chip:scale-110 transition-transform duration-300"
                  />
                </span>
                <div className="flex flex-col leading-tight">
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#8DA2FF] font-semibold">
                    Look {String(product.position).padStart(2, '0')} &bull; {product.colour}
                  </span>
                  <span className="font-display text-sm sm:text-base font-bold text-[#F4F4F0] group-hover/chip:text-[#8DA2FF] transition-colors">
                    {product.name}
                  </span>
                </div>
                <span className="font-sans text-xs font-extrabold text-[#F4F4F0]/80 tabular-nums pl-1">
                  {formatNaira(product.price)}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className={cn(reverse ? 'rof-ticker-track-reverse' : 'rof-ticker-track')}>
            {repeated.map((phrase, idx) => (
              <div key={`ink-${idx}`} className="flex items-center shrink-0 gap-8 pr-8">
                <span className="text-sm sm:text-base font-display font-extrabold uppercase tracking-[0.12em] text-[#F4F4F0]">
                  {phrase}
                </span>
                <DiamondMark size={7} className="text-[#F4F4F0]" filled />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
})

Ticker.displayName = 'Ticker'
