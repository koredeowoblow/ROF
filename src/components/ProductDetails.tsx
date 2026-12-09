import React from 'react'
import { Product } from '@/api/types'
import { formatNaira } from '@/lib/money'

export interface ProductDetailsProps {
  product: Product
}

/**
 * ProductDetails
 * Structured garment specification ledger.
 */
export const ProductDetails: React.FC<ProductDetailsProps> = ({ product }) => {
  const specs = [
    { label: 'Silhouette', value: 'Oversized boxy streetwear cut with dropped shoulders' },
    { label: 'Fabrication', value: '320 GSM 100% combed cotton, 1.25" ribbed collar' },
    { label: 'Graphic Print', value: product.print },
    {
      label: 'Dispatch',
      value: `Lagos 1–2 business days (${formatNaira(2500)}) • Nationwide 3–5 days (${formatNaira(4500)})`,
    },
  ]

  return (
    <dl className="divide-y divide-[var(--hairline)] border-t border-b border-[var(--hairline)] text-sm font-sans">
      {specs.map((row) => (
        <div key={row.label} className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
          <dt className="text-xs font-mono uppercase tracking-[0.08em] text-[var(--muted)]">
            {row.label}
          </dt>
          <dd className="sm:col-span-2 text-[var(--fg)] leading-relaxed">
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
