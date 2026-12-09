import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import { SizeSelector } from './SizeSelector'
import { StockIndicator } from './StockIndicator'
import { CartItem } from './CartItem'
import { PrimaryButton, SecondaryButton, AccentButton } from './Button'

describe('ROF Design System Components', () => {
  it('SizeSelector leaves size unselected initially, marks sold-out sizes disabled, and displays validation error', () => {
    const onSelect = vi.fn()
    const variants = [
      { size: 'S' as const, stock: 4 },
      { size: 'M' as const, stock: 0 },
      { size: 'L' as const, stock: 12 },
    ]

    const { getByRole, getByText } = render(
      <SizeSelector
        variants={variants}
        selectedSize={null}
        onSelectSize={onSelect}
        validationError="Please select a size before adding to your bag."
      />
    )

    const sBtn = getByRole('radio', { name: /^Size S/i })
    const mBtn = getByRole('radio', { name: /^Size M/i })
    const lBtn = getByRole('radio', { name: /^Size L/i })

    expect(sBtn.getAttribute('aria-checked')).toBe('false')
    expect(lBtn.getAttribute('aria-checked')).toBe('false')
    expect(mBtn.hasAttribute('disabled')).toBe(true)
    expect(getByRole('alert').textContent).toContain('Please select a size')
    expect(getByText('Out')).toBeTruthy()

    fireEvent.click(lBtn)
    expect(onSelect).toHaveBeenCalledWith('L')
  })

  it('StockIndicator reflects real inventory thresholds accurately', () => {
    const { rerender, getByRole } = render(
      <StockIndicator stock={0} selectedSize="M" />
    )
    expect(getByRole('status').textContent).toContain('Out of stock in size M')

    rerender(<StockIndicator stock={3} selectedSize="S" />)
    expect(getByRole('status').textContent).toContain('Low stock: 3 pieces left in size S')

    rerender(<StockIndicator stock={14} selectedSize="L" />)
    expect(getByRole('status').textContent).toContain('In stock (14 available in size L)')
  })

  it('CartItem renders real thumbnail, variant details, and fires quantity/remove callbacks', () => {
    const onUpdateQty = vi.fn()
    const onRemove = vi.fn()

    const { getByAltText, getByText, getByLabelText } = render(
      <CartItem
        item={{
          productId: 'prod-1',
          name: 'Destined Cards Tee',
          colour: 'Forest Green',
          size: 'L',
          qty: 2,
          unitPrice: 30000,
          image: '/images/destined-cards-green.webp',
        }}
        onUpdateQty={onUpdateQty}
        onRemove={onRemove}
      />
    )

    const img = getByAltText('Destined Cards Tee in Forest Green') as HTMLImageElement
    expect(img.getAttribute('src')).toBe('/images/destined-cards-green.webp')
    expect(getByText(/Forest Green/)).toBeTruthy()
    expect(getByText(/Size L/)).toBeTruthy()

    fireEvent.click(getByLabelText('Increase quantity of Destined Cards Tee'))
    expect(onUpdateQty).toHaveBeenCalledWith('prod-1', 'L', 3)

    fireEvent.click(getByLabelText('Remove Destined Cards Tee size L from bag'))
    expect(onRemove).toHaveBeenCalledWith('prod-1', 'L')
  })

  it('Button variants enforce loading and disabled accessibility attributes', () => {
    const { getByRole } = render(
      <div>
        <PrimaryButton loading>Saving</PrimaryButton>
        <AccentButton>Accent</AccentButton>
        <SecondaryButton disabled>Disabled</SecondaryButton>
      </div>
    )

    const savingBtn = getByRole('button', { name: /Saving/i })
    expect(savingBtn.getAttribute('aria-busy')).toBe('true')
    expect(savingBtn.hasAttribute('disabled')).toBe(true)

    const disabledBtn = getByRole('button', { name: /Disabled/i })
    expect(disabledBtn.hasAttribute('disabled')).toBe(true)
  })
})
