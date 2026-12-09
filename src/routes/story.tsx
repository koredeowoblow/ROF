import React from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { Pane } from '@/components/Pane'
import { Mast, formatAccentText } from '@/components/Mast'
import { Button } from '@/components/Button'
import { DiamondMark } from '@/components/Logo'

export const Route = createFileRoute('/story')({
  component: StoryPage,
})

function StoryPage() {
  const designs = [
    {
      index: '01',
      title: 'Destined Cards',
      colourFilter: 'green' as const,
      summary:
        'Five cracked playing cards spelling ROF RAGE paired with high-gloss red dice on forest green 320 GSM cotton.',
      cta: 'View Forest Green',
    },
    {
      index: '02',
      title: 'Rage Wave',
      colourFilter: 'white' as const,
      summary:
        'A warped kinetic ROF RAGE wordmark printed in rage red and cool mint inks with a woven lilac neck label.',
      cta: 'View Wave Pieces',
    },
    {
      index: '03',
      title: 'Rage Scribble',
      colourFilter: 'black' as const,
      summary:
        'One unbroken continuous line illustration set inside an architectural frame, weaving the ROF Rage signature throughout.',
      cta: 'View Scribble Pieces',
    },
  ]

  return (
    <div className="flex flex-col w-full">
      <Mast
        badge="Origin & Conviction"
        title="Ambition, discipline and *legacy.*"
        lead="Roof of Fame (ROF RAGE) is a Lagos luxury streetwear house built for people quietly constructing something larger than themselves."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Brand Story' },
        ]}
      />

      {/* Editorial Narrative Split */}
      <section className="w-full border-b border-[var(--hairline)] grid grid-cols-1 lg:grid-cols-12">
        <Pane
          tone="bone"
          className="lg:col-span-7 p-8 sm:p-12 lg:p-16 border-b lg:border-b-0 lg:border-r border-[var(--hairline)] space-y-6"
        >
          <div className="flex items-center gap-2">
            <DiamondMark size={7} accent filled />
            <span className="label-caps text-[var(--rof-pine)]">The Lagos Covenant</span>
          </div>

          <h2 className="font-display text-[clamp(2rem,3vw,3.25rem)] text-[var(--rof-charcoal)] leading-[1.12]">
            {formatAccentText('Built for the journey to becoming *somebody.*')}
          </h2>

          <div className="space-y-4 text-[15px] sm:text-[17px] text-[var(--rof-charcoal)]/90 font-sans leading-relaxed max-w-2xl">
            <p>
              ROF stands for Roof Of Fame. It began with a direct conviction: ambition is not something to conceal, and greatness is never accidental.
            </p>
            <p>
              From Lagos to every city our pieces travel, ROF RAGE represents focus, self-belief, and originality. Every garment is cut from 320 GSM combed cotton with dropped shoulders and dense 1.25-inch ribbing so the weight matches the statement.
            </p>
          </div>
        </Pane>

        <Pane
          tone="ink"
          className="lg:col-span-5 p-8 sm:p-12 lg:p-16 flex flex-col justify-between gap-8"
        >
          <div className="space-y-4">
            <span className="label-caps text-[var(--rof-brass)]">Brand Statement</span>
            <p className="font-display italic text-3xl sm:text-4xl text-[var(--rof-ivory)] leading-snug">
              &ldquo;Destined for riches.&rdquo;
            </p>
            <p className="text-sm text-[var(--rof-sage)] font-sans leading-relaxed">
              Clothing as an outward marker of inner discipline — crafted for builders, creatives, and collectors who refuse to settle.
            </p>
          </div>

          <div className="pt-6 border-t border-[var(--hairline)] flex flex-wrap gap-3">
            <Link to="/shop">
              <Button variant="accent" withArrow>
                Shop Collection 01
              </Button>
            </Link>
            <Link to="/contact">
              <Button variant="secondary">Contact Studio</Button>
            </Link>
          </div>
        </Pane>
      </section>

      {/* Collection 01 Trilogy */}
      <Pane tone="bone" className="py-14 md:py-20 px-5 md:px-8 border-b border-[var(--hairline)]">
        <div className="mx-auto max-w-[var(--max-content)]">
          <div className="max-w-2xl mb-10 space-y-2">
            <span className="label-caps text-[var(--rof-pine)]">Collection 01 Graphics</span>
            <h2 className="font-display text-[clamp(1.875rem,2.6vw,3rem)] text-[var(--rof-charcoal)]">
              Three graphic languages
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {designs.map((design) => (
              <article
                key={design.index}
                className="p-6 sm:p-8 border border-[var(--hairline)] bg-[var(--rof-ivory-soft)] rounded-[4px] flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <span className="font-mono text-xs text-[var(--rof-pine)]">
                    Edition {design.index}
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl font-medium text-[var(--rof-charcoal)]">
                    {design.title}
                  </h3>
                  <p className="text-sm text-[var(--muted)] font-sans leading-relaxed">
                    {design.summary}
                  </p>
                </div>

                <Link
                  to="/shop"
                  search={{ colour: design.colourFilter }}
                  className="pt-4 border-t border-[var(--hairline)] text-xs font-sans font-medium uppercase tracking-[0.06em] text-[var(--rof-pine)] hover:underline underline-offset-4 inline-flex items-center gap-1.5"
                >
                  <span>{design.cta}</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </Pane>
    </div>
  )
}
