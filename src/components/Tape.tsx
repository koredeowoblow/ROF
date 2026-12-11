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
      className={cn(
        'w-full border-b border-[var(--border-soft)] bg-[var(--card-surface)] text-[var(--text-primary)] py-3 px-4 sm:px-6 lg:px-8',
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
                  <span className="text-[var(--acc-adaptive)] font-semibold" aria-current="page">
                    {item.label}
                  </span>
                ) : (
                  <Link
                    to={item.href}
                    className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    {item.label}
                  </Link>
                )}
              </React.Fragment>
            )
          })}
        </nav>

        {rightContent && (
          <div className="hidden sm:flex items-center gap-3 text-[var(--text-muted)] text-xs font-mono">
            {rightContent}
          </div>
        )}
      </div>
    </div>
  )
}
