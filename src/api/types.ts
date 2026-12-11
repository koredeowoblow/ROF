import { z } from 'zod'

export const ProductVariantSchema = z.object({
  size: z.enum(['S', 'M', 'L', 'XL', 'XXL']),
  stock: z.number().int().min(0),
})

export type Variant = z.infer<typeof ProductVariantSchema>

export const CloudinaryImageSchema = z.object({
  publicId: z.string(),
  url: z.string(),
  width: z.number().optional(),
  height: z.number().optional(),
  format: z.string().optional(),
})

export type CloudinaryImage = z.infer<typeof CloudinaryImageSchema>

export const ProductSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  colour: z.string(),
  colourKey: z.enum(['green', 'white', 'black']),
  swatch: z.string(),
  print: z.string(),
  lookLabel: z.string().optional(),
  shortTitle: z.string().optional(),
  fabricWeight: z.string().optional(),
  fitCut: z.string().optional(),
  printMethod: z.string().optional(),
  careNote: z.string().optional(),
  price: z.number().int().positive(),
  blurb: z.string(),
  ground: z.enum(['ink', 'bone']),
  zoomOrigin: z.string().default('50% 50%'),
  images: z.array(z.string()),
  cloudinaryImages: z.array(CloudinaryImageSchema).optional(),
  thumbnailUrl: z.string().optional(),
  categoryId: z.string().nullable().optional(),
  categorySlug: z.string().optional(),
  categoryName: z.string().optional(),
  tags: z.array(z.string()).optional(),
  featured: z.boolean().optional(),
  isNewArrival: z.boolean().optional(),
  isBestSeller: z.boolean().optional(),
  ratingAverage: z.number().optional(),
  reviewCount: z.number().optional(),
  pairId: z.string().optional(),
  position: z.number().int(),
  published: z.boolean(),
  variants: z.array(ProductVariantSchema),
})

export type Product = z.infer<typeof ProductSchema>

export const CategorySchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  subtitle: z.string().optional().default(''),
  description: z.string().optional().default(''),
  bannerImageUrl: z.string().optional().default(''),
  bannerPublicId: z.string().optional().default(''),
  accentColor: z.string().optional().default('#146B48'),
  position: z.number().int().optional().default(1),
  active: z.boolean().optional().default(true),
  featured: z.boolean().optional().default(false),
  productCount: z.number().int().optional().default(0),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
})

export type Category = z.infer<typeof CategorySchema>

export interface CategoryPageData {
  category: Category
  products: Product[]
  facets: {
    colourKeys: string[]
    sizes: string[]
    priceRange: { min: number; max: number }
  }
  pagination: {
    page: number
    limit: number
    totalItems: number
    totalPages: number
    hasNextPage: boolean
    hasPrevPage: boolean
  }
}

export const ReviewSchema = z.object({
  id: z.string(),
  productId: z.string(),
  userId: z.string().nullable().optional(),
  authorName: z.string(),
  rating: z.number().int().min(1).max(5),
  title: z.string().optional().default(''),
  comment: z.string(),
  verifiedPurchase: z.boolean().optional().default(false),
  sizePurchased: z.enum(['S', 'M', 'L', 'XL', 'XXL', '']).optional().default(''),
  approved: z.boolean().optional().default(true),
  createdAt: z.string(),
})

export type Review = z.infer<typeof ReviewSchema>

export interface ProductReviewsResponse {
  summary: {
    averageRating: number
    totalReviews: number
  }
  items: Review[]
  pagination?: {
    page: number
    limit: number
    totalItems: number
    totalPages: number
  }
}

export interface WishlistData {
  userId: string
  productIds: string[]
  count: number
  products: Product[]
  action?: 'added' | 'removed'
}

export const CustomerInfoSchema = z.object({
  name: z.string().min(2, 'Full name is required'),
  phone: z.string().min(10, 'Valid Nigerian phone number required'),
  email: z.string().email('Valid email address required'),
  address: z.string().min(5, 'Street address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  notes: z.string().optional(),
})

export type CustomerInfo = z.infer<typeof CustomerInfoSchema>

export const OrderItemSchema = z.object({
  productId: z.string(),
  name: z.string(),
  colour: z.string(),
  size: z.enum(['S', 'M', 'L', 'XL', 'XXL']),
  qty: z.number().int().positive(),
  unitPrice: z.number().int().positive(),
  image: z.string(),
})

export type OrderItem = z.infer<typeof OrderItemSchema>

export const OrderStatusEnum = z.enum([
  'received',
  'confirmed',
  'packed',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'refunded',
])

export type OrderStatus = z.infer<typeof OrderStatusEnum>

export const PaymentMethodEnum = z.enum([
  'paystack',
  'stripe',
  'flutterwave',
  'bank_transfer',
  'delivery',
])
export type PaymentMethod = z.infer<typeof PaymentMethodEnum>

export const PaymentStatusEnum = z.enum(['pending', 'paid', 'failed'])
export type PaymentStatus = z.infer<typeof PaymentStatusEnum>

export const OrderHistoryItemSchema = z.object({
  status: OrderStatusEnum,
  timestamp: z.string(),
  note: z.string().optional(),
})

export type OrderHistoryItem = z.infer<typeof OrderHistoryItemSchema>

export interface OrderTrackingStep {
  key: string
  label: string
  completed: boolean
  active: boolean
  timestamp: string | null
  note: string | null
}

export interface OrderTrackingInfo {
  currentStageIndex: number
  totalStages: number
  progressPercentage: number
  isTerminalException: boolean
  estimatedDelivery: string
  steps: OrderTrackingStep[]
}

export const OrderSchema = z.object({
  id: z.string(), // Format: ROF-XXXXXX
  userId: z.string().nullable().optional(),
  customer: CustomerInfoSchema,
  items: z.array(OrderItemSchema),
  subtotal: z.number().int(),
  fee: z.number().int(),
  discount: z.number().int().default(0),
  discountCode: z.string().optional(),
  total: z.number().int(),
  payment: z.object({
    method: PaymentMethodEnum,
    status: PaymentStatusEnum,
    reference: z.string(),
  }),
  status: OrderStatusEnum,
  notes: z.string().optional(),
  internalNotes: z.string().optional(),
  courier: z.string().optional(),
  trackingNumber: z.string().optional(),
  createdAt: z.string(),
  history: z.array(OrderHistoryItemSchema),
})

export type Order = z.infer<typeof OrderSchema> & {
  accessToken?: string
  tracking?: OrderTrackingInfo
}

export const MessageReplySchema = z.object({
  sender: z.string(),
  message: z.string(),
  timestamp: z.string(),
})

export type MessageReply = z.infer<typeof MessageReplySchema>

export const ContactMessageSchema = z.object({
  id: z.string().optional(),
  userId: z.string().nullable().optional(),
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().optional(),
  subject: z.string().optional(),
  orderId: z.string().optional(),
  message: z.string().min(5, 'Message must be at least 5 characters'),
  createdAt: z.string().optional(),
  handled: z.boolean().default(false),
  replies: z.array(MessageReplySchema).optional(),
})

export type ContactMessage = z.infer<typeof ContactMessageSchema>

export const DiscountSchema = z.object({
  id: z.string(),
  code: z.string().min(3),
  type: z.enum(['percentage', 'fixed']),
  value: z.number().positive(),
  minOrder: z.number().int().default(0),
  expiresAt: z.string().nullable().optional(),
  usageLimit: z.number().int().nullable().optional(),
  usedCount: z.number().int().default(0),
  active: z.boolean().default(true),
})

export type Discount = z.infer<typeof DiscountSchema>

export const AuditEntrySchema = z.object({
  id: z.string(),
  action: z.string(),
  entity: z.string(),
  entityId: z.string(),
  user: z.string(),
  details: z.string(),
  timestamp: z.string(),
})

export type AuditEntry = z.infer<typeof AuditEntrySchema>

export interface AuthUser {
  id: string
  name: string
  email: string
  phone?: string
  role: 'Customer' | 'Staff' | 'Owner' | 'customer' | 'admin'
  address?: string
  city?: string
  state?: string
}

export function isAdminRole(role?: string | null): boolean {
  const normalized = String(role || '').trim().toLowerCase()
  return normalized === 'owner' || normalized === 'staff' || normalized === 'admin'
}

export interface CustomerSession {
  authenticated: boolean
  token: string
  user: AuthUser
}
