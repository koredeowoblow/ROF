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
          <div className="mb-8 md:mb-10 max-w-2xl">
            {eyebrow && (
              <div className="space-y-2 mb-3">
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.42, ease: [0.19, 1, 0.22, 1] }}
                  className="flex items-center gap-2"
                >
                  <DiamondMark size={6} accent filled />
                  <span
                    className={cn(
                      'label-caps',
                      tone === 'ink' ? 'text-[var(--rof-accent-on-dark)]' : 'text-[var(--rof-accent-on-light)]'
                    )}
                  >
                    {eyebrow}
                  </span>
                </motion.div>
                <motion.div
                  aria-hidden="true"
                  initial={prefersReduced ? false : { scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.65, ease: [0.19, 1, 0.22, 1] }}
                  className="h-px w-24 origin-left bg-[#2B3BFF]/50"
                />
              </div>
            )}
            {heading && (
              <div className="overflow-hidden">
                <motion.h2
                  initial={prefersReduced ? false : { y: '105%' }}
                  whileInView={{ y: '0%' }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.6, ease: [0.19, 1, 0.22, 1] }}
                  className="font-display text-[clamp(1.875rem,2.4vw,3.125rem)] text-[var(--fg)] leading-[1.15]"
                >
                  {heading}
                </motion.h2>
              </div>
            )}
          </div>
        )}
        {children}
      </div>
    </Pane>
  )
}
