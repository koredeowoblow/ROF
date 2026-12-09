import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence, useSpring, useMotionValue, useReducedMotion } from 'motion/react'

/**
 * 12. Desktop-only "View" Gold Circle Cursor over Product Cards
 * Replaces the default cursor over product cards ([data-product-card="true"]) with a small gold circle
 * that says "View". Keeps the normal system cursor everywhere else.
 */
export const DiamondCursor: React.FC = () => {
  const [visible, setVisible] = useState(false)
  const [isTouch, setIsTouch] = useState(true)
  const prefersReduced = useReducedMotion()

  const mouseX = useMotionValue(-100)
  const mouseY = useMotionValue(-100)

  // Responsive 60fps spring following the cursor
  const springX = useSpring(mouseX, { stiffness: 520, damping: 32, mass: 0.4 })
  const springY = useSpring(mouseY, { stiffness: 520, damping: 32, mass: 0.4 })

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.matchMedia('(pointer: fine)').matches) {
      setIsTouch(false)
    }

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX)
      mouseY.set(e.clientY)

      const target = e.target as HTMLElement | null
      const overCard = target?.closest('[data-product-card="true"]')
      const overActionBtn = target?.closest('button')
      setVisible(Boolean(overCard && !overActionBtn))
    }

    const handleMouseLeave = () => setVisible(false)

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    document.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [mouseX, mouseY])

  if (isTouch || prefersReduced) return null

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          className="fixed top-0 left-0 pointer-events-none z-[85] -translate-x-1/2 -translate-y-1/2"
          style={{
            x: springX,
            y: springY,
            willChange: 'transform',
          }}
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.4, opacity: 0 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="w-13 h-13 rounded-full bg-[var(--acc)] text-[var(--label-on-acc)] border border-[var(--ink)]/30 shadow-[0_8px_24px_rgba(240,180,41,0.48)] flex items-center justify-center">
            <span className="font-sans text-[10px] font-bold uppercase tracking-[0.14em] leading-none">
              View
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
