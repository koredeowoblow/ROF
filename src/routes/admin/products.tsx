import React, { useState, useEffect } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { motion, AnimatePresence } from 'motion/react'
import * as Dialog from '@radix-ui/react-dialog'
import {
  Plus,
  Edit2,
  Check,
  Eye,
  EyeOff,
  LayoutGrid,
  List,
  Save,
  X,
  UploadCloud,
  Trash2,
  Layers,
  AlertTriangle,
} from 'lucide-react'
import { Button } from '@/components/Button'
import { Numeral } from '@/components/Numeral'
import { TeeCutout, TeeDesign, TeeColour } from '@/components/TeeCutout'
import { api } from '@/api/client'
import { Product, Category } from '@/api/types'
import { formatNaira } from '@/lib/money'

export const Route = createFileRoute('/admin/products')({
  component: AdminProductsPage,
})

function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid')
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [uploadingImages, setUploadingImages] = useState(false)
  const [brokenImageUrls, setBrokenImageUrls] = useState<Record<string, boolean>>({})

  // Category modal state
  const [categoryModalOpen, setCategoryModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Partial<Category> & { id: string; slug: string; name: string }>({
    id: `cat-${Date.now()}`,
    slug: '',
    name: '',
    subtitle: 'SIGNATURE CAPSULE',
    description: '',
    bannerImageUrl: '',
    featured: true,
    active: true,
    position: 1,
  })
  const [categoryBannerFile, setCategoryBannerFile] = useState<File | undefined>(undefined)

  // Destructive action confirmation dialog state (Radix Dialog replacing native confirm)
  const [confirmTarget, setConfirmTarget] = useState<{
    type: 'product' | 'category' | 'image'
    id: string
    name: string
    imageUrl?: string
  } | null>(null)
  const [deletingTarget, setDeletingTarget] = useState(false)

  const loadData = async () => {
    const [prodList, catList] = await Promise.all([
      api.getProducts(),
      api.getCategories(false),
    ])
    setProducts(prodList)
    setCategories(catList)
  }

  useEffect(() => {
    loadData()
  }, [])

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2800)
  }

  const getTeeMeta = (p: Product): { design: TeeDesign; colour: TeeColour } => {
    const design: TeeDesign = p.name.includes('Cards')
      ? 'cards'
      : p.name.includes('Wave')
      ? 'wave'
      : 'scribble'
    const colour: TeeColour = p.colour.toLowerCase().includes('green')
      ? 'forest-green'
      : p.colour.toLowerCase().includes('white')
      ? 'white'
      : 'black'
    return { design, colour }
  }

  const handleTogglePublish = async (p: Product) => {
    const updated = { ...p, published: !p.published }
    await api.saveProduct(updated)
    showToast(`${p.name} ${updated.published ? 'published' : 'hidden'}.`)
    await loadData()
  }

  const handleOpenEditor = (product?: Product) => {
    if (product) {
      setEditingProduct({ ...product })
      setIsNew(false)
    } else {
      setEditingProduct({
        id: `prod-${Date.now()}`,
        slug: '',
        name: '',
        colour: '',
        colourKey: 'black',
        swatch: '',
        print: '',
        price: 0,
        blurb: '',
        ground: 'bone',
        zoomOrigin: '50% 50%',
        images: [],
        categoryId: null,
        categorySlug: '',
        categoryName: '',
        position: products.length + 1,
        published: true,
        variants: [
          { size: 'S', stock: 0 },
          { size: 'M', stock: 0 },
          { size: 'L', stock: 0 },
          { size: 'XL', stock: 0 },
          { size: 'XXL', stock: 0 },
        ],
      })
      setIsNew(true)
    }
  }

  const handleCloudinaryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : []
    if (!files.length || !editingProduct) return

    setUploadingImages(true)
    try {
      if (!isNew) {
        const updatedProduct = await api.uploadProductImages(editingProduct.id, files, false)
        setEditingProduct(updatedProduct)
        showToast(`Uploaded ${files.length} image(s) to Cloudinary & saved on product.`)
        await loadData()
      } else {
        const uploaded = await api.uploadToCloudinary(files, 'rof/products')
        const mergedUrls = Array.from(new Set([...uploaded.urls, ...editingProduct.images]))
        setEditingProduct({
          ...editingProduct,
          images: mergedUrls,
          thumbnailUrl: mergedUrls[0],
          cloudinaryImages: [
            ...(editingProduct.cloudinaryImages || []),
            ...uploaded.images,
          ],
        })
        showToast(`Uploaded ${files.length} image(s) to Cloudinary.`)
      }
    } catch (err: any) {
      showToast(err?.message || 'Cloudinary upload failed.')
    } finally {
      setUploadingImages(false)
      e.target.value = ''
    }
  }

  const handleRemoveImage = async (imgUrl: string) => {
    if (!editingProduct) return
    const nextImages = editingProduct.images.filter((u) => u !== imgUrl)
    if (!isNew && editingProduct.images.length > 1) {
      try {
        const updated = await api.deleteProductImage(editingProduct.id, { imageUrl: imgUrl })
        setEditingProduct(updated)
        showToast('Removed image from product.')
        await loadData()
        return
      } catch {
        // Fallback to local state update before save
      }
    }
    setEditingProduct({
      ...editingProduct,
      images: nextImages,
    })
  }

  const handleConfirmDestructiveAction = async () => {
    if (!confirmTarget) return
    setDeletingTarget(true)
    try {
      if (confirmTarget.type === 'product') {
        await api.deleteProduct(confirmTarget.id)
        if (editingProduct?.id === confirmTarget.id) {
          setEditingProduct(null)
        }
        showToast(`Deleted piece "${confirmTarget.name}" from catalog.`)
        await loadData()
      } else if (confirmTarget.type === 'category') {
        await api.deleteCategory(confirmTarget.id)
        showToast(`Deleted category capsule "${confirmTarget.name}".`)
        await loadData()
      } else if (confirmTarget.type === 'image' && confirmTarget.imageUrl) {
        await handleRemoveImage(confirmTarget.imageUrl)
      }
    } catch (err: any) {
      showToast(err?.message || 'Action failed.')
    } finally {
      setDeletingTarget(false)
      setConfirmTarget(null)
    }
  }

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingProduct) return

    // Ensure slug is URL-safe
    const cleanSlug =
      editingProduct.slug.trim() ||
      editingProduct.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')

    await api.saveProduct({
      ...editingProduct,
      slug: cleanSlug,
      swatch: editingProduct.swatch || '#141312',
    })
    showToast(`Saved ${editingProduct.name}.`)
    setEditingProduct(null)
    await loadData()
  }

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingCategory.name) return
    const slug =
      editingCategory.slug.trim() ||
      editingCategory.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')

    await api.saveCategory(
      {
        ...editingCategory,
        slug,
      },
      categoryBannerFile,
    )
    showToast(`Saved category capsule "${editingCategory.name}".`)
    setCategoryBannerFile(undefined)
    setEditingCategory({
      id: `cat-${Date.now()}`,
      slug: '',
      name: '',
      subtitle: 'SIGNATURE CAPSULE',
      description: '',
      bannerImageUrl: '',
      featured: true,
      active: true,
      position: categories.length + 1,
    })
    await loadData()
  }

  return (
    <div className="space-y-6 w-full">
      {/* Toast Alert */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed top-20 right-8 z-50 p-4 bg-[var(--bone)] text-[var(--ink)] border-2 border-[var(--ink)] shadow-2xl text-xs font-sans font-semibold flex items-center gap-2"
          >
            <Check className="h-4 w-4 text-[var(--acc-on-bone)]" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[var(--hairline)]">
        <div>
          <span className="label-caps text-[var(--acc)]">Collection Catalog & Cloudinary Media</span>
          <h1 className="text-3xl sm:text-4xl font-display text-[var(--bone)] mt-1">
            Products & Capsules
          </h1>
          <p className="text-xs text-[var(--muted)] font-sans">
            {products.length} pieces across {categories.length} category capsules
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Grid / Table Toggle */}
          <div className="flex items-center rounded-xl border border-[var(--hairline)] p-1 gap-1">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                viewMode === 'grid'
                  ? 'bg-[#2B3BFF] text-[#F4F4F0]'
                  : 'text-[var(--muted)] hover:text-[var(--bone)]'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="h-4 w-4" />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                viewMode === 'table'
                  ? 'bg-[#2B3BFF] text-[#F4F4F0]'
                  : 'text-[var(--muted)] hover:text-[var(--bone)]'
              }`}
              title="Table View"
            >
              <List className="h-4 w-4" />
            </motion.button>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setCategoryModalOpen(true)}
          >
            <Layers className="h-3.5 w-3.5 mr-1.5" />
            Manage Categories ({categories.length})
          </Button>

          <Button variant="primary" size="sm" onClick={() => handleOpenEditor()}>
            <Plus className="h-3.5 w-3.5 mr-1.5" />
            New Product
          </Button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* PRODUCT GRID VIEW */}
      {/* ============================================================ */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => {
            const meta = getTeeMeta(p)
            const totalStock = p.variants.reduce((sum, v) => sum + v.stock, 0)

            return (
              <div
                key={p.id}
                className="border border-[var(--hairline)] bg-[var(--surface-deep)] flex flex-col justify-between overflow-hidden group"
              >
                {/* Tile Preview */}
                <div
                  data-tone={p.ground}
                  className={`relative aspect-[4/3] flex items-center justify-center p-6 ${
                    p.ground === 'ink' ? 'bg-[var(--ink)]' : 'bg-[var(--bone-muted)]'
                  }`}
                >
                  <div className="absolute top-3 left-3">
                    <Numeral value={p.position} size="sm" />
                  </div>
                  {p.categoryName && (
                    <span className="absolute top-3 right-3 px-2 py-0.5 text-[9px] font-mono uppercase tracking-wider border border-[var(--hairline)] bg-[var(--ink)] text-[var(--bone)]">
                      {p.categoryName}
                    </span>
                  )}
                  <div className="w-full h-full flex items-center justify-center">
                    {p.images?.[0] && !brokenImageUrls[p.images[0]] ? (
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        onError={() =>
                          setBrokenImageUrls((prev) => ({ ...prev, [p.images[0]]: true }))
                        }
                        className="w-full h-full object-contain max-h-48"
                      />
                    ) : (
                      <TeeCutout
                        design={meta.design}
                        colour={meta.colour}
                        withDiamondAccent={false}
                        className="w-full h-full"
                      />
                    )}
                  </div>
                </div>

                {/* Info & Sizes Bar */}
                <div className="p-5 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] text-[var(--muted)] uppercase tracking-wider font-sans">
                        {p.colour}
                      </span>
                      <h3 className="font-serif text-xl text-[var(--bone)]">{p.name}</h3>
                      <p className="font-sans text-sm font-semibold text-[var(--bone)] mt-0.5">
                        {formatNaira(p.price)}
                      </p>
                    </div>

                    <button
                      onClick={() => handleTogglePublish(p)}
                      title={
                        p.published
                          ? 'Published (click to unpublish)'
                          : 'Unpublished (click to publish)'
                      }
                      className={`p-1.5 border text-xs cursor-pointer ${
                        p.published
                          ? 'border-[var(--bone)] text-[var(--bone)]'
                          : 'border-[var(--acc)] text-[var(--acc)]'
                      }`}
                    >
                      {p.published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </button>
                  </div>

                  {/* Stock chips */}
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-[var(--muted)] block mb-1.5">
                      Stock: {totalStock} total units
                    </span>
                    <div className="flex gap-1.5 text-xs font-mono">
                      {p.variants.map((v) => (
                        <span
                          key={v.size}
                          className={`px-2 py-1 border text-[11px] ${
                            v.stock <= 5
                              ? 'border-[var(--acc)] text-[var(--acc)] font-bold'
                              : 'border-[var(--hairline)] text-[var(--bone)]'
                          }`}
                        >
                          {v.size}: {v.stock}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[var(--hairline)] flex items-center justify-between">
                    <button
                      onClick={() => handleOpenEditor(p)}
                      className="text-xs uppercase tracking-wider font-semibold text-[var(--acc)] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      Edit & Upload Images
                    </button>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-[var(--muted)] font-mono">
                        {p.images.length} img(s)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmTarget({
                            type: 'product',
                            id: p.id,
                            name: `${p.name} (${p.colour})`,
                          })
                        }
                        title="Delete piece"
                        className="p-1.5 border border-[var(--hairline)] text-[var(--muted)] hover:border-[var(--acc)] hover:text-[var(--acc)] transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="border border-[var(--hairline)] bg-[var(--ink)] overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-[var(--surface-deep)] border-b border-[var(--hairline)] text-[var(--muted)] uppercase tracking-wider">
              <tr>
                <th className="p-3.5">Pos</th>
                <th className="p-3.5">Piece Name</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Colour</th>
                <th className="p-3.5">Price</th>
                <th className="p-3.5">Total Stock</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]/40">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-[var(--surface-tint)]">
                  <td className="p-3.5 font-mono font-bold text-[var(--acc)]">{p.position}</td>
                  <td className="p-3.5 font-serif text-sm font-semibold text-[var(--bone)]">
                    {p.name}
                  </td>
                  <td className="p-3.5 text-[var(--muted)]">{p.categoryName || '—'}</td>
                  <td className="p-3.5 text-[var(--muted)]">{p.colour}</td>
                  <td className="p-3.5 font-semibold text-[var(--bone)]">{formatNaira(p.price)}</td>
                  <td className="p-3.5 font-mono text-[var(--bone)]">
                    {p.variants.reduce((s, v) => s + v.stock, 0)} pcs
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2 py-0.5 text-[10px] uppercase font-semibold ${
                        p.published
                          ? 'bg-[var(--bone)] text-[var(--ink)]'
                          : 'border border-[var(--acc)] text-[var(--acc)]'
                      }`}
                    >
                      {p.published ? 'Published' : 'Hidden'}
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-2">
                    <button
                      onClick={() => handleOpenEditor(p)}
                      className="px-2 py-1 border border-[var(--hairline)] hover:border-[var(--bone)] text-[var(--bone)] cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmTarget({
                          type: 'product',
                          id: p.id,
                          name: `${p.name} (${p.colour})`,
                        })
                      }
                      className="px-2 py-1 border border-[var(--hairline)] hover:border-[var(--acc)] text-[var(--muted)] hover:text-[var(--acc)] cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ============================================================ */}
      {/* PRODUCT EDITOR MODAL WITH CLOUDINARY IMAGE UPLOAD */}
      {/* ============================================================ */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-4xl rounded-2xl bg-[var(--card-surface)] text-[var(--text-primary)] border border-[var(--border-strong)] shadow-2xl p-6 md:p-8 space-y-6 my-8">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--border-soft)]">
              <div>
                <span className="label-caps text-[var(--acc-adaptive)]">
                  {isNew ? 'Create New Piece' : 'Edit Piece & Cloudinary Assets'}
                </span>
                <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] mt-0.5">
                  {editingProduct.name.trim() || 'Untitled Piece'}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close product editor"
                onClick={() => setEditingProduct(null)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1.5 rounded-lg cursor-pointer transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column: Form Fields */}
              <div className="space-y-4 text-xs font-sans">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block uppercase tracking-wider font-semibold text-[var(--text-primary)] mb-1">
                      Piece Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingProduct.name}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, name: e.target.value })
                      }
                      placeholder="e.g. Lagos Boxy Tee"
                      className="w-full h-10 px-3 rounded-xl bg-[var(--card-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:border-[#2B3BFF]"
                    />
                  </div>
                  <div>
                    <label className="block uppercase tracking-wider font-semibold text-[var(--text-primary)] mb-1">
                      URL Slug
                    </label>
                    <input
                      type="text"
                      value={editingProduct.slug}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, slug: e.target.value })
                      }
                      placeholder="auto-generated-from-name"
                      className="w-full h-10 px-3 rounded-xl font-mono bg-[var(--card-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:border-[#2B3BFF]"
                    />
                  </div>
                </div>

                {/* Category Capsule Selector */}
                <div>
                  <label className="block uppercase tracking-wider font-semibold text-[var(--text-primary)] mb-1">
                    Category Capsule
                  </label>
                  <select
                    value={editingProduct.categorySlug || ''}
                    onChange={(e) => {
                      const cat = categories.find((c) => c.slug === e.target.value)
                      setEditingProduct({
                        ...editingProduct,
                        categoryId: cat?.id || null,
                        categorySlug: cat?.slug || '',
                        categoryName: cat?.name || '',
                      })
                    }}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--card-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] focus:outline-none focus:border-[#2B3BFF] cursor-pointer"
                  >
                    <option value="">Uncategorized</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.slug}>
                        {cat.name} ({cat.subtitle})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block uppercase tracking-wider font-semibold text-[var(--text-primary)] mb-1">
                      Colourway *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingProduct.colour}
                      onChange={(e) => {
                        const val = e.target.value
                        const trimmed = val.trim().toLowerCase()
                        const isGreen = trimmed.includes('green')
                        const isWhite = trimmed.includes('white')
                        const isBlack = trimmed.includes('black')
                        const colourKey = isGreen ? 'green' : isWhite ? 'white' : 'black'
                        const swatch = isGreen
                          ? '#1B382B'
                          : isWhite
                          ? '#F4F3EF'
                          : isBlack
                          ? '#141312'
                          : editingProduct.swatch
                        setEditingProduct({
                          ...editingProduct,
                          colour: val,
                          colourKey,
                          swatch,
                        })
                      }}
                      placeholder="e.g. Forest Green"
                      className="w-full h-10 px-3 rounded-xl bg-[var(--card-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:border-[#2B3BFF]"
                    />
                  </div>

                  <div>
                    <label className="block uppercase tracking-wider font-semibold text-[var(--text-primary)] mb-1">
                      Price (NGN) *
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={editingProduct.price > 0 ? editingProduct.price : ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          price: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      placeholder="e.g. 28000"
                      className="w-full h-10 px-3 rounded-xl bg-[var(--card-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:border-[#2B3BFF]"
                    />
                  </div>
                </div>

                {/* Clean Swatch Selector (Zero Image Clutter) */}
                <div>
                  <label className="block uppercase tracking-wider font-semibold text-[var(--text-primary)] mb-1.5">
                    Colour Swatch Tone
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { label: 'Forest Green', hex: '#1B382B', key: 'green' as const },
                      { label: 'Optic White', hex: '#F4F3EF', key: 'white' as const },
                      { label: 'Jet Black', hex: '#141312', key: 'black' as const },
                    ].map((preset) => {
                      const activeSwatch = editingProduct.swatch.toLowerCase() === preset.hex.toLowerCase()
                      return (
                        <button
                          key={preset.hex}
                          type="button"
                          onClick={() =>
                            setEditingProduct({
                              ...editingProduct,
                              colour: preset.label,
                              colourKey: preset.key,
                              swatch: preset.hex,
                            })
                          }
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[11px] font-mono cursor-pointer transition-colors ${
                            activeSwatch
                              ? 'bg-[#2B3BFF] text-[#F4F4F0] border-[#2B3BFF] font-bold'
                              : 'bg-[var(--card-subtle)] text-[var(--text-primary)] border-[var(--border-soft)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="h-3 w-3 rounded-full border border-white/30"
                            style={{ backgroundColor: preset.hex }}
                          />
                          <span>{preset.label}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <label className="block uppercase tracking-wider font-semibold text-[var(--text-primary)] mb-1">
                    Print Specification *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.print}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, print: e.target.value })
                    }
                    placeholder="e.g. Multi-layer plastisol chest screenprint"
                    className="w-full h-10 px-3 rounded-xl bg-[var(--card-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:border-[#2B3BFF]"
                  />
                </div>

                <div>
                  <label className="block uppercase tracking-wider font-semibold text-[var(--text-primary)] mb-1">
                    Blurb / Story *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={editingProduct.blurb}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, blurb: e.target.value })
                    }
                    placeholder="Describe fabric GSM, boxy silhouette, and story..."
                    className="w-full p-3 rounded-xl bg-[var(--card-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:border-[#2B3BFF]"
                  />
                </div>

                <div>
                  <label className="block uppercase tracking-wider font-semibold text-[var(--text-primary)] mb-1">
                    Ground Colour *
                  </label>
                  <select
                    value={editingProduct.ground}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, ground: e.target.value as any })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-[var(--card-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] focus:outline-none focus:border-[#2B3BFF] cursor-pointer"
                  >
                    <option value="bone">Bone Ground (Light card stage)</option>
                    <option value="ink">Ink Ground (Obsidian card stage)</option>
                  </select>
                </div>

                {/* Stock per size */}
                <div>
                  <label className="block uppercase tracking-wider font-semibold text-[var(--text-primary)] mb-2">
                    Inventory Stock Per Size
                  </label>
                  <div className="grid grid-cols-5 gap-2 font-mono">
                    {editingProduct.variants.map((v, i) => (
                      <div key={v.size} className="text-center">
                        <span className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                          {v.size}
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={isNew && v.stock === 0 ? '' : v.stock}
                          placeholder="0"
                          onChange={(e) => {
                            const newVariants = [...editingProduct.variants]
                            newVariants[i] = {
                              ...v,
                              stock: Math.max(0, parseInt(e.target.value) || 0),
                            }
                            setEditingProduct({ ...editingProduct, variants: newVariants })
                          }}
                          className="w-full h-10 text-center rounded-xl bg-[var(--card-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 font-semibold focus:outline-none focus:border-[#2B3BFF]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Live Preview Div & Clean Cloudinary Upload */}
              <div className="space-y-4">
                {/* Live Storefront Preview Div (Stays Blank When Uncategorized or No Media Uploaded) */}
                {(() => {
                  const activePreviewUrl = editingProduct.images.find(
                    (url) => Boolean(url) && !brokenImageUrls[url]
                  )
                  const isUncategorized = !editingProduct.categorySlug
                  const isInkGround = editingProduct.ground === 'ink'
                  const totalUnits = editingProduct.variants.reduce((sum, v) => sum + v.stock, 0)
                  const showGarmentImage = !isUncategorized && Boolean(activePreviewUrl)

                  return (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono uppercase tracking-[0.12em] font-bold text-[var(--text-primary)]">
                          Live Garment Preview
                        </span>
                        <span className="text-[10px] font-mono uppercase tracking-[0.1em] text-[var(--text-muted)]">
                          {isUncategorized
                            ? 'Blank Stage (Uncategorized)'
                            : isInkGround
                            ? 'Ink Ground'
                            : 'Bone Ground'}
                        </span>
                      </div>

                      <div
                        className={`rounded-2xl border p-5 flex flex-col justify-between min-h-[296px] transition-colors ${
                          isInkGround
                            ? 'bg-[#0B0C0F] text-[#F4F4F0] border-[#F4F4F0]/15'
                            : 'bg-[#ECECE6] text-[#0A0A0A] border-[#0A0A0A]/15'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-sm font-extrabold text-[#2B3BFF] tabular-nums">
                            {String(editingProduct.position).padStart(2, '0')}
                          </span>
                          {editingProduct.colour.trim() ? (
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border ${
                                isInkGround
                                  ? 'bg-[#1A1E28] text-[#F4F4F0] border-[#F4F4F0]/20'
                                  : 'bg-white text-[#0A0A0A] border-[#0A0A0A]/15'
                              }`}
                            >
                              {editingProduct.swatch && (
                                <span
                                  aria-hidden="true"
                                  className="h-2.5 w-2.5 rounded-full border border-black/20"
                                  style={{ backgroundColor: editingProduct.swatch }}
                                />
                              )}
                              <span>{editingProduct.colour}</span>
                            </span>
                          ) : (
                            <span
                              className={`text-[10px] font-mono uppercase tracking-wider ${
                                isInkGround ? 'text-[#B6BCC9]' : 'text-[#454852]'
                              }`}
                            >
                              No colour set
                            </span>
                          )}
                        </div>

                        <div className="w-full flex-1 flex items-center justify-center py-4">
                          {showGarmentImage ? (
                            <img
                              src={activePreviewUrl}
                              alt={editingProduct.name || 'Product preview'}
                              onError={() =>
                                setBrokenImageUrls((prev) => ({
                                  ...prev,
                                  [activePreviewUrl!]: true,
                                }))
                              }
                              className="w-full h-full max-h-44 object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.28)]"
                            />
                          ) : (
                            <div
                              className={`w-full h-36 rounded-xl border border-dashed flex flex-col items-center justify-center px-4 text-center ${
                                isInkGround
                                  ? 'border-[#F4F4F0]/15 text-[#B6BCC9]'
                                  : 'border-[#0A0A0A]/20 text-[#454852]'
                              }`}
                            >
                              <span className="font-mono text-[10px] uppercase tracking-[0.12em]">
                                {isUncategorized
                                  ? 'Preview cleared — select a category & upload media'
                                  : 'Blank stage — upload a garment image below'}
                              </span>
                            </div>
                          )}
                        </div>

                        <div
                          className={`pt-3 border-t flex items-end justify-between gap-3 ${
                            isInkGround ? 'border-[#F4F4F0]/15' : 'border-[#0A0A0A]/15'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="font-display text-base font-bold leading-tight truncate">
                              {editingProduct.name.trim() || '—'}
                            </p>
                            <p
                              className={`text-[11px] font-mono mt-0.5 truncate ${
                                isInkGround ? 'text-[#B6BCC9]' : 'text-[#454852]'
                              }`}
                            >
                              {editingProduct.print.trim() || 'No specification entered'}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="font-sans text-base font-extrabold">
                              {editingProduct.price > 0 ? formatNaira(editingProduct.price) : '—'}
                            </p>
                            <p
                              className={`text-[10px] font-mono ${
                                isInkGround ? 'text-[#B6BCC9]' : 'text-[#454852]'
                              }`}
                            >
                              {totalUnits > 0 ? `${totalUnits} units` : '0 units'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })()}

                {/* Cloudinary Image Upload Box */}
                <div className="p-4 rounded-2xl border border-dashed border-[#2B3BFF]/60 bg-[var(--card-subtle)] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="label-caps text-[var(--acc-adaptive)] flex items-center gap-1.5 font-bold">
                      <UploadCloud className="h-4 w-4" />
                      Cloudinary Media
                    </span>
                    <span className="text-[10px] font-mono text-[var(--text-muted)]">
                      Optional upload
                    </span>
                  </div>

                  <label className="flex flex-col items-center justify-center p-4 rounded-xl border border-[var(--border-strong)] hover:border-[#2B3BFF] cursor-pointer bg-[var(--card-surface)] transition-colors text-center">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleCloudinaryUpload}
                      disabled={uploadingImages}
                      className="hidden"
                    />
                    <span className="text-xs font-mono uppercase tracking-wider font-semibold text-[var(--text-primary)]">
                      {uploadingImages
                        ? 'Uploading to Cloudinary...'
                        : '+ Select Product Image(s) to Upload'}
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)] mt-1">
                      PNG, WEBP, JPG &bull; Preview updates automatically
                    </span>
                  </label>

                  {editingProduct.images.length > 0 && (
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {editingProduct.images.map((url, idx) => (
                        <div
                          key={`${url}-${idx}`}
                          className="flex items-center justify-between gap-2 p-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card-surface)] text-[11px]"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {!brokenImageUrls[url] ? (
                              <img
                                src={url}
                                alt=""
                                onError={() =>
                                  setBrokenImageUrls((prev) => ({ ...prev, [url]: true }))
                                }
                                className="h-8 w-8 rounded-lg object-contain bg-[var(--card-subtle)] shrink-0"
                              />
                            ) : (
                              <span className="h-8 w-8 rounded-lg bg-[var(--card-subtle)] flex items-center justify-center font-mono text-[10px] text-[var(--text-muted)] shrink-0">
                                IMG
                              </span>
                            )}
                            <span className="font-mono text-[var(--text-muted)] truncate">
                              {url}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmTarget({
                                type: 'image',
                                id: editingProduct.id,
                                name: url.split('/').pop() || 'Product Image',
                                imageUrl: url,
                              })
                            }
                            className="text-[var(--text-muted)] hover:text-[#2B3BFF] p-1 cursor-pointer"
                            title="Remove image"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="col-span-full pt-4 border-t border-[var(--border-soft)] flex flex-wrap items-center justify-between gap-3">
                {!isNew ? (
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmTarget({
                        type: 'product',
                        id: editingProduct.id,
                        name: `${editingProduct.name} (${editingProduct.colour})`,
                      })
                    }
                    className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#2B3BFF]/50 text-xs font-mono uppercase tracking-wider text-[var(--acc-adaptive)] hover:bg-[#2B3BFF] hover:text-[#F4F4F0] transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Piece
                  </button>
                ) : (
                  <div />
                )}
                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setEditingProduct(null)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary">
                    <Save className="h-4 w-4 mr-1.5" />
                    Save Piece Changes
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* CATEGORY CAPSULES MANAGER MODAL */}
      {/* ============================================================ */}
      {categoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-3xl bg-[var(--ink)] border border-[var(--hairline)] shadow-2xl p-6 md:p-8 space-y-6 my-8">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--hairline)]">
              <div>
                <span className="label-caps text-[var(--acc)]">Category Page Management</span>
                <h2 className="font-serif text-2xl text-[var(--bone)] mt-0.5">
                  Collection Category Capsules
                </h2>
              </div>
              <button
                onClick={() => setCategoryModalOpen(false)}
                className="text-[var(--muted)] hover:text-[var(--bone)] p-1 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Existing Categories List */}
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between p-3 border border-[var(--hairline)] bg-[var(--surface-deep)] text-xs"
                >
                  <div className="flex items-center gap-3">
                    {cat.bannerImageUrl && (
                      <img
                        src={cat.bannerImageUrl}
                        alt={cat.name}
                        className="h-10 w-10 object-contain bg-[var(--ink)] p-1"
                      />
                    )}
                    <div>
                      <p className="font-serif text-base text-[var(--bone)] font-bold">
                        {cat.name}{' '}
                        <span className="text-[10px] font-mono text-[var(--acc)]">
                          (/categories/{cat.slug})
                        </span>
                      </p>
                      <p className="text-[11px] text-[var(--muted)]">{cat.subtitle}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingCategory({ ...cat })}
                      className="px-2.5 py-1 border border-[var(--hairline)] text-[var(--bone)] hover:border-[var(--acc)] cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmTarget({
                          type: 'category',
                          id: cat.id,
                          name: cat.name,
                        })
                      }
                      className="p-1.5 border border-[var(--hairline)] text-[var(--muted)] hover:text-[var(--acc)] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Create / Edit Category Form */}
            <form
              onSubmit={handleSaveCategory}
              className="pt-4 border-t border-[var(--hairline)] space-y-4 text-xs"
            >
              <span className="label-caps text-[var(--acc)] block">
                Create or Update Category Capsule
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-[var(--muted)] mb-1">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingCategory.name}
                    onChange={(e) =>
                      setEditingCategory({ ...editingCategory, name: e.target.value })
                    }
                    placeholder="Destined Series"
                    className="w-full h-10 px-3 bg-transparent border border-[var(--hairline)] text-[var(--bone)]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-[var(--muted)] mb-1">
                    Slug
                  </label>
                  <input
                    type="text"
                    value={editingCategory.slug}
                    onChange={(e) =>
                      setEditingCategory({ ...editingCategory, slug: e.target.value })
                    }
                    placeholder="destined-series"
                    className="w-full h-10 px-3 font-mono bg-transparent border border-[var(--hairline)] text-[var(--bone)]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-[var(--muted)] mb-1">
                    Subtitle Badge
                  </label>
                  <input
                    type="text"
                    value={editingCategory.subtitle || ''}
                    onChange={(e) =>
                      setEditingCategory({ ...editingCategory, subtitle: e.target.value })
                    }
                    placeholder="SIGNATURE CAPSULE"
                    className="w-full h-10 px-3 bg-transparent border border-[var(--hairline)] text-[var(--bone)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-[var(--muted)] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editingCategory.description || ''}
                  onChange={(e) =>
                    setEditingCategory({ ...editingCategory, description: e.target.value })
                  }
                  className="w-full p-3 bg-transparent border border-[var(--hairline)] text-[var(--bone)]"
                />
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-xs font-mono text-[var(--bone)] cursor-pointer border border-[var(--hairline)] px-3 py-2">
                  <UploadCloud className="h-4 w-4 text-[var(--acc)]" />
                  <span>
                    {categoryBannerFile
                      ? `Banner: ${categoryBannerFile.name}`
                      : 'Upload Cloudinary Category Banner'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setCategoryBannerFile(e.target.files?.[0])}
                    className="hidden"
                  />
                </label>

                <Button type="submit" variant="primary" size="sm">
                  <Save className="h-3.5 w-3.5 mr-1.5" />
                  Save Category Capsule
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* RADIX DIALOG CONFIRMATION MODAL FOR DESTRUCTIVE ACTIONS */}
      {/* ============================================================ */}
      <Dialog.Root
        open={Boolean(confirmTarget)}
        onOpenChange={(open) => {
          if (!open && !deletingTarget) setConfirmTarget(null)
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-[61] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[var(--border-strong)] bg-[var(--card-surface)] text-[var(--text-primary)] p-6 shadow-2xl focus:outline-none space-y-5">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--border-soft)]">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl border border-[#2B3BFF]/40 bg-[#2B3BFF]/15 flex items-center justify-center shrink-0">
                  <AlertTriangle className="h-4 w-4 text-[var(--acc-adaptive)]" />
                </div>
                <div>
                  <span className="label-caps text-[var(--acc-adaptive)] block">
                    Destructive Studio Action
                  </span>
                  <Dialog.Title className="font-display text-xl font-bold text-[var(--text-primary)]">
                    {confirmTarget?.type === 'product'
                      ? 'Delete Archive Piece'
                      : confirmTarget?.type === 'category'
                      ? 'Delete Category Capsule'
                      : 'Remove Product Image'}
                  </Dialog.Title>
                </div>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  disabled={deletingTarget}
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 cursor-pointer"
                  aria-label="Close confirmation dialog"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>

            <Dialog.Description className="text-xs font-sans text-[var(--text-muted)] leading-relaxed">
              You are about to permanently remove{' '}
              <strong className="text-[var(--text-primary)] font-mono">{confirmTarget?.name}</strong>{' '}
              from the ROF studio catalog. This action is recorded in the studio audit ledger and
              cannot be undone.
            </Dialog.Description>

            <div className="pt-2 border-t border-[var(--border-soft)] flex items-center justify-end gap-3">
              <Dialog.Close asChild>
                <Button type="button" variant="secondary" size="sm" disabled={deletingTarget}>
                  Cancel
                </Button>
              </Dialog.Close>
              <button
                type="button"
                disabled={deletingTarget}
                onClick={handleConfirmDestructiveAction}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#2B3BFF] text-[#F4F4F0] text-xs font-mono uppercase tracking-wider font-semibold hover:opacity-90 transition-opacity flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {deletingTarget ? 'Removing...' : 'Confirm Deletion'}
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}
