import React from 'react'
import { Link } from '@tanstack/react-router'
import { motion, useReducedMotion } from 'motion/react'
import { Pane } from './Pane'
import { Button } from './Button'
import { DiamondMark } from './Logo'

/**
 * BrandStorySection
 * Editorial brand storytelling split with buoyant staggered scroll reveal.
 */
export const BrandStorySection: React.FC = () => {
  const prefersReduced = useReducedMotion()
  const pillars = [
    {
      title: 'What ROF RAGE Is',
      body: 'Roof of Fame (ROF RAGE) is a modern luxury streetwear label shaped in Lagos, Nigeria — built around the conviction that ambition is a daily discipline.',
    },
    {
      title: 'What We Stand For',
      body: 'Ambition, confidence, originality, and excellence. Every release carries the same core statement: Destined for riches.',
    },
    {
      title: 'Who It Is Made For',
      body: 'Builders, creatives, and independent minds putting in quiet work toward lasting legacy.',
    },
    {
      title: 'Craft & Distinction',
      body: '320 GSM 100% combed cotton cut in an oversized drop-shoulder silhouette with dense 1.25-inch ribbing and multi-layer graphic prints.',
    },
  ]

  return (
    <section
      aria-labelledby="brand-story-heading"
      className="w-full border-b border-[var(--hairline)] grid grid-cols-1 lg:grid-cols-12"
    >
      {/* Left: Carbon Ink Editorial Thesis (6 cols) */}
      <Pane
        tone="ink"
        className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[var(--hairline)]"
      >
        <div className="space-y-5">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: -14 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: [0.19, 1, 0.22, 1] }}
            className="flex items-center gap-2"
          >
            <DiamondMark size={7} accent filled />
            <span className="label-caps text-[var(--rof-accent-on-dark)]">Lagos Identity</span>
          </motion.div>

          <div className="overflow-hidden">
            <motion.h2
              id="brand-story-heading"
              initial={prefersReduced ? false : { y: '105%' }}
              whileInView={{ y: '0%' }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, ease: [0.19, 1, 0.22, 1] }}
              className="font-display text-[clamp(2rem,3.4vw,3.5rem)] text-[var(--rof-ivory)] leading-[1.1]"
            >
              More than clothing. <span className="italic text-[var(--rof-accent-on-dark)]">A mindset.</span>
            </motion.h2>
          </div>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, delay: 0.12, ease: [0.19, 1, 0.22, 1] }}
            className="text-[15px] sm:text-[17px] text-[var(--rof-muted-on-dark)] font-sans leading-relaxed max-w-xl"
          >
            Born in Lagos for those on the climb. ROF RAGE pairs disciplined garment architecture with unmistakable graphic storytelling — clothing meant to be worn with conviction.
          </motion.p>
        </div>

        <div className="mt-10 pt-6 border-t border-[var(--hairline)] flex flex-wrap items-center gap-4">
          <Link to="/story">
            <Button variant="secondary">Read Brand Story</Button>
          </Link>
          <Link to="/shop">
            <Button variant="accent" withArrow>
              Shop Collection 01
            </Button>
          </Link>
        </div>
      </Pane>

      {/* Right: Dull White 4-Part Brand Breakdown (6 cols) */}
      <Pane
        tone="bone"
        className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-center"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
          {pillars.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={prefersReduced ? false : { opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.19, 1, 0.22, 1] }}
              whileHover={prefersReduced ? undefined : { y: -4 }}
              className="group relative space-y-2 border-t border-[var(--hairline)] pt-4 transition-colors"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 h-[2px] w-0 group-hover:w-full bg-[#2B3BFF] transition-all duration-300 ease-[cubic-bezier(0.19,1,0.22,1)]"
              />
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--rof-accent-on-light)] font-semibold">
                0{idx + 1}
              </span>
              <h3 className="font-display text-2xl font-medium text-[var(--rof-ink)] group-hover:text-[var(--rof-accent-on-light)] transition-colors">
                {item.title}
              </h3>
              <p className="text-sm text-[var(--muted)] font-sans leading-relaxed">
                {item.body}
              </p>
            </motion.div>
          ))}
        </div>
      </Pane>
    </section>
  )
}
