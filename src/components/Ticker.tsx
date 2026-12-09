import React, { useState } from 'react'
import { DiamondMark } from './Logo'
import { cn } from '@/lib/utils'

interface TickerProps {
  items?: string[]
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
 * Editorial Brand Ribbon (Interactive click-to-reverse + pause on hover)
 */
export const Ticker: React.FC<TickerProps> = React.memo(({
  items = defaultItems,
  className,
  speed = 'normal',
}) => {
  const [reverse, setReverse] = useState(false)
  const repeated = [...items, ...items, ...items, ...items]
  const animDuration = speed === 'fast' ? '18s' : '26s'

  return (
    <div
      onClick={() => setReverse((r) => !r)}
      title="Tap to swap marquee directions"
      className={cn('group relative w-full overflow-hidden select-none cursor-pointer', className)}
      role="region"
      aria-label="Brand highlights"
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
          animation: rofContinuousTicker ${animDuration} linear infinite;
        }
        .rof-ticker-track-reverse {
          display: flex;
          width: max-content;
          align-items: center;
          animation: rofContinuousTicker ${animDuration} linear infinite reverse;
        }
        .group:hover .rof-ticker-track,
        .group:hover .rof-ticker-track-reverse {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .rof-ticker-track,
          .rof-ticker-track-reverse {
            animation: none;
          }
        }
      `}</style>

      {/* Top Row: Electric Blue (#2B3BFF) scrolling right */}
      <div className="bg-[#2B3BFF] text-[#F4F4F0] py-2.5 overflow-hidden">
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
      </div>

      {/* Bottom Row: Ink Black (#0A0A0A) scrolling left */}
      <div className="bg-[#0A0A0A] text-[#F4F4F0] py-4 overflow-hidden">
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
      </div>
    </div>
  )
})

Ticker.displayName = 'Ticker'
