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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex flex-col border border-[var(--hairline)] bg-[var(--rof-ivory)] rounded-[4px] overflow-hidden"
                >
                  <Link
                    to="/product/$id"
                    params={{ id: product.slug }}
                    className="aspect-[4/5] flex items-center justify-center p-6 bg-[var(--rof-ivory-soft)] border-b border-[var(--hairline)]"
                  >
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-contain hover:scale-[1.03] transition-transform duration-300"
                    />
                  </Link>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--muted)]">
                        {product.colour}
                      </span>
                      <Link to="/product/$id" params={{ id: product.slug }}>
                        <h3 className="font-display text-2xl font-medium text-[var(--rof-charcoal)] hover:text-[var(--rof-pine)] mt-0.5">
                          {product.name}
                        </h3>
                      </Link>
                      <p className="text-base font-sans font-semibold text-[var(--rof-charcoal)] mt-1">
                        {formatNaira(product.price)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-[var(--hairline)]">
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
                        className="h-11 w-11 flex items-center justify-center border border-[var(--hairline)] rounded-[2px] text-[var(--muted)] hover:text-[var(--rof-crimson)] hover:border-[var(--rof-crimson)] cursor-pointer transition-colors"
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

