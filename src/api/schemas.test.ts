import { describe, it, expect } from 'vitest'
import {
  ProductSchema,
  CategorySchema,
  ReviewSchema,
  CustomerInfoSchema,
  OrderSchema,
} from './types'
import { normalizeProductReviewsResponse } from './client'

describe('Data Contracts and Zod Schemas', () => {
  it('validates product payloads against ProductSchema including Cloudinary & Category fields', () => {
    const sampleProduct = {
      id: 'prod-1',
      slug: 'destined-for-riches-cards-green',
      name: 'Destined For Riches — Cards Tee',
      colour: 'Forest Green',
      colourKey: 'green' as const,
      swatch: '#146B48',
      print: 'High-density screen print',
      price: 28000,
      blurb: 'Heavyweight 260 GSM combed cotton.',
      ground: 'bone' as const,
      zoomOrigin: '50% 42%',
      images: ['https://res.cloudinary.com/demo/image/upload/v1/rof/products/cards-green.png'],
      cloudinaryImages: [
        {
          publicId: 'rof/products/cards-green',
          url: 'https://res.cloudinary.com/demo/image/upload/v1/rof/products/cards-green.png',
        },
      ],
      categoryId: 'cat-1',
      categorySlug: 'destined-series',
      categoryName: 'Destined Series',
      position: 1,
      published: true,
      variants: [
        { size: 'S' as const, stock: 10 },
        { size: 'M' as const, stock: 15 },
        { size: 'L' as const, stock: 20 },
        { size: 'XL' as const, stock: 10 },
        { size: 'XXL' as const, stock: 5 },
      ],
    }

    const result = ProductSchema.safeParse(sampleProduct)
    expect(result.success).toBe(true)
  })

  it('validates category and review payloads against CategorySchema and ReviewSchema', () => {
    const validCategory = {
      id: 'cat-1',
      slug: 'destined-series',
      name: 'Destined Series',
      subtitle: 'SIGNATURE GRAPHIC CAPSULE',
      description: 'Our flagship storytelling capsule.',
      bannerImageUrl: 'https://res.cloudinary.com/demo/image/upload/v1/rof/categories/banner.png',
      active: true,
      featured: true,
      productCount: 2,
    }
    expect(CategorySchema.safeParse(validCategory).success).toBe(true)

    const validReview = {
      id: 'rev-1',
      productId: 'prod-1',
      authorName: 'Chidi Okonkwo',
      rating: 5,
      title: 'Unmatched fabric weight',
      comment: 'Heavyweight drape and crisp print.',
      verifiedPurchase: true,
      sizePurchased: 'L',
      createdAt: new Date().toISOString(),
    }
    expect(ReviewSchema.safeParse(validReview).success).toBe(true)
  })

  it('validates customer contact coordinates correctly', () => {
    const validCustomer = {
      name: 'Olumide Adeleke',
      phone: '+234 803 123 4567',
      email: 'olumide@example.ng',
      address: '12 Marina Street',
      city: 'Lagos Island',
      state: 'Lagos',
    }
    expect(CustomerInfoSchema.safeParse(validCustomer).success).toBe(true)

    const invalidEmail = { ...validCustomer, email: 'not-an-email' }
    expect(CustomerInfoSchema.safeParse(invalidEmail).success).toBe(false)

    const shortName = { ...validCustomer, name: 'A' }
    expect(CustomerInfoSchema.safeParse(shortName).success).toBe(false)
  })

  it('validates order payloads against OrderSchema', () => {
    const sampleOrder = {
      id: 'ROF-849102',
      userId: 'usr-customer-1',
      customer: {
        name: 'Chidi Okonkwo',
        phone: '08031234567',
        email: 'chidi@rofrage.com',
        address: '14 Admiralty Way',
        city: 'Lekki',
        state: 'Lagos',
      },
      items: [
        {
          productId: 'prod-1',
          name: 'Destined For Riches — Cards Tee',
          colour: 'Forest Green',
          size: 'L' as const,
          qty: 1,
          unitPrice: 28000,
          image: '/images/tees/cards-green.png',
        },
      ],
      subtotal: 28000,
      fee: 2500,
      discount: 0,
      total: 30500,
      payment: {
        method: 'paystack' as const,
        status: 'paid' as const,
        reference: 'ROF-PAY-849102',
      },
      status: 'confirmed' as const,
      createdAt: new Date().toISOString(),
      history: [
        {
          status: 'received' as const,
          timestamp: new Date().toISOString(),
          note: 'Order received',
        },
      ],
    }

    const result = OrderSchema.safeParse(sampleOrder)
    expect(result.success).toBe(true)
  })

  it('normalizes both paginated Review[] arrays and summary-object payloads safely', () => {
    const sampleReview = {
      id: 'rev-1',
      productId: 'prod-1',
      authorName: 'Chidi Okafor',
      rating: 5,
      title: 'Heavyweight drape',
      comment: 'Clean cut.',
      verifiedPurchase: true,
      sizePurchased: 'L' as const,
      approved: true,
      createdAt: '2026-11-09T12:00:00Z',
    }

    const normalizedFromArray = normalizeProductReviewsResponse([sampleReview], {
      page: 1,
      limit: 20,
      totalItems: 1,
      totalPages: 1,
    })
    expect(normalizedFromArray.summary.averageRating).toBe(5)
    expect(normalizedFromArray.summary.totalReviews).toBe(1)
    expect(normalizedFromArray.items).toHaveLength(1)

    const normalizedFromEmpty = normalizeProductReviewsResponse(undefined)
    expect(normalizedFromEmpty.summary.averageRating).toBe(0)
    expect(normalizedFromEmpty.summary.totalReviews).toBe(0)
    expect(normalizedFromEmpty.items).toEqual([])
  })
})
