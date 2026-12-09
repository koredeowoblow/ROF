import React from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { X } from 'lucide-react'
import { springs } from '@/motion/tokens'
import { cn } from '@/lib/utils'

export interface SheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: React.ReactNode
  description?: string
  children: React.ReactNode
  side?: 'right' | 'bottom'
}

/**
 * Accessible Slide-Over Drawer / Bottom Sheet built on Radix Dialog
 */
export const Sheet: React.FC<SheetProps> = ({
  open,
  onOpenChange,
  title,
  description,
  children,
  side = 'right',
}) => {
  const prefersReduced = useReducedMotion()

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: prefersReduced ? 0.01 : 0.18 }}
                className="fixed inset-0 z-50 bg-black/65"
              />
            </DialogPrimitive.Overlay>

            <DialogPrimitive.Content asChild>
              <motion.div
                data-tone="ink"
                initial={
                  prefersReduced
                    ? { opacity: 0 }
                    : side === 'bottom'
                    ? { y: '100%' }
                    : { x: '100%', y: 0 }
                }
                animate={{ opacity: 1, x: 0, y: 0 }}
                exit={
                  prefersReduced
                    ? { opacity: 0 }
                    : side === 'bottom'
                    ? { y: '100%' }
                    : { x: '100%' }
                }
                transition={prefersReduced ? { duration: 0.01 } : springs.sheet}
                className={cn(
                  'fixed z-50 flex flex-col bg-[var(--rof-pine)] text-[var(--rof-ivory)] border-[var(--hairline)] focus:outline-none',
                  side === 'right'
                    ? 'inset-y-0 right-0 w-full max-w-md border-l'
                    : 'inset-x-0 bottom-0 max-h-[88svh] rounded-t-[4px] border-t',
                  'md:inset-y-0 md:right-0 md:left-auto md:w-full md:max-w-md md:rounded-none md:border-l md:border-t-0'
                )}
              >
                <div className="flex items-center justify-between border-b border-[var(--hairline)] px-6 py-4">
                  <div>
                    {title && (
                      <DialogPrimitive.Title className="text-xl font-display font-medium tracking-tight text-[var(--rof-ivory)]">
                        {title}
                      </DialogPrimitive.Title>
                    )}
                    {description && (
                      <DialogPrimitive.Description className="text-xs text-[var(--rof-sage)] font-sans mt-0.5">
                        {description}
                      </DialogPrimitive.Description>
                    )}
                  </div>
                  <DialogPrimitive.Close asChild>
                    <button
                      type="button"
                      aria-label="Close panel"
                      className="h-11 w-11 -mr-2 flex items-center justify-center rounded-[2px] border border-transparent hover:border-[var(--hairline)] text-[var(--rof-sage)] hover:text-[var(--rof-ivory)] transition-colors cursor-pointer"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </DialogPrimitive.Close>
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
              </motion.div>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        )}
      </AnimatePresence>
    </DialogPrimitive.Root>
  )
}
