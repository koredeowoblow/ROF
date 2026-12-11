import React from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Pane, Tone } from './Pane'
import { DiamondMark } from './Logo'
import { cn } from '@/lib/utils'

export interface EditorialSectionProps {
  tone?: Tone
  eyebrow?: string
  heading?: string
  children: React.ReactNode
  className?: string
  id?: string
}

/**
 * EditorialSection
 * Consistent architectural section wrapper with buoyant scroll reveal transitions.
 */
export const EditorialSection: React.FC<EditorialSectionProps> = ({
  tone = 'bone',
  eyebrow,
  heading,
  children,
  className,
  id,
}) => {
  const prefersReduced = useReducedMotion()

  return (
    <Pane
      id={id}
      tone={tone}
      className={cn('w-full border-b border-[var(--border-soft)] py-12 md:py-16 px-4 sm:px-6 lg:px-8', className)}
    >
      <div className="mx-auto max-w-[var(--max-content)]">
        {(eyebrow || heading) && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="mb-8 md:mb-10 max-w-2xl"
          >
            {eyebrow && (
              <div className="flex items-center gap-2 mb-2.5">
                <DiamondMark size={6} accent filled />
                <span
                  className={cn(
                    'label-caps',
                    tone === 'ink' ? 'text-[var(--rof-accent-on-dark)]' : 'text-[var(--rof-accent-on-light)]'
                  )}
                >
                  {eyebrow}
                </span>
              </div>
            )}
            {heading && (
              <h2 className="font-display text-[clamp(1.875rem,2.4vw,3.125rem)] text-[var(--fg)] leading-[1.15]">
                {heading}
              </h2>
            )}
          </motion.div>
        )}
        {children}
      </div>
    </Pane>
  )
}
