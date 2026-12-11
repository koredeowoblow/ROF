import React from 'react'
import { Pane } from './Pane'
import { Tape, type BreadcrumbItem } from './Tape'
import { DiamondMark } from './Logo'
import { cn } from '@/lib/utils'

interface MastProps {
  title: string
  lead?: string
  breadcrumbs?: BreadcrumbItem[]
  rightContent?: React.ReactNode
  badge?: string
  className?: string
}

/**
 * Utility to parse *word* into italic serif emphasis
 */
export function formatAccentText(text: string): React.ReactNode {
  const parts = text.split(/(\*[^*]+\*)/g)
  return parts.map((part, index) => {
    if (part.startsWith('*') && part.endsWith('*')) {
      const clean = part.slice(1, -1)
      return (
        <span key={index} className="acc-word">
          {clean}
        </span>
      )
    }
    return part
  })
}

/**
 * Inner page masthead
 * Pine Green block with restrained display headline, selective italic emphasis, and Warm Ivory breadcrumb strip.
 */
export const Mast: React.FC<MastProps> = ({
  title,
  lead,
  breadcrumbs,
  rightContent,
  badge,
  className,
}) => {
  return (
    <div className={cn('w-full', className)}>
      <Pane tone="ink" className="py-10 md:py-14 px-4 sm:px-6 lg:px-8 border-b border-[var(--border-soft)]">
        <div className="mx-auto max-w-[var(--max-content)]">
          {badge && (
            <div className="mb-3 flex items-center gap-2">
              <DiamondMark size={7} accent filled />
              <span className="label-caps text-[var(--acc-adaptive)]">{badge}</span>
            </div>
          )}

          <h1 className="font-display text-[clamp(2.25rem,3.6vw,3.5rem)] tracking-tight text-[var(--text-primary)] max-w-4xl leading-[1.1]">
            {formatAccentText(title)}
          </h1>

          {lead && (
            <p className="mt-4 text-[15px] md:text-[17px] text-[var(--text-muted)] max-w-2xl font-sans leading-relaxed">
              {lead}
            </p>
          )}
        </div>
      </Pane>

      {breadcrumbs && (
        <Tape breadcrumbs={breadcrumbs} rightContent={rightContent} />
      )}
    </div>
  )
}
