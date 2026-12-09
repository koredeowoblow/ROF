import React, { useRef } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'

interface ScrollSectionProps {
  children: React.ReactNode
  className?: string
  id?: string
  as?: 'section' | 'article' | 'div'
  margin?: string
}

/**
 * Restrained architectural reveal on scroll (once: true, GPU transform + opacity only).
 */
export const ScrollSection: React.FC<ScrollSectionProps> = ({
  children,
  className,
  id,
  as = 'section',
  margin = '-40px',
}) => {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { margin: margin as any, once: true, amount: 0.08 })
  const prefersReduced = useReducedMotion()

  const MotionComponent = as === 'article' ? motion.article : as === 'div' ? motion.div : motion.section

  return (
    <MotionComponent
      id={id}
      ref={ref as any}
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0.92, y: 12 }}
      animate={inView ? { opacity: 1, y: 0 } : undefined}
      transition={{
        duration: prefersReduced ? 0.01 : 0.35,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={cn('relative w-full', className)}
    >
      {children}
    </MotionComponent>
  )
}

export const ScrollZoomImage: React.FC<{
  children: React.ReactNode
  className?: string
  range?: [number, number]
}> = ({ children, className }) => {
  return (
    <div className={cn('w-full h-full flex items-center justify-center', className)}>
      {children}
    </div>
  )
}
