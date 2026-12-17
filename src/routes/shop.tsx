import React, { useState, useMemo } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import { Search, SlidersHorizontal, ArrowUpDown, X, LayoutGrid, GalleryHorizontal, Layers } from 'lucide-react'
import { Pane } from '@/components/Pane'
import { Mast } from '@/components/Mast'
import { Chip } from '@/components/Chip'
import { Button } from '@/components/Button'
import { ProductCard } from '@/components/ProductCard'
import { ProductCardCarousel } from '@/components/ProductCardCarousel'
import { api } from '@/api/client'
import { cn } from '@/lib/utils'

const ShopSearchSchema = z.object({
  colour: z.enum(['black', 'white', 'green']).optional(),
  category: z.string().optional(),
  size: z.enum(['S', 'M', 'L', 'XL', 'XXL']).optional(),
  sort: z.enum(['featured', 'newest', 'price-low', 'price-high']).optional(),
  q: z.string().optional(),
})

type ShopSearchParams = z.infer<typeof ShopSearchSchema>

export const Route = createFileRoute('/shop')({
  validateSearch: (search: Record<string, unknown>): ShopSearchParams => {
    return ShopSearchSchema.parse(search)
  },
  component: ShopPage,
})

const COLOUR_LABELS: Record<'green' | 'white' | 'black', string> = {
  green: 'Forest Green',
  white: 'Optic White',
  black: 'Jet Black',
}

function ShopPage() {
  const searchParams = Route.useSearch()
  const navigate = useNavigate()

  const [searchQuery, setSearchQuery] = useState(searchParams.q || '')
  const [viewMode, setViewMode] = useState<'grid' | 'carousel'>('grid')
  const activeColour = searchParams.colour
  const activeCategory = searchParams.category
  const activeSize = searchParams.size
  const activeSort = searchParams.sort || 'featured'

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products', { published: true }],
    queryFn: () => api.getProducts({ published: true }),
  })

  const { data: categories = [] } = useQuery({
    queryKey: ['categories', { activeOnly: true }],
    queryFn: () => api.getCategories(true),
  })

  // Derive available filter options strictly from live catalogue data
  const availableColours = useMemo(() => {
    const keys = new Set<'green' | 'white' | 'black'>()
    products.forEach((p) => {
      if (p.colourKey) keys.add(p.colourKey)
    })
    return Array.from(keys)
  }, [products])

  const availableSizes = useMemo(() => {
    const order = ['S', 'M', 'L', 'XL', 'XXL'] as const
    const sizes = new Set<string>()
    products.forEach((p) => {
      p.variants?.forEach((v) => {
        if (v.stock > 0) sizes.add(v.size)
      })
    })
    return order.filter((s) => sizes.has(s))
  }, [products])

  const hasNewArrivals = useMemo(
    () => products.some((p) => Boolean(p.isNewArrival)),
    [products]
  )

  const filteredProducts = useMemo(() => {
    let list = [...products]

    if (activeCategory) {
      list = list.filter(
        (p) => p.categorySlug === activeCategory || p.categoryId === activeCategory
      )
    }

    if (activeColour) {
      list = list.filter((p) => p.colourKey === activeColour)
    }

    if (activeSize) {
      list = list.filter((p) =>
        p.variants?.some((v) => v.size === activeSize && v.stock > 0)
      )
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.print.toLowerCase().includes(q) ||
          p.colour.toLowerCase().includes(q) ||
          (p.categoryName && p.categoryName.toLowerCase().includes(q))
      )
    }

    if (activeSort === 'price-low') {
      list.sort((a, b) => a.price - b.price)
    } else if (activeSort === 'price-high') {
      list.sort((a, b) => b.price - a.price)
    } else if (activeSort === 'newest') {
      list.sort((a, b) => Number(Boolean(b.isNewArrival)) - Number(Boolean(a.isNewArrival)) || a.position - b.position)
    } else {
      list.sort((a, b) => a.position - b.position)
    }

    return list
  }, [products, activeCategory, activeColour, activeSize, searchQuery, activeSort])

  const updateSearch = (patch: Partial<ShopSearchParams>) => {
    navigate({
      to: '/shop',
      search: {
        colour: activeColour,
        category: activeCategory,
        size: activeSize,
        sort: activeSort,
        q: searchQuery || undefined,
        ...patch,
      },
    })
  }

  const clearAllFilters = () => {
    setSearchQuery('')
    navigate({ to: '/shop', search: {} })
  }

  const hasActiveFilters = Boolean(activeColour || activeCategory || activeSize || searchQuery.trim())

  return (
    <div className="flex flex-col w-full">
      <Mast
        badge="Collection 01"
        title="The *collection*"
        lead="Heavyweight 320 GSM streetwear silhouettes engineered in Lagos for ambition and lasting legacy."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Shop', href: '/shop' },
        ]}
        rightContent={<span>{products.length} {products.length === 1 ? 'piece' : 'pieces'} available</span>}
      />

      <Pane tone="bone" className="min-h-[75vh] py-8 md:py-10 px-5 md:px-8">
        <div className="mx-auto max-w-[var(--max-content)] space-y-6">
          {/* Category Capsules (only if capsules exist) */}
          {categories.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 border-b border-[var(--hairline)]">
              <span className="label-caps text-[var(--rof-charcoal)] mr-2 inline-flex items-center gap-1.5 shrink-0">
                <Layers className="h-3.5 w-3.5 text-[var(--rof-pine)]" aria-hidden="true" />
                <span>Collection:</span>
              </span>
              <Chip
                label="All"
                selected={!activeCategory}
                onClick={() => updateSearch({ category: undefined })}
                className="min-h-[44px] px-3.5"
              />
              {categories.map((cat) => (
                <Chip
                  key={cat.id}
                  label={cat.name}
                  selected={activeCategory === cat.slug}
                  onClick={() =>
                    updateSearch({
                      category: activeCategory === cat.slug ? undefined : cat.slug,
                    })
                  }
                  className="min-h-[44px] px-3.5 shrink-0"
                />
              ))}
              <Link
                to="/categories"
                className="ml-auto text-xs font-sans font-medium text-[var(--rof-pine)] hover:underline whitespace-nowrap pl-4"
              >
                All Capsules &rarr;
              </Link>
            </div>
          )}

          {/* Filter, Search & Sort Controls */}
          <div className="p-4 border border-[var(--hairline)] bg-[var(--rof-ivory-soft)] rounded-[4px] space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {/* Dynamic Colour & Size Filters */}
              <div className="flex flex-wrap items-center gap-4">
                {availableColours.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="label-caps text-[var(--muted)] inline-flex items-center gap-1.5 mr-1">
                      <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Colour:</span>
                    </span>
                    <Chip
                      label="All"
                      selected={!activeColour}
                      onClick={() => updateSearch({ colour: undefined })}
                      className="min-h-[44px] px-3"
                    />
                    {availableColours.map((colKey) => (
                      <Chip
                        key={colKey}
                        label={COLOUR_LABELS[colKey] || colKey}
                        selected={activeColour === colKey}
                        onClick={() =>
                          updateSearch({
                            colour: activeColour === colKey ? undefined : colKey,
                          })
                        }
                        className="min-h-[44px] px-3"
                      />
                    ))}
                  </div>
                )}

                {availableSizes.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 lg:border-l lg:border-[var(--hairline)] lg:pl-4">
                    <span className="label-caps text-[var(--muted)] mr-1">Size:</span>
                    {availableSizes.map((sz) => (
                      <Chip
                        key={sz}
                        label={sz}
                        selected={activeSize === sz}
                        onClick={() =>
                          updateSearch({
                            size: activeSize === sz ? undefined : sz,
                          })
                        }
                        className="min-h-[44px] min-w-[44px] px-2.5"
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Search, Sort & View Toggle */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 sm:flex-initial sm:w-52">
                  <Search
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)] pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    aria-label="Search pieces"
                    placeholder="Search pieces..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-11 pl-9 pr-9 text-sm bg-[var(--card-subtle)] border border-[var(--border-soft)] rounded-xl text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#2B3BFF]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-9 w-9 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center border border-[var(--border-soft)] h-11 px-3 bg-[var(--card-subtle)] rounded-xl">
                  <ArrowUpDown className="h-3.5 w-3.5 mr-2 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
                  <select
                    aria-label="Sort products"
                    value={activeSort}
                    onChange={(e) =>
                      updateSearch({ sort: e.target.value as ShopSearchParams['sort'] })
                    }
                    className="bg-transparent text-[var(--text-primary)] text-xs font-sans focus:outline-none cursor-pointer"
                  >
                    <option value="featured">Featured</option>
                    {hasNewArrivals && <option value="newest">New Arrivals</option>}
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                  </select>
                </div>

                <div
                  role="group"
                  aria-label="Layout view"
                  className="inline-flex border border-[var(--border-soft)] rounded-xl bg-[var(--card-subtle)] p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    aria-pressed={viewMode === 'grid'}
                    className={cn(
                      'h-10 px-3 inline-flex items-center gap-1.5 text-xs font-mono uppercase rounded-lg cursor-pointer transition-colors',
                      viewMode === 'grid'
                        ? 'bg-[#2B3BFF] text-[#F4F4F0] font-semibold'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    )}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Grid</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('carousel')}
                    aria-pressed={viewMode === 'carousel'}
                    className={cn(
                      'h-10 px-3 inline-flex items-center gap-1.5 text-xs font-mono uppercase rounded-lg cursor-pointer transition-colors',
                      viewMode === 'carousel'
                        ? 'bg-[#2B3BFF] text-[#F4F4F0] font-semibold'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    )}
                  >
                    <GalleryHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Lookbook</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Results Summary */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[var(--muted)] uppercase tracking-[0.06em]">
            <span>
              {isLoading
                ? 'Loading collection...'
                : `Showing ${filteredProducts.length} of ${products.length} pieces`}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-[var(--rof-pine)] font-semibold hover:underline underline-offset-4 cursor-pointer"
              >
                Clear all filters
              </button>
            )}
          </div>

          {/* Product Grid or Carousel */}
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5">
              {[1, 2, 3, 4, 5].map((n) => (
                <div
                  key={n}
                  className="aspect-[4/4.25] bg-[var(--card-subtle)] rounded-2xl"
                />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-14 px-6 text-center bg-[var(--card-subtle)]/70 rounded-2xl space-y-4">
              <p className="font-display text-2xl text-[var(--text-primary)]">
                No pieces matched your filters.
              </p>
              <p className="text-sm text-[var(--text-muted)] font-sans">
                Adjust your colour, size, or search query to view available garments.
              </p>
              <Button variant="primary" onClick={clearAllFilters}>
                Reset Filters
              </Button>
            </div>
          ) : viewMode === 'carousel' ? (
            <ProductCardCarousel products={filteredProducts} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5">
              {filteredProducts.map((product, idx) => (
                <ProductCard key={product.id} product={product} idx={idx} showBlurb />
              ))}
            </div>
          )}
        </div>
      </Pane>
    </div>
  )
}
