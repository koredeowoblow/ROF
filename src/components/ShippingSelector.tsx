import React, { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Truck, ArrowRight } from 'lucide-react'
import { initialContentConfig } from '@/content/config'
import { formatNaira } from '@/lib/money'
import { cn } from '@/lib/utils'

type RegionKey = 'lagos' | 'abuja' | 'ph' | 'nationwide'

/**
 * ShippingSelector
 * Displays available Nigerian delivery regions, transparent shipping costs from brand config,
 * dispatch timelines, and a direct link to the full shipping policy.
 */
export const ShippingSelector: React.FC<{ className?: string }> = ({ className }) => {
  const { lagosFee, interstateFee, dispatchWindow } = initialContentConfig.delivery
  const [selectedRegion, setSelectedRegion] = useState<RegionKey>('lagos')

  const regions: Record<
    RegionKey,
    { label: string; regionName: string; estimate: string; cost: number; courier: string }
  > = {
    lagos: {
      label: 'Lagos',
      regionName: 'Lagos State',
      estimate: '1 to 2 business days',
      cost: lagosFee.value,
      courier: 'Dedicated Studio Courier',
    },
    abuja: {
      label: 'Abuja',
      regionName: 'Abuja FCT',
      estimate: '2 to 4 business days',
      cost: interstateFee.value,
      courier: 'Express Air Dispatch',
    },
    ph: {
      label: 'Port Harcourt',
      regionName: 'Rivers State',
      estimate: '2 to 4 business days',
      cost: interstateFee.value,
      courier: 'Express Air Dispatch',
    },
    nationwide: {
      label: 'Other States',
      regionName: 'All Other Nigerian States',
      estimate: '3 to 5 business days',
      cost: interstateFee.value,
      courier: 'Registered Nationwide Courier',
    },
  }

  const active = regions[selectedRegion]

  return (
    <div className={cn('flex flex-col justify-between gap-6', className)}>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Truck className="h-5 w-5 text-[var(--acc)]" aria-hidden="true" />
            <h3 className="font-display text-2xl sm:text-3xl font-medium text-[var(--fg)]">
              Delivery &amp; Shipping
            </h3>
          </div>
          <span className="font-mono text-sm font-semibold text-[var(--fg)]">
            {formatNaira(active.cost)}
          </span>
        </div>

        <p className="text-sm text-[var(--muted)] font-sans leading-relaxed">
          {dispatchWindow.value} Select a region to view shipping cost and courier timeline:
        </p>

        {/* Region Selector */}
        <div
          role="radiogroup"
          aria-label="Delivery region"
          className="grid grid-cols-2 sm:grid-cols-4 gap-2"
        >
          {(Object.keys(regions) as RegionKey[]).map((key) => {
            const isSelected = selectedRegion === key
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelectedRegion(key)}
                className={cn(
                  'min-h-[44px] px-3 py-2 text-xs font-mono uppercase tracking-[0.06em] border rounded-xl transition-colors cursor-pointer text-center',
                  isSelected
                    ? 'bg-[#2B3BFF] text-[#F4F4F0] border-[#2B3BFF] font-semibold'
                    : 'bg-[var(--card-subtle)] text-[var(--text-primary)] border-[var(--border-strong)] hover:border-[#2B3BFF]'
                )}
              >
                {regions[key].label}
              </button>
            )
          })}
        </div>

        {/* Immediate Estimate Readout */}
        <div
          role="status"
          className="p-4 border border-[var(--hairline)] bg-[var(--surface-tint)] rounded-[2px] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-sans"
        >
          <div>
            <span className="font-mono text-[11px] uppercase text-[var(--muted)] block">Region</span>
            <span className="font-medium text-[var(--fg)]">{active.regionName}</span>
          </div>
          <div>
            <span className="font-mono text-[11px] uppercase text-[var(--muted)] block">Estimate</span>
            <span className="font-medium text-[var(--fg)]">{active.estimate}</span>
          </div>
          <div>
            <span className="font-mono text-[11px] uppercase text-[var(--muted)] block">Courier</span>
            <span className="font-medium text-[var(--fg)]">{active.courier}</span>
          </div>
        </div>
      </div>

      <div>
        <Link
          to="/help"
          hash="delivery"
          className="inline-flex items-center gap-2 text-xs font-sans font-medium uppercase tracking-[0.06em] text-[var(--fg)] hover:underline underline-offset-4 py-1"
        >
          <span>Full Shipping Policy</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}
