import React from 'react'
import { cn } from '@/lib/utils'
import { DiamondMark } from './Logo'

interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean
  disabled?: boolean
  label: string
  sublabel?: string
  className?: string
}

/**
 * Accessible Selection Chip for sizes, colours, and filters
 * - Enforces >= 44px touch target
 * - Communicates selected & unavailable states via shape/border/text/strikethrough, never colour alone
 */
export const Chip: React.FC<ChipProps> = ({
  selected = false,
  disabled = false,
  label,
  sublabel,
  className,
  ...props
}) => {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={selected}
      className={cn(
        'relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-4 py-2 text-xs font-sans font-medium uppercase tracking-[0.06em] select-none cursor-pointer transition-colors duration-150 rounded-xl',
        'border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
        selected
          ? 'bg-[#2B3BFF] text-[#F4F4F0] border-[#2B3BFF] font-semibold'
          : 'bg-[var(--card-subtle)] text-[var(--text-primary)] border-[var(--border-strong)] hover:border-[#2B3BFF] hover:bg-[var(--card-hover)]',
        disabled && 'opacity-40 cursor-not-allowed line-through hover:border-[var(--border-strong)] hover:bg-[var(--card-subtle)]',
        className
      )}
      {...props}
    >
      <span className="flex flex-col items-center leading-none gap-1">
        <span className="flex items-center gap-1.5">
          <span>{label}</span>
          {selected && <DiamondMark size={5} accent filled />}
        </span>
        {sublabel && (
          <span className="text-[10px] font-mono tracking-normal font-normal opacity-80">
            {sublabel}
          </span>
        )}
      </span>
    </button>
  )
}
