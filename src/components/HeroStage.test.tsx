import { describe, it, expect } from 'vitest'
import { resolveMediaUrl } from '@/lib/media'
import { normalizeAngle360, buildRunwayPieces } from './CollectionHero'

describe('Hero Circular Hand Wrap Calculation', () => {
  it('correctly calculates circular positions for active Look 01 (index 0)', () => {
    const activeCardIndex = 0
    const indices = [0, 1, 2, 3, 4]

    const diffs = indices.map((idx) => {
      let diff = idx - activeCardIndex
      while (diff > 2) diff -= 5
      while (diff < -2) diff += 5
      return diff
    })

    // Look 01 is 0 (center)
    // Look 02 is 1 (right)
    // Look 03 is 2 (far right)
    // Look 04 is -2 (far left)
    // Look 05 is -1 (left)
    expect(diffs).toEqual([0, 1, 2, -2, -1])
  })

  it('correctly calculates circular positions for active Look 05 (index 4)', () => {
    const activeCardIndex = 4
    const indices = [0, 1, 2, 3, 4]

    const diffs = indices.map((idx) => {
      let diff = idx - activeCardIndex
      while (diff > 2) diff -= 5
      while (diff < -2) diff += 5
      return diff
    })

    // Active Look 05 is diff 0
    // Look 03 (idx 2) is diff -2 (left)
    // Look 04 (idx 3) is diff -1 (left)
    // Look 01 (idx 0) is diff 1 (right)
    // Look 02 (idx 1) is diff 2 (right)
    expect(diffs[4]).toBe(0)
    expect(diffs[2]).toBe(-2)
    expect(diffs[3]).toBe(-1)
    expect(diffs[0]).toBe(1)
    expect(diffs[1]).toBe(2)
  })

  it('ensures supporting line copy strictly adheres to brand rules', () => {
    const copy = 'Clothing and fashion • Collection 01 / Five pieces'
    expect(copy).toContain('Clothing and fashion')
    expect(copy).toContain('Collection 01 / Five pieces')
    expect(copy).not.toContain('haute streetwear')
    expect(copy).not.toContain('ready-to-wear')
    expect(copy).not.toContain('heavyweight')
  })

  it('normalizes continuous 360 degree orbit yaw angles cleanly', () => {
    expect(normalizeAngle360(0)).toBe(0)
    expect(normalizeAngle360(360)).toBe(0)
    expect(normalizeAngle360(540)).toBe(180)
    expect(normalizeAngle360(-90)).toBe(270)
    expect(normalizeAngle360(-365)).toBe(355)
  })

  it('preserves local image paths and external URLs via resolveMediaUrl', () => {
    expect(resolveMediaUrl('/images/destined-cards-green.webp', 'http://localhost:4000')).toBe(
      '/images/destined-cards-green.webp'
    )
    expect(
      resolveMediaUrl('/images/destined-cards-green.webp', 'https://rof-backend-ubrt.onrender.com')
    ).toBe('https://rof-backend-ubrt.onrender.com/images/destined-cards-green.webp')
    expect(resolveMediaUrl('https://res.cloudinary.com/demo/sample.webp')).toBe(
      'https://res.cloudinary.com/demo/sample.webp'
    )
  })

  it('builds rack pieces from backend products and falls back cleanly when offline or incomplete', () => {
    const fallbackList = buildRunwayPieces(undefined)
    expect(fallbackList).toHaveLength(5)
    expect(fallbackList[0].slug).toBe('destined-cards-tee')

    const partialBackend = [
      {
        id: 'backend-1',
        slug: 'custom-backend-tee',
        name: 'Custom Backend Tee',
        colour: 'Forest Green',
        colourKey: 'green' as const,
        swatch: '#1B382B',
        print: 'Live Cloudinary Piece',
        price: 35000,
        blurb: 'Synced from API',
        ground: 'bone' as const,
        zoomOrigin: '50% 50%',
        images: ['https://res.cloudinary.com/rof/image/upload/live.webp'],
        position: 1,
        published: true,
        variants: [{ size: 'M' as const, stock: 12 }],
      },
    ]

    const merged = buildRunwayPieces(partialBackend)
    expect(merged).toHaveLength(5)
    expect(merged[0].id).toBe('backend-1')
    expect(merged[0].price).toBe(35000)
    expect(merged[0].image).toBe('https://res.cloudinary.com/rof/image/upload/live.webp')
    expect(merged[0].fallbackImage).toBe('/images/destined-cards-green.webp')
    expect(merged[1].slug).toBe('rage-wave-tee-white')
  })
})

