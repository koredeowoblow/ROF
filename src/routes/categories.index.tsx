import React from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Layers, Sparkles } from 'lucide-react'
import { Pane } from '@/components/Pane'
import { Mast, formatAccentText } from '@/components/Mast'
import { DiamondMark } from '@/components/Logo'
import { Button } from '@/components/Button'
import { api } from '@/api/client'

export const Route = createFileRoute('/categories/')({
  component: CategoriesIndexPage,
})

function CategoriesIndexPage() {
  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.getCategories(true),
  })

  return (
    <div className="flex flex-col w-full">
      <Mast
        badge="Curated Capsules"
        title="Collection *Categories*"
        lead="Architectural streetwear capsules organized by narrative graphic series, colourway language, and limited-edition release."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Categories', href: '/categories' },
        ]}
        rightContent={<span>{categories.length} Active Capsules</span>}
      />

      <Pane tone="bone" className="min-h-[75vh] py-12 px-4 md:px-8">
        <div className="mx-auto max-w-[var(--max-content)] space-y-10">
          {isLoading ? (
            <div className="py-20 text-center font-mono text-xs uppercase tracking-widest text-[var(--muted)]">
              Loading collection capsules...
            </div>
          ) : categories.length === 0 ? (
            <div className="py-20 text-center space-y-4">
              <p className="font-serif text-3xl text-[var(--ink)]">No category capsules active.</p>
              <Link to="/shop">
                <Button variant="primary">Browse Full Catalogue</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8">
              {categories.map((category, idx) => {
                const isEven = idx % 2 === 0
                return (
                  <div
                    key={category.id}
                    className="grid grid-cols-1 lg:grid-cols-12 border border-[var(--border-soft)] bg-[var(--card-surface)] overflow-hidden rounded-2xl shadow-sm hover:border-[var(--border-strong)] transition-all"
                  >
                    {/* Visual Banner Pane */}
                    <div
                      data-tone="ink"
                      className={`lg:col-span-5 bg-[var(--ink)] text-[var(--bone)] p-8 sm:p-12 flex flex-col items-center justify-center relative overflow-hidden min-h-[280px] ${
                        isEven ? 'lg:order-1' : 'lg:order-2'
                      }`}
                    >
                      <div className="absolute top-4 left-4 flex items-center gap-2">
                        <span className="px-2.5 py-1 border border-[var(--hairline)] text-[10px] font-mono uppercase tracking-widest text-[var(--acc)]">
                          CAPSULE 0{idx + 1}
                        </span>
                        {category.featured && (
                          <span className="px-2.5 py-1 bg-[var(--acc)] text-[var(--label-on-acc)] text-[10px] font-mono uppercase font-bold tracking-widest flex items-center gap-1">
                            <Sparkles className="h-3 w-3" /> Featured
                          </span>
                        )}
                      </div>

                      {category.bannerImageUrl ? (
                        <img
                          src={category.bannerImageUrl}
                          alt={category.name}
                          className="h-48 w-48 sm:h-56 sm:w-56 object-contain drop-shadow-[0_20px_35px_rgba(0,0,0,0.65)] transition-transform duration-500 hover:scale-105"
                        />
                      ) : (
                        <Layers className="h-16 w-16 text-[var(--acc)] opacity-40" />
                      )}
                    </div>

                    {/* Details Pane */}
                    <div
                      className={`lg:col-span-7 p-8 sm:p-12 flex flex-col justify-between ${
                        isEven ? 'lg:order-2' : 'lg:order-1'
                      }`}
                    >
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono uppercase tracking-[0.2em] text-[var(--acc-on-bone)] font-bold">
                            {category.subtitle || 'SIGNATURE CAPSULE'}
                          </span>
                          <span className="text-xs font-mono uppercase tracking-widest text-[var(--muted)]">
                            {category.productCount || 0} Pieces Available
                          </span>
                        </div>

                        <h2 className="text-3xl sm:text-5xl font-display font-bold text-[var(--ink)]">
                          {formatAccentText(category.name)}
                        </h2>

                        <p className="text-sm sm:text-base text-[var(--ink)]/80 font-sans leading-relaxed max-w-xl">
                          {category.description}
                        </p>
                      </div>

                      <div className="mt-8 pt-6 border-t border-[var(--hairline)] flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--muted)]">
                          <DiamondMark size={8} accent filled />
                          <span>320 GSM Heavyweight Cotton • Boxy Drop-Shoulder</span>
                        </div>

                        <Link
                          to="/categories/$slug"
                          params={{ slug: category.slug }}
                        >
                          <Button variant="primary" withArrow>
                            Explore {category.name}
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </Pane>
    </div>
  )
}

