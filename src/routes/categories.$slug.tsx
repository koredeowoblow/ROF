import React, { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { motion, useReducedMotion } from 'motion/react'
import { SlidersHorizontal, ArrowUpDown, Search, X, Star, ArrowLeft } from 'lucide-react'
import { Pane } from '@/components/Pane'
import { Mast } from '@/components/Mast'
import { Numeral } from '@/components/Numeral'
import { Chip } from '@/components/Chip'
import { Button } from '@/components/Button'
import { ProductCard } from '@/components/ProductCard'
import { api } from '@/api/client'
import { formatNaira } from '@/lib/money'

export const Route = createFileRoute('/categories/$slug')({
  component: CategoryDetailPage,
})

function CategoryDetailPage() {
  const { slug } = Route.useParams()
  const prefersReduced = useReducedMotion()
  const [selectedColour, setSelectedColour] = useState<string>('all')
  const [selectedSize, setSelectedSize] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [sortBy, setSortBy] = useState<string>('featured')

  const { data: pageData, isLoading, error } = useQuery({
    queryKey: [
      'category-page',
      slug,
      { colour: selectedColour, size: selectedSize, search: searchQuery, sort: sortBy },
    ],
    queryFn: () =>
      api.getCategoryPage(slug, {
        colour: selectedColour !== 'all' ? selectedColour : undefined,
        size: selectedSize !== 'all' ? selectedSize : undefined,
        search: searchQuery.trim() || undefined,
        sort: sortBy,
      }),
  })

  const { data: allCategories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.getCategories(true),
  })

  if (isLoading && !pageData) {
    return (
      <Pane tone="ink" className="min-h-[80vh] flex items-center justify-center">
        <span className="font-mono text-xs uppercase tracking-widest text-[var(--muted)]">
          Loading category capsule...
        </span>
      </Pane>
    )
  }

  if (error || !pageData) {
    return (
      <Pane tone="ink" className="min-h-[80vh] flex flex-col items-center justify-center p-8 text-center">
        <h1 className="text-4xl font-display text-[var(--bone)] mb-3">Capsule Not Found</h1>
        <p className="text-sm text-[var(--muted)] mb-6">
          The requested category capsule does not exist or is currently archived.
        </p>
        <Link to="/categories">
          <Button variant="primary">Back to All Categories</Button>
        </Link>
      </Pane>
    )
  }

  const { category, products, facets } = pageData

  return (
    <div className="flex flex-col w-full">
      <Mast
        badge={category.subtitle || 'Capsule Collection'}
        title={`${category.name}`}
        lead={category.description}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Categories', href: '/categories' },
          { label: category.name, href: `/categories/${category.slug}` },
        ]}
        rightContent={
          <span>
            {products.length} {products.length === 1 ? 'Piece' : 'Pieces'} •{' '}
            {facets?.priceRange?.min > 0 ? formatNaira(facets.priceRange.min) : ''}
          </span>
        }
      />

      <Pane tone="bone" className="min-h-screen py-8 px-4 md:px-8">
        <div className="mx-auto max-w-[var(--max-content)] space-y-8">
          {/* Other Category Switcher Strip */}
          {allCategories.length > 1 && (
            <div className="flex items-center justify-between gap-4 flex-wrap pb-4 border-b border-[var(--hairline)]">
              <Link
                to="/categories"
                className="text-xs font-mono uppercase tracking-wider text-[var(--muted)] hover:text-[var(--ink)] flex items-center gap-1.5"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>All Capsules</span>
              </Link>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                {allCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    to="/categories/$slug"
                    params={{ slug: cat.slug }}
                    className={`px-3.5 py-1.5 text-xs font-mono uppercase tracking-wider border rounded-full transition-colors ${
                      cat.slug === slug
                        ? 'bg-[#2B3BFF] text-[#F4F4F0] border-[#2B3BFF] font-bold'
                        : 'border-[var(--border-soft)] bg-[var(--card-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Dynamic Facet Filter Bar */}
          <div className="p-4 border border-[var(--border-soft)] bg-[var(--card-surface)] rounded-2xl flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
            <div className="flex flex-wrap items-center gap-4">
              {/* Colour Facets */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--muted)] flex items-center gap-1 mr-1">
                  <SlidersHorizontal className="h-3 w-3" /> Colour:
                </span>
                <Chip
                  label="All"
                  selected={selectedColour === 'all'}
                  onClick={() => setSelectedColour('all')}
                  className="h-8 px-2.5 text-[10px]"
                />
                {(['green', 'white', 'black'] as const).map((col) => (
                  <Chip
                    key={col}
                    label={col === 'green' ? 'Forest Green' : col.toUpperCase()}
                    selected={selectedColour === col}
                    onClick={() => setSelectedColour(selectedColour === col ? 'all' : col)}
                    className="h-8 px-2.5 text-[10px]"
                  />
                ))}
              </div>

              {/* Size Availability Facet */}
              <div className="flex items-center gap-1.5 flex-wrap border-l border-[var(--hairline)] pl-4">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--muted)] mr-1">
                  In-Stock Size:
                </span>
                <Chip
                  label="Any"
                  selected={selectedSize === 'all'}
                  onClick={() => setSelectedSize('all')}
                  className="h-8 px-2.5 text-[10px]"
                />
                {(['S', 'M', 'L', 'XL', 'XXL'] as const).map((sz) => (
                  <Chip
                    key={sz}
                    label={sz}
                    selected={selectedSize === sz}
                    onClick={() => setSelectedSize(selectedSize === sz ? 'all' : sz)}
                    className="h-8 px-2.5 text-[10px]"
                  />
                ))}
              </div>
            </div>

            {/* Search & Sort */}
            <div className="flex items-center gap-3">
              <div className="relative flex-1 sm:w-52">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--muted)]" />
                <input
                  type="text"
                  placeholder="Filter within capsule..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-9 pl-9 pr-8 text-xs bg-[var(--bone)] border border-[var(--hairline)] text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--ink)]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center border border-[var(--hairline)] h-9 px-2.5 bg-[var(--bone)] text-xs">
                <ArrowUpDown className="h-3 w-3 mr-1.5 text-[var(--muted)]" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-transparent text-[var(--ink)] text-xs font-sans focus:outline-none cursor-pointer"
                >
                  <option value="featured">Featured</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>
          </div>

          {/* Product Grid */}
          {products.length === 0 ? (
            <div className="py-20 text-center space-y-4 border border-[var(--hairline)] bg-[var(--bone-muted)]/20">
              <p className="font-serif text-2xl text-[var(--ink)]">
                No pieces match your selected filters in {category.name}.
              </p>
              <Button
                variant="secondary"
                onClick={() => {
                  setSelectedColour('all')
                  setSelectedSize('all')
                  setSearchQuery('')
                }}
              >
                Reset Capsule Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5">
              {products.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  idx={idx}
                  showRating
                  showBlurb
                />
              ))}
            </div>
          )}
        </div>
      </Pane>
    </div>
  )
}

