import React from 'react'
import { ArrowRight, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'accent' | 'secondary' | 'ghost' | 'link'
  size?: 'sm' | 'md' | 'lg'
  fullWidth?: boolean
  withArrow?: boolean
  loading?: boolean
  children: React.ReactNode
}

/**
 * ROF Design System Button
 * - Primary: Royal Indigo on Warm Ivory surfaces (with Warm Ivory text); Warm Ivory on Royal Indigo surfaces
 * - Accent: Terracotta (#D2694A) background with deep indigo ink text — reserved selectively for key conversion actions
 * - Secondary: Transparent background with thin architectural border
 * - Enforces >= 44px touch target, visible focus-visible ring, pressed & loading states
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      withArrow = false,
      loading = false,
      className,
      children,
      disabled,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const isDisabled = Boolean(disabled || loading)

    const sizeClasses = {
      sm: 'min-h-[44px] px-4 text-[13px] font-medium tracking-[0.06em] uppercase',
      md: 'min-h-[46px] px-6 text-[14px] font-medium tracking-[0.06em] uppercase',
      lg: 'min-h-[52px] px-8 text-[15px] font-semibold tracking-[0.06em] uppercase',
    }

    const variantClasses = {
      primary:
        'bg-[#2B3BFF] text-[#F4F4F0] border-0 font-bold shadow-[6px_6px_0_#0A0A0A] hover:shadow-[8px_8px_0_#0A0A0A] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-[2px_2px_0_#0A0A0A]',
      accent:
        'bg-[#2B3BFF] text-[#F4F4F0] border-0 font-bold shadow-[6px_6px_0_#0A0A0A] hover:shadow-[8px_8px_0_#0A0A0A] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-[2px_2px_0_#0A0A0A]',
      secondary:
        'bg-transparent text-[#0A0A0A] border-0 font-semibold px-2 relative after:content-[""] after:absolute after:left-0 after:bottom-1.5 after:h-[2px] after:w-full after:bg-[#0A0A0A] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200',
      ghost:
        'bg-transparent text-[var(--fg)] border-0 hover:opacity-70',
      link:
        'bg-transparent text-[#0A0A0A] p-0 min-h-[44px] relative after:content-[""] after:absolute after:left-0 after:bottom-2 after:h-[2px] after:w-full after:bg-[#0A0A0A] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200',
    }

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={cn(
          'group relative inline-flex items-center justify-center gap-2 select-none cursor-pointer transition-all duration-150 rounded-none',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3BFF]',
          variant !== 'link' && 'font-sans',
          variant !== 'link' && sizeClasses[size],
          variantClasses[variant],
          isDisabled && 'opacity-45 cursor-not-allowed pointer-events-none',
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        <span className="relative z-10 inline-flex items-center justify-center gap-2">
          {loading && <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />}
          {children}
          {withArrow && !loading && (
            <ArrowRight
              className="h-4 w-4 shrink-0 transition-transform duration-150 ease-out group-hover:translate-x-1"
              aria-hidden="true"
            />
          )}
        </span>
      </button>
    )
  }
)

Button.displayName = 'Button'

export const PrimaryButton = React.forwardRef<HTMLButtonElement, Omit<ButtonProps, 'variant'>>(
  (props, ref) => <Button ref={ref} variant="primary" {...props} />
)
PrimaryButton.displayName = 'PrimaryButton'

export const SecondaryButton = React.forwardRef<HTMLButtonElement, Omit<ButtonProps, 'variant'>>(
  (props, ref) => <Button ref={ref} variant="secondary" {...props} />
)
SecondaryButton.displayName = 'SecondaryButton'

export const AccentButton = React.forwardRef<HTMLButtonElement, Omit<ButtonProps, 'variant'>>(
  (props, ref) => <Button ref={ref} variant="accent" {...props} />
)
AccentButton.displayName = 'AccentButton'
