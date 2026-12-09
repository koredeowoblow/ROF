import React, { useState, useEffect } from 'react'
import { motion, useScroll, useSpring, useReducedMotion } from 'motion/react'

/**
 * Non-blocking status helper retained for API compatibility.
 * First paint is rendered immediately for optimal LCP.
 */
export function getIsPageLoaderActive(): boolean {
  return false
}

export const PageLoader: React.FC = () => null

/**
 * Subtle top route transition indicator
 */
export const RouteProgressBar: React.FC<{ activeKey: string }> = ({ activeKey }) => {
  const [animating, setAnimating] = useState(false)
  const prefersReduced = useReducedMotion()

  useEffect(() => {
    if (prefersReduced) return
    setAnimating(true)
    const timeout = setTimeout(() => {
      setAnimating(false)
    }, 280)
    return () => clearTimeout(timeout)
  }, [activeKey, prefersReduced])

  if (!animating || prefersReduced) return null

  return (
    <motion.div
      aria-hidden="true"
      initial={{ x: '-100%', opacity: 1 }}
      animate={{ x: '0%', opacity: [1, 1, 0] }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 left-0 right-0 h-[2px] bg-[var(--rof-brass)] z-50 pointer-events-none"
    />
  )
}

/**
 * Scroll Progress Line at the top edge
 */
export const ScrollProgressLine: React.FC = () => {
  const { scrollYProgress } = useScroll()
  const prefersReduced = useReducedMotion()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  })

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: prefersReduced ? scrollYProgress : scaleX }}
      className="fixed top-0 left-0 right-0 h-[2px] z-50 origin-left bg-[var(--rof-brass)] pointer-events-none"
    />
  )
}

/**
 * Route transitions remain instant and responsive without blocking curtains.
 */
export const CardWipeTransition: React.FC<{ activeKey: string }> = () => null
