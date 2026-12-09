import React from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { X, Ruler } from 'lucide-react'
import { initialContentConfig } from '@/content/config'
import { DiamondMark } from './Logo'

export interface SizeGuideProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Accessible SizeGuide Modal built with Radix Dialog.
 * Renders verified garment flat measurements from brand config.
 */
export const SizeGuide: React.FC<SizeGuideProps> = ({ open, onOpenChange }) => {
  const { sizeGuide } = initialContentConfig.help

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/65" />
        <DialogPrimitive.Content
          data-tone="ink"
          className="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-[4px] bg-[var(--rof-pine)] text-[var(--rof-ivory)] border border-[var(--rof-brass)]/50 p-6 shadow-xl focus:outline-none"
        >
          <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-4 mb-4">
            <div className="flex items-center gap-2.5">
              <Ruler className="h-4 w-4 text-[var(--rof-brass)]" aria-hidden="true" />
              <DialogPrimitive.Title className="font-display text-2xl font-medium text-[var(--rof-ivory)]">
                Size Guide &amp; Fit
              </DialogPrimitive.Title>
            </div>
            <DialogPrimitive.Close asChild>
              <button
                type="button"
                aria-label="Close size guide"
                className="h-10 w-10 -mr-2 flex items-center justify-center text-[var(--rof-sage)] hover:text-[var(--rof-ivory)] rounded-[2px] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </DialogPrimitive.Close>
          </div>

          <DialogPrimitive.Description className="text-sm text-[var(--rof-sage)] font-sans leading-relaxed mb-5">
            {sizeGuide.note} Intentionally boxy drop-shoulder silhouette. Choose your true size for a relaxed streetwear drape, or size down for a closer fit.
          </DialogPrimitive.Description>

          <div className="overflow-x-auto border border-[var(--hairline)] rounded-[2px]">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-[var(--hairline)] bg-[var(--rof-pine-deep)] text-[var(--rof-brass)]">
                  <th className="py-2.5 px-3 font-medium">Size</th>
                  <th className="py-2.5 px-3 font-medium">Chest (cm)</th>
                  <th className="py-2.5 px-3 font-medium">Length (cm)</th>
                  <th className="py-2.5 px-3 font-medium">Shoulder (cm)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--hairline)]">
                {sizeGuide.measurements.map((row) => (
                  <tr key={row.size} className="hover:bg-[var(--surface-tint)]">
                    <td className="py-2.5 px-3 font-semibold text-[var(--rof-ivory)]">{row.size}</td>
                    <td className="py-2.5 px-3 text-[var(--rof-sage)]">{row.chestCm}</td>
                    <td className="py-2.5 px-3 text-[var(--rof-sage)]">{row.lengthCm}</td>
                    <td className="py-2.5 px-3 text-[var(--rof-sage)]">{row.shoulderCm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 pt-4 border-t border-[var(--hairline)] flex items-center justify-between text-xs font-mono text-[var(--rof-sage)]">
            <span className="inline-flex items-center gap-1.5">
              <DiamondMark size={5} accent filled />
              <span>320 GSM Combed Cotton</span>
            </span>
            <span>Lagos Cut</span>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
