import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { ShoppingBag, X } from 'lucide-react'
import { DiamondMark } from './Logo'
import { useBagStore } from '@/features/bag/bagStore'

export interface RofToast {
  id: string
  title: string
  subtitle?: string
  image?: string
  openBagOnClick?: boolean
}

export const BagMotionLayer: React.FC = () => {
  const prefersReduced = useReducedMotion()
  const setBagOpen = useBagStore((s) => s.setIsOpen)
  const [toasts, setToasts] = useState<RofToast[]>([])

  useEffect(() => {
    const onToast = (e: Event) => {
      const detail = (e as CustomEvent<RofToast>).detail
      if (!detail?.title) return
      const id = detail.id || `toast-${Date.now()}-${Math.random()}`
      const toast: RofToast = { ...detail, id }

      setToasts((prev) => [...prev.slice(-2), toast])
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, 3400)
    }

    window.addEventListener('rof:toast', onToast)
    return () => {
      window.removeEventListener('rof:toast', onToast)
    }
  }, [])

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] sm:w-88 pointer-events-none"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: prefersReduced ? 0.01 : 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto relative flex items-center gap-3 p-3.5 rounded-[4px] bg-[var(--rof-pine-deep)] text-[var(--rof-ivory)] border border-[var(--rof-brass)] shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
          >
            {toast.image ? (
              <div className="w-11 h-11 rounded-[2px] bg-[var(--rof-ivory)] border border-[var(--hairline)] p-1 shrink-0 flex items-center justify-center">
                <img src={toast.image} alt="" className="w-full h-full object-contain" />
              </div>
            ) : (
              <div className="w-9 h-9 rounded-[2px] bg-[var(--rof-pine)] border border-[var(--hairline)] shrink-0 flex items-center justify-center">
                <DiamondMark size={6} accent filled />
              </div>
            )}

            <div className="flex-1 min-w-0">
              <p className="font-display text-base font-semibold text-[var(--rof-ivory)] truncate">
                {toast.title}
              </p>
              {toast.subtitle && (
                <p className="font-sans text-xs text-[var(--rof-sage)] truncate mt-0.5">
                  {toast.subtitle}
                </p>
              )}
              {toast.openBagOnClick && (
                <button
                  type="button"
                  onClick={() => {
                    setBagOpen(true)
                    setToasts((prev) => prev.filter((t) => t.id !== toast.id))
                  }}
                  className="mt-1 inline-flex items-center gap-1.5 font-sans text-xs font-medium uppercase tracking-[0.06em] text-[var(--rof-brass)] hover:underline cursor-pointer"
                >
                  <ShoppingBag className="h-3 w-3" />
                  <span>View Bag</span>
                </button>
              )}
            </div>

            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="h-8 w-8 flex items-center justify-center text-[var(--rof-sage)] hover:text-[var(--rof-ivory)] rounded-[2px] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
