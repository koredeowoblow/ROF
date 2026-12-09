import React from 'react'
import { Link } from '@tanstack/react-router'
import { DiamondMark } from './Logo'
import { cn } from '@/lib/utils'

export interface BreadcrumbItem {
  label: string
  href?: string
}

interface TapeProps {
  breadcrumbs: BreadcrumbItem[]
  className?: string
  rightContent?: React.ReactNode
}

/**
 * Warm Ivory breadcrumb strip beneath inner page mastheads.
 */
export const Tape: React.FC<TapeProps> = ({
  breadcrumbs,
  className,
  rightContent,
}) => {
  return (
    <div
      data-tone="bone"
      className={cn(
        'w-full border-b border-[var(--hairline)] bg-[var(--rof-ivory)] text-[var(--rof-charcoal)] py-3 px-5 md:px-8',
        className
      )}
    >
      <div className="mx-auto flex max-w-[var(--max-content)] items-center justify-between text-xs font-mono uppercase tracking-[0.08em]">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2">
          {breadcrumbs.map((item, index) => {
            const isLast = index === breadcrumbs.length - 1

            return (
              <React.Fragment key={index}>
                {index > 0 && <DiamondMark size={5} accent className="opacity-60" />}
                {isLast || !item.href ? (
                  <span className="text-[var(--rof-pine)] font-semibold" aria-current="page">
                    {item.label}
                  </span>
                ) : (
                  <Link
                    to={item.href}
                    className="text-[var(--rof-charcoal)]/75 hover:text-[var(--rof-pine)] transition-colors"
                  >
                    {item.label}
                  </Link>
                )}
              </React.Fragment>
            )
          })}
        </nav>

        {rightContent && (
          <div className="hidden sm:flex items-center gap-3 text-[var(--muted)] text-xs font-mono">
            {rightContent}
          </div>
        )}
      </div>
    </div>
  )
}
