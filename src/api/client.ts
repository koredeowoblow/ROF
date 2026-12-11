import {
  Product,
  Category,
  CategoryPageData,
  Order,
  OrderStatus,
  ContactMessage,
  Discount,
  AuditEntry,
  AuthUser,
  CustomerSession,
  ProductReviewsResponse,
  Review,
  WishlistData,
  CloudinaryImage,
  isAdminRole,
} from './types'

function resolveApiBase(): string {
  const raw = (
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_BACKEND_URL ||
    '/api/v1'
  )
    .toString()
    .trim()
    .replace(/\/+$/, '')

  if (!raw || raw === '/api/v1' || raw.endsWith('/api/v1') || raw.endsWith('/v1')) {
    return raw || '/api/v1'
  }
  return `${raw}/api/v1`
}

export const API_BASE = resolveApiBase()

const STORAGE_KEYS = {
  ADMIN_SESSION: 'rof_admin_session',
  CUSTOMER_SESSION: 'rof_customer_session',
  ORDER_TOKENS: 'rof_order_tokens',
}

interface AdminSession {
  authenticated: boolean
  token: string
  user?: AuthUser
  timestamp?: number
}

function getStorageItem<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function setStorageItem<T>(key: string, value: T | null): void {
  if (typeof window === 'undefined') return
  try {
    if (value === null) {
      localStorage.removeItem(key)
    } else {
      localStorage.setItem(key, JSON.stringify(value))
    }
    window.dispatchEvent(new Event('rof:auth-change'))
  } catch {
    // Ignore storage quota errors
  }
}

export function getAdminSession(): AdminSession | null {
  return getStorageItem<AdminSession | null>(STORAGE_KEYS.ADMIN_SESSION, null)
}

export function getCustomerSession(): CustomerSession | null {
  return getStorageItem<CustomerSession | null>(STORAGE_KEYS.CUSTOMER_SESSION, null)
}

function saveOrderAccessToken(orderId: string, accessToken?: string): void {
  if (!orderId || !accessToken) return
  const map = getStorageItem<Record<string, string>>(STORAGE_KEYS.ORDER_TOKENS, {})
  map[orderId.toUpperCase()] = accessToken
  setStorageItem(STORAGE_KEYS.ORDER_TOKENS, map)
}

function getOrderAccessToken(orderId: string): string | undefined {
  if (!orderId) return undefined
  const map = getStorageItem<Record<string, string>>(STORAGE_KEYS.ORDER_TOKENS, {})
  return map[orderId.toUpperCase()]
}

export async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error(`Failed to read file: ${file.name}`))
    reader.readAsDataURL(file)
  })
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
  authMode?: 'customer' | 'admin' | 'auto'
  orderAccessToken?: string
}

interface ApiEnvelope<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
  pagination?: {
    page: number
    limit: number
    totalItems: number
    totalPages: number
    hasNextPage: boolean
    hasPrevPage: boolean
  }
}

async function httpRequest<T>(path: string, options: RequestOptions = {}): Promise<ApiEnvelope<T>> {
  const { body, authMode = 'auto', orderAccessToken, headers: customHeaders, ...rest } = options

  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(customHeaders as Record<string, string>),
  }

  if (body !== undefined && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }

  // Resolve authentication token (never attach stale tokens to login/register calls)
  const isPublicAuthMutation =
    path === '/auth/login' || path === '/auth/register' || path === '/admin/login'
  const isAdminPath = path.startsWith('/admin')
  const effectiveMode = authMode === 'auto' ? (isAdminPath ? 'admin' : 'customer') : authMode

  if (!isPublicAuthMutation) {
    if (effectiveMode === 'admin') {
      const adminSession = getAdminSession()
      const customerSession = getCustomerSession()
      const token =
        adminSession?.token ||
        (isAdminRole(customerSession?.user?.role) ? customerSession?.token : undefined)
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }
    } else {
      const customerSession = getCustomerSession()
      const adminSession = getAdminSession()
      const token = customerSession?.token || adminSession?.token
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }
    }
  }

  if (orderAccessToken) {
    headers['X-Order-Access-Token'] = orderAccessToken
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers,
    body:
      body === undefined
        ? undefined
        : body instanceof FormData
        ? body
        : JSON.stringify(body),
  })

  const json = await response.json().catch(() => null)

  if (!response.ok || (json && json.success === false)) {
    const errorMessage =
      json?.error?.message ||
      json?.message ||
      `Request failed with status ${response.status}`
    throw new Error(errorMessage)
  }

  return json as ApiEnvelope<T>
}

export function normalizeProductReviewsResponse(
  payload: ProductReviewsResponse | Review[] | null | undefined,
  pagination?: ProductReviewsResponse['pagination'],
): ProductReviewsResponse {
  if (Array.isArray(payload)) {
    const items = payload
    const totalReviews = pagination?.totalItems ?? items.length
    const averageRating =
      items.length > 0
        ? Number(
            (
              items.reduce((sum, item) => sum + Number(item.rating || 0), 0) /
              items.length
            ).toFixed(2),
          )
        : 0
    return {
      summary: { averageRating, totalReviews },
      items,
      pagination,
    }
  }

  const items = Array.isArray(payload?.items) ? payload.items : []
  return {
    summary: payload?.summary ?? {
      averageRating: 0,
      totalReviews: items.length,
    },
    items,
    pagination: payload?.pagination ?? pagination,
  }
}

export const api = {
  // ==========================================
  // CUSTOMER AUTHENTICATION & PROFILE
  // ==========================================
  getCustomerSession(): CustomerSession | null {
    return getCustomerSession()
  },

  async registerCustomer(payload: {
    name: string
    email: string
    phone: string
    password: string
    address?: string
    city?: string
    state?: string
  }): Promise<CustomerSession> {
    const res = await httpRequest<{ authenticated: boolean; token: string; user: AuthUser }>(
      '/auth/register',
      {
        method: 'POST',
        body: {
          ...payload,
          email: payload.email.trim().toLowerCase(),
        },
        authMode: 'customer',
      },
    )
    const session: CustomerSession = {
      authenticated: true,
      token: res.data.token,
      user: res.data.user,
    }
    setStorageItem(STORAGE_KEYS.CUSTOMER_SESSION, session)
    return session
  },

  async loginCustomer(email: string, password: string): Promise<CustomerSession> {
    const normalizedEmail = email.trim().toLowerCase()
    const res = await httpRequest<{ authenticated: boolean; token: string; user: AuthUser }>(
      '/auth/login',
      {
        method: 'POST',
        body: { email: normalizedEmail, password },
        authMode: 'customer',
      },
    )
    const session: CustomerSession = {
      authenticated: true,
      token: res.data.token,
      user: res.data.user,
    }
    setStorageItem(STORAGE_KEYS.CUSTOMER_SESSION, session)

    // Unified auth: sync studio session automatically when backend returns an admin role
    if (isAdminRole(res.data.user?.role)) {
      setStorageItem(STORAGE_KEYS.ADMIN_SESSION, {
        authenticated: true,
        token: res.data.token,
        user: res.data.user,
        timestamp: Date.now(),
      })
    } else {
      setStorageItem(STORAGE_KEYS.ADMIN_SESSION, null)
    }

    return session
  },

  async logoutCustomer(): Promise<void> {
    setStorageItem(STORAGE_KEYS.CUSTOMER_SESSION, null)
    setStorageItem(STORAGE_KEYS.ADMIN_SESSION, null)
  },

  async getCustomerProfile(): Promise<AuthUser> {
    const res = await httpRequest<AuthUser>('/auth/me', { authMode: 'customer' })
    const current = getCustomerSession()
    if (current) {
      setStorageItem(STORAGE_KEYS.CUSTOMER_SESSION, {
        ...current,
        user: res.data,
      })
    }
    return res.data
  },

  async updateCustomerProfile(payload: {
    name?: string
    phone?: string
    address?: string
    city?: string
    state?: string
  }): Promise<AuthUser> {
    const res = await httpRequest<AuthUser>('/auth/me', {
      method: 'PATCH',
      body: payload,
      authMode: 'customer',
    })
    const current = getCustomerSession()
    if (current) {
      setStorageItem(STORAGE_KEYS.CUSTOMER_SESSION, {
        ...current,
        user: res.data,
      })
    }
    return res.data
  },

  // ==========================================
  // PRODUCTS & CLOUDINARY UPLOADS
  // ==========================================
  async getProducts(params?: {
    colour?: string
    category?: string
    search?: string
    sort?: string
    featured?: boolean
    published?: boolean
    limit?: number
  }): Promise<Product[]> {
    const query = new URLSearchParams()
    if (params?.colour && params.colour !== 'all') query.set('colour', params.colour)
    if (params?.category && params.category !== 'all') query.set('category', params.category)
    if (params?.search) query.set('search', params.search)
    if (params?.sort) query.set('sort', params.sort)
    if (params?.featured !== undefined) query.set('featured', String(params.featured))
    if (params?.published !== undefined) query.set('published', String(params.published))
    query.set('limit', String(params?.limit || 100))

    const qs = query.toString()
    const res = await httpRequest<Product[]>(`/products${qs ? `?${qs}` : ''}`)
    return res.data
  },

  async getProductBySlug(slug: string): Promise<Product | undefined> {
    try {
      const res = await httpRequest<Product>(`/products/${encodeURIComponent(slug)}`)
      return res.data
    } catch {
      return undefined
    }
  },

  async getRelatedProducts(slug: string): Promise<Product[]> {
    try {
      const res = await httpRequest<Product[]>(`/products/${encodeURIComponent(slug)}/related`)
      return res.data
    } catch {
      return []
    }
  },

  async saveProduct(
    product: Product,
    options?: {
      imageFiles?: File[]
      replaceImages?: boolean
    },
  ): Promise<Product> {
    let uploadedImages: string[] | undefined
    if (options?.imageFiles && options.imageFiles.length > 0) {
      uploadedImages = await Promise.all(options.imageFiles.map((file) => fileToDataUrl(file)))
    }

    const res = await httpRequest<Product>(`/admin/products/${encodeURIComponent(product.id)}`, {
      method: 'PUT',
      authMode: 'admin',
      body: {
        ...product,
        ...(uploadedImages ? { uploadedImages, replaceImages: Boolean(options?.replaceImages) } : {}),
      },
    })
    return res.data
  },

  async uploadProductImages(
    productId: string,
    files: File[],
    replace = false,
  ): Promise<Product> {
    const dataUrls = await Promise.all(files.map((f) => fileToDataUrl(f)))
    const res = await httpRequest<Product>(
      `/admin/products/${encodeURIComponent(productId)}/images`,
      {
        method: 'POST',
        authMode: 'admin',
        body: {
          images: dataUrls,
          replace,
        },
      },
    )
    return res.data
  },

  async deleteProductImage(
    productId: string,
    payload: { publicId?: string; imageUrl?: string },
  ): Promise<Product> {
    const res = await httpRequest<Product>(
      `/admin/products/${encodeURIComponent(productId)}/images`,
      {
        method: 'DELETE',
        authMode: 'admin',
        body: payload,
      },
    )
    return res.data
  },

  async uploadToCloudinary(
    files: File[],
    folder = 'rof/products',
  ): Promise<{ images: CloudinaryImage[]; urls: string[] }> {
    const dataUrls = await Promise.all(files.map((f) => fileToDataUrl(f)))
    const res = await httpRequest<{ images: CloudinaryImage[]; urls: string[] }>(
      '/admin/uploads/cloudinary',
      {
        method: 'POST',
        authMode: 'admin',
        body: {
          images: dataUrls,
          folder,
        },
      },
    )
    return res.data
  },

  async deleteProduct(id: string): Promise<{ success: boolean }> {
    await httpRequest(`/admin/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      authMode: 'admin',
    })
    return { success: true }
  },

  // ==========================================
  // CATEGORIES & CATEGORY PAGE
  // ==========================================
  async getCategories(activeOnly = false): Promise<Category[]> {
    const qs = activeOnly ? '?active=true' : ''
    const res = await httpRequest<Category[]>(`/categories${qs}`)
    return res.data
  },

  async getCategoryPage(
    slug: string,
    params?: {
      colour?: string
      size?: string
      minPrice?: number
      maxPrice?: number
      search?: string
      sort?: string
      page?: number
      limit?: number
    },
  ): Promise<CategoryPageData> {
    const query = new URLSearchParams()
    if (params?.colour && params.colour !== 'all') query.set('colour', params.colour)
    if (params?.size && params.size !== 'all') query.set('size', params.size)
    if (params?.minPrice !== undefined) query.set('minPrice', String(params.minPrice))
    if (params?.maxPrice !== undefined) query.set('maxPrice', String(params.maxPrice))
    if (params?.search) query.set('search', params.search)
    if (params?.sort) query.set('sort', params.sort)
    if (params?.page) query.set('page', String(params.page))
    if (params?.limit) query.set('limit', String(params.limit))

    const qs = query.toString()
    const res = await httpRequest<CategoryPageData>(
      `/categories/${encodeURIComponent(slug)}${qs ? `?${qs}` : ''}`,
    )
    return res.data
  },

  async saveCategory(
    category: Partial<Category> & { id: string; slug: string; name: string },
    bannerFile?: File,
  ): Promise<Category> {
    let uploadedImages: string[] | undefined
    if (bannerFile) {
      uploadedImages = [await fileToDataUrl(bannerFile)]
    }
    const res = await httpRequest<Category>(
      `/admin/categories/${encodeURIComponent(category.id)}`,
      {
        method: 'PUT',
        authMode: 'admin',
        body: {
          ...category,
          ...(uploadedImages ? { uploadedImages } : {}),
        },
      },
    )
    return res.data
  },

  async deleteCategory(id: string): Promise<{ deleted: boolean }> {
    const res = await httpRequest<{ deleted: boolean }>(
      `/admin/categories/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        authMode: 'admin',
      },
    )
    return res.data
  },

  // ==========================================
  // REVIEWS & WISHLIST
  // ==========================================
  async getProductReviews(slug: string): Promise<ProductReviewsResponse> {
    const res = await httpRequest<ProductReviewsResponse | Review[]>(
      `/products/${encodeURIComponent(slug)}/reviews`,
    )
    return normalizeProductReviewsResponse(res.data, res.pagination)
  },

  async createProductReview(
    slug: string,
    payload: {
      authorName?: string
      rating: number
      title?: string
      comment: string
      sizePurchased?: string
    },
  ): Promise<Review> {
    const res = await httpRequest<Review>(
      `/products/${encodeURIComponent(slug)}/reviews`,
      {
        method: 'POST',
        authMode: 'customer',
        body: payload,
      },
    )
    return res.data
  },

  async deleteReview(id: string): Promise<void> {
    await httpRequest(`/admin/reviews/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      authMode: 'admin',
    })
  },

  async getWishlist(): Promise<WishlistData> {
    const res = await httpRequest<WishlistData>('/wishlist', {
      authMode: 'customer',
    })
    return res.data
  },

  async toggleWishlist(productId: string): Promise<WishlistData> {
    const res = await httpRequest<WishlistData>(
      `/wishlist/${encodeURIComponent(productId)}`,
      {
        method: 'POST',
        authMode: 'customer',
      },
    )
    return res.data
  },

  // ==========================================
  // DISCOUNTS
  // ==========================================
  async getDiscounts(): Promise<Discount[]> {
    const res = await httpRequest<Discount[]>('/discounts', { authMode: 'admin' })
    return res.data
  },

  async validateDiscount(
    code: string,
    subtotal: number,
  ): Promise<{ valid: boolean; discountAmount: number; code?: string; message?: string }> {
    const res = await httpRequest<{
      valid: boolean
      discountAmount: number
      code?: string
      message?: string
    }>('/discounts/validate', {
      method: 'POST',
      body: { code, subtotal },
    })
    return res.data
  },

  async createDiscount(payload: Omit<Discount, 'id' | 'usedCount'>): Promise<Discount> {
    const res = await httpRequest<Discount>('/discounts', {
      method: 'POST',
      authMode: 'admin',
      body: payload,
    })
    return res.data
  },

  async toggleDiscount(id: string): Promise<Discount | undefined> {
    const res = await httpRequest<Discount>(`/discounts/${encodeURIComponent(id)}/toggle`, {
      method: 'PATCH',
      authMode: 'admin',
    })
    return res.data
  },

  async deleteDiscount(id: string): Promise<{ deleted: boolean }> {
    const res = await httpRequest<{ deleted: boolean }>(
      `/discounts/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        authMode: 'admin',
      },
    )
    return res.data
  },

  // ==========================================
  // ORDERS, PAYMENTS & TRACKING
  // ==========================================
  async createOrder(
    orderPayload: Omit<Order, 'id' | 'createdAt' | 'status' | 'history'>,
  ): Promise<Order> {
    const res = await httpRequest<Order>('/orders', {
      method: 'POST',
      authMode: 'customer',
      body: orderPayload,
    })
    if (res.data.accessToken) {
      saveOrderAccessToken(res.data.id, res.data.accessToken)
    }
    return res.data
  },

  async getPaymentProviders(): Promise<{
    defaultProvider: 'paystack' | 'stripe' | 'flutterwave'
    providers: Record<
      string,
      {
        provider: string
        name: string
        publicKey?: string
        currencies?: string[]
        channels?: string[]
        enabled: boolean
      }
    >
  }> {
    const res = await httpRequest<{
      defaultProvider: 'paystack' | 'stripe' | 'flutterwave'
      providers: Record<
        string,
        {
          provider: string
          name: string
          publicKey?: string
          currencies?: string[]
          channels?: string[]
          enabled: boolean
        }
      >
    }>('/payments/providers')
    return res.data
  },

  async initializePayment(
    orderId: string,
    method: 'paystack' | 'stripe' | 'flutterwave' | 'bank_transfer' | 'delivery',
    provider?: 'paystack' | 'stripe' | 'flutterwave',
  ): Promise<{
    provider?: string
    reference: string
    authorizationUrl: string | null
    accessCode: string | null
    amount: number
    currency: string
    method: string
    bankDetails?: {
      bankName: string
      accountName: string
      accountNumber: string
    } | null
  }> {
    const res = await httpRequest<{
      provider?: string
      reference: string
      authorizationUrl: string | null
      accessCode: string | null
      amount: number
      currency: string
      method: string
      bankDetails?: {
        bankName: string
        accountName: string
        accountNumber: string
      } | null
    }>('/payments/initialize', {
      method: 'POST',
      authMode: 'customer',
      orderAccessToken: getOrderAccessToken(orderId),
      body: { orderId, method, ...(provider ? { provider } : {}) },
    })
    return res.data
  },

  async verifyPayment(reference: string): Promise<{ verified: boolean; order: Order }> {
    const res = await httpRequest<{ verified: boolean; order: Order }>(
      `/payments/verify/${encodeURIComponent(reference)}`,
      {
        authMode: 'customer',
      },
    )
    if (res.data.order?.accessToken) {
      saveOrderAccessToken(res.data.order.id, res.data.order.accessToken)
    }
    return res.data
  },

  async trackOrder(orderId: string, contact: string): Promise<Order | null> {
    try {
      const query = new URLSearchParams({
        orderId: orderId.trim().toUpperCase(),
        contact: contact.trim(),
      })
      const res = await httpRequest<Order>(`/orders/track?${query.toString()}`, {
        authMode: 'customer',
      })
      if (res.data?.accessToken) {
        saveOrderAccessToken(res.data.id, res.data.accessToken)
      }
      return res.data
    } catch {
      return null
    }
  },

  async trackOrderById(orderId: string, contact?: string): Promise<Order | null> {
    try {
      const query = contact ? `?contact=${encodeURIComponent(contact)}` : ''
      const res = await httpRequest<Order>(
        `/orders/track/${encodeURIComponent(orderId.trim().toUpperCase())}${query}`,
        {
          authMode: 'customer',
          orderAccessToken: getOrderAccessToken(orderId),
        },
      )
      if (res.data?.accessToken) {
        saveOrderAccessToken(res.data.id, res.data.accessToken)
      }
      return res.data
    } catch {
      return null
    }
  },

  async getOrderById(orderId: string, contact?: string): Promise<Order | null> {
    try {
      const query = contact ? `?contact=${encodeURIComponent(contact)}` : ''
      const res = await httpRequest<Order>(
        `/orders/${encodeURIComponent(orderId.trim().toUpperCase())}${query}`,
        {
          authMode: 'customer',
          orderAccessToken: getOrderAccessToken(orderId),
        },
      )
      return res.data
    } catch {
      return null
    }
  },

  async getMyOrders(): Promise<Order[]> {
    const res = await httpRequest<Order[]>('/orders/my?limit=50', {
      authMode: 'customer',
    })
    res.data.forEach((o) => {
      if (o.accessToken) saveOrderAccessToken(o.id, o.accessToken)
    })
    return res.data
  },

  // ==========================================
  // CONTACT MESSAGES & CONCIERGE INQUIRIES
  // ==========================================
  async sendContactMessage(
    payload: Omit<ContactMessage, 'id' | 'createdAt' | 'handled'>,
  ): Promise<{ success: boolean; data: ContactMessage }> {
    const res = await httpRequest<ContactMessage>('/messages', {
      method: 'POST',
      authMode: 'customer',
      body: payload,
    })
    return { success: true, data: res.data }
  },

  async getMyMessages(): Promise<ContactMessage[]> {
    const res = await httpRequest<ContactMessage[]>('/messages/my', {
      authMode: 'customer',
    })
    return res.data
  },

  async getAdminMessages(): Promise<ContactMessage[]> {
    const res = await httpRequest<ContactMessage[]>('/admin/messages?limit=100', {
      authMode: 'admin',
    })
    return res.data
  },

  async replyToMessage(id: string, replyText: string): Promise<ContactMessage> {
    const res = await httpRequest<ContactMessage>(
      `/admin/messages/${encodeURIComponent(id)}/reply`,
      {
        method: 'POST',
        authMode: 'admin',
        body: { replyText },
      },
    )
    return res.data
  },

  async toggleMessageHandled(id: string): Promise<ContactMessage | undefined> {
    const res = await httpRequest<ContactMessage>(
      `/admin/messages/${encodeURIComponent(id)}/toggle`,
      {
        method: 'PATCH',
        authMode: 'admin',
      },
    )
    return res.data
  },

  async deleteMessage(id: string): Promise<{ success: boolean }> {
    await httpRequest(`/admin/messages/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      authMode: 'admin',
    })
    return { success: true }
  },

  async joinNewsletter(email: string): Promise<{ success: boolean }> {
    await httpRequest('/newsletter', {
      method: 'POST',
      body: { email },
    })
    return { success: true }
  },

  // ==========================================
  // ADMIN STUDIO ENDPOINTS
  // ==========================================
  async adminLogin(
    emailInput: string,
    password: string,
    twoFactorCode?: string,
  ): Promise<{ success: boolean; user: AuthUser }> {
    const email = emailInput.trim().toLowerCase()

    const res = await httpRequest<{
      authenticated: boolean
      token: string
      user: AuthUser
    }>('/admin/login', {
      method: 'POST',
      body: {
        email,
        password,
        ...(twoFactorCode ? { twoFactorCode } : {}),
      },
    })

    setStorageItem(STORAGE_KEYS.ADMIN_SESSION, {
      authenticated: true,
      token: res.data.token,
      user: res.data.user,
      timestamp: Date.now(),
    })

    return { success: true, user: res.data.user }
  },

  async adminLogout(): Promise<void> {
    try {
      await httpRequest('/admin/logout', { method: 'POST', authMode: 'admin' })
    } catch {
      // Ignore logout audit errors if token already expired
    } finally {
      setStorageItem(STORAGE_KEYS.ADMIN_SESSION, null)
      setStorageItem(STORAGE_KEYS.CUSTOMER_SESSION, null)
    }
  },

  async getAdminOverview(range: 'today' | '7d' | '30d' | 'all' = '30d') {
    const res = await httpRequest<{
      revenue: number
      orderCount: number
      averageOrderValue: number
      piecesSold: number
      dailyBreakdown?: Array<{
        day: string
        date?: string
        count: number
        revenue: number
        isPeak?: boolean
      }>
      needsAction: {
        newOrders: Order[]
        unreadMessages: ContactMessage[]
        lowStock: Array<{
          productId: string
          product: string
          size: string
          stock: number
        }>
      }
      recentOrders: Order[]
      topPieces: Array<{
        id: string
        name: string
        colour: string
        soldCount: number
        price: number
      }>
    }>(`/admin/overview?range=${encodeURIComponent(range)}`, {
      authMode: 'admin',
    })
    return res.data
  },

  async getAdminOrders(params?: { status?: string; search?: string }): Promise<Order[]> {
    const query = new URLSearchParams({ limit: '100' })
    if (params?.status && params.status !== 'all') query.set('status', params.status)
    if (params?.search) query.set('search', params.search)
    const res = await httpRequest<Order[]>(`/admin/orders?${query.toString()}`, {
      authMode: 'admin',
    })
    return res.data
  },

  async updateOrderStatus(
    orderId: string,
    status: OrderStatus,
    note?: string,
    courierOrExtra?:
      | string
      | { courier?: string; trackingNumber?: string; internalNotes?: string },
    trackingNumber?: string,
  ): Promise<Order> {
    const extra =
      typeof courierOrExtra === 'string'
        ? { courier: courierOrExtra, trackingNumber }
        : courierOrExtra || (trackingNumber ? { trackingNumber } : {})

    const res = await httpRequest<Order>(
      `/admin/orders/${encodeURIComponent(orderId)}/status`,
      {
        method: 'PATCH',
        authMode: 'admin',
        body: {
          status,
          note,
          ...extra,
        },
      },
    )
    return res.data
  },

  async bulkUpdateOrderStatus(
    orderIds: string[],
    status: OrderStatus,
    note?: string,
  ): Promise<{ updated: number }> {
    const res = await httpRequest<{ updated: number }>('/admin/orders/bulk-status', {
      method: 'POST',
      authMode: 'admin',
      body: {
        orderIds,
        status,
        note,
      },
    })
    return res.data
  },

  async updateInventory(
    productId: string,
    size: string,
    stock: number,
  ): Promise<Product> {
    const res = await httpRequest<Product>('/admin/inventory', {
      method: 'PATCH',
      authMode: 'admin',
      body: { productId, size, stock },
    })
    return res.data
  },

  async getAdminCustomers() {
    const res = await httpRequest<
      Array<{
        email: string
        name: string
        phone: string
        city: string
        state: string
        orderCount: number
        totalSpent: number
        lastOrderDate: string
        orders: Order[]
      }>
    >('/admin/customers?limit=100', {
      authMode: 'admin',
    })
    return res.data
  },

  async getContent<T = any>(): Promise<T> {
    const res = await httpRequest<T>('/content')
    return res.data
  },

  async updateContent<T = any>(payload: T): Promise<T> {
    const res = await httpRequest<T>('/admin/content', {
      method: 'PUT',
      authMode: 'admin',
      body: payload,
    })
    return res.data
  },

  async getAuditLog(): Promise<AuditEntry[]> {
    const res = await httpRequest<AuditEntry[]>('/admin/audit?limit=100', {
      authMode: 'admin',
    })
    return res.data
  },

  async getSettings(): Promise<Record<string, unknown>> {
    const res = await httpRequest<Record<string, unknown>>('/settings')
    return res.data
  },

  async updateSettings(payload: Record<string, unknown>): Promise<Record<string, unknown>> {
    const res = await httpRequest<Record<string, unknown>>('/admin/settings', {
      method: 'PUT',
      authMode: 'admin',
      body: payload,
    })
    return res.data
  },
}
