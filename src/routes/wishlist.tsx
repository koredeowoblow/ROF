import React from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Heart, Trash2, ShoppingBag } from 'lucide-react'
import { Pane } from '@/components/Pane'
import { Mast } from '@/components/Mast'
import { Button } from '@/components/Button'
import { api, getCustomerSession } from '@/api/client'
import { useBagStore } from '@/features/bag/bagStore'
import { formatNaira } from '@/lib/money'

export const Route = createFileRoute('/wishlist')({
  component: WishlistPage,
})

function WishlistPage() {
  const queryClient = useQueryClient()
  const addItem = useBagStore((s) => s.addItem)
  const setBagOpen = useBagStore((s) => s.setIsOpen)
  const session = getCustomerSession()

  const { data: wishlist, isLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: () => api.getWishlist(),
    enabled: Boolean(session?.authenticated),
  })

  const toggleMutation = useMutation({
    mutationFn: (productId: string) => api.toggleWishlist(productId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] })
    },
  })

  if (!session?.authenticated) {
    return (
      <div className="flex flex-col w-full">
        <Mast
          badge="Personal Archive"
          title="Saved *Wishlist*"
          lead="Sign in to your collector account to save pieces across devices."
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Wishlist', href: '/wishlist' },
          ]}
        />
        <Pane tone="bone" className="min-h-[65vh] py-16 px-4 flex flex-col items-center justify-center text-center">
          <Heart className="h-12 w-12 text-[var(--acc-on-bone)] mb-4" />
          <h2 className="font-serif text-3xl text-[var(--ink)] mb-2">
            Sign in to access your saved pieces
          </h2>
          <p className="text-xs text-[var(--muted)] max-w-md mb-6">
            Your wishlist is synced to your collector profile so you never lose track of limited drops.
          </p>
          <Link to="/account">
            <Button variant="primary" withArrow>
              Sign In / Create Account
            </Button>
          </Link>
        </Pane>
      </div>
    )
  }

  const savedProducts = wishlist?.products || []

  return (
    <div className="flex flex-col w-full">
      <Mast
        badge="Personal Archive"
        title="Saved *Wishlist*"
        lead="Your curated shortlist of heavyweight pieces from the Roof of Fame collection."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Wishlist', href: '/wishlist' },
        ]}
        rightContent={<span>{savedProducts.length} Saved Pieces</span>}
      />

      <Pane tone="bone" className="min-h-[70vh] py-12 px-4 md:px-8">
        <div className="mx-auto max-w-[var(--max-content)]">
          {isLoading ? (
            <div className="py-16 text-center font-mono text-xs uppercase tracking-widest text-[var(--muted)]">
              Loading saved pieces...
            </div>
          ) : savedProducts.length === 0 ? (
            <div className="py-20 text-center space-y-4 border border-[var(--hairline)]">
              <Heart className="h-10 w-10 text-[var(--muted)] mx-auto" />
              <p className="font-serif text-2xl text-[var(--ink)]">Your wishlist is empty.</p>
              <Link to="/shop">
                <Button variant="primary" withArrow>
                  Explore the Collection
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5">
              {savedProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex flex-col bg-transparent group"
                >
                  <Link
                    to="/product/$id"
                    params={{ id: product.slug }}
                    className="aspect-[4/4.25] rounded-2xl flex items-center justify-center p-3 sm:p-4 bg-[var(--card-subtle)]/80"
                  >
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-contain group-hover:scale-[1.04] transition-transform duration-300"
                    />
                  </Link>

                  <div className="pt-2.5 flex-1 flex flex-col justify-between space-y-2.5">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                        {product.colour}
                      </span>
                      <div className="mt-0.5 flex items-baseline justify-between gap-2">
                        <Link to="/product/$id" params={{ id: product.slug }} className="min-w-0">
                          <h3 className="font-display text-sm sm:text-base font-semibold text-[var(--text-primary)] hover:text-[var(--acc-adaptive)] truncate">
                            {product.name}
                          </h3>
                        </Link>
                        <p className="text-sm font-sans font-extrabold text-[var(--text-primary)] shrink-0">
                          {formatNaira(product.price)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <Link to="/product/$id" params={{ id: product.slug }} className="flex-1">
                        <Button variant="primary" size="sm" fullWidth>
                          <ShoppingBag className="h-3.5 w-3.5 mr-1.5" />
                          Select Size
                        </Button>
                      </Link>

                      <button
                        type="button"
                        aria-label={`Remove ${product.name} from wishlist`}
                        onClick={() => toggleMutation.mutate(product.id)}
                        className="h-10 w-10 flex items-center justify-center bg-[var(--card-subtle)] rounded-xl text-[var(--text-muted)] hover:text-[#2B3BFF] cursor-pointer transition-colors"
                        title="Remove from Wishlist"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Pane>
    </div>
  )
}

