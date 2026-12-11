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
      const defaultCat = categories[0]
      setEditingProduct({
        id: `prod-${Date.now()}`,
        slug: `new-piece-${Date.now().toString().slice(-4)}`,
        name: 'New Boxy Tee',
        colour: 'Black',
        colourKey: 'black',
        swatch: '#141312',
        print: 'Original ROF chest print spec',
        price: 28000,
        blurb: 'Heavyweight combed cotton cut with dropped shoulders.',
        ground: 'bone',
        zoomOrigin: '50% 50%',
        images: ['/images/tees/scribble-black.png'],
        categoryId: defaultCat?.id || null,
        categorySlug: defaultCat?.slug || '',
        categoryName: defaultCat?.name || '',
        position: products.length + 1,
        published: true,
        variants: [
          { size: 'S', stock: 15 },
          { size: 'M', stock: 20 },
          { size: 'L', stock: 25 },
          { size: 'XL', stock: 15 },
          { size: 'XXL', stock: 10 },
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
      images: nextImages.length > 0 ? nextImages : ['/images/tees/scribble-black.png'],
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
                    {p.images?.[0] ? (
                      <img
                        src={p.images[0]}
                        alt={p.name}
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
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-4xl bg-[var(--ink)] border border-[var(--hairline)] shadow-2xl p-6 md:p-8 space-y-6 my-8">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--hairline)]">
              <div>
                <span className="label-caps text-[var(--acc)]">
                  {isNew ? 'Create New Piece' : 'Edit Piece & Cloudinary Assets'}
                </span>
                <h2 className="font-serif text-2xl text-[var(--bone)] mt-0.5">
                  {editingProduct.name}
                </h2>
              </div>
              <button
                onClick={() => setEditingProduct(null)}
                className="text-[var(--muted)] hover:text-[var(--bone)] p-1 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column: Form Fields */}
              <div className="space-y-4 text-xs font-sans">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block uppercase tracking-wider font-semibold text-[var(--bone)] mb-1">
                      Piece Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingProduct.name}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, name: e.target.value })
                      }
                      className="w-full h-10 px-3 bg-transparent border border-[var(--hairline)] text-[var(--bone)] focus:outline-none focus:border-[var(--acc)]"
                    />
                  </div>
                  <div>
                    <label className="block uppercase tracking-wider font-semibold text-[var(--bone)] mb-1">
                      URL Slug *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingProduct.slug}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, slug: e.target.value })
                      }
                      className="w-full h-10 px-3 font-mono bg-transparent border border-[var(--hairline)] text-[var(--bone)] focus:outline-none focus:border-[var(--acc)]"
                    />
                  </div>
                </div>

                {/* Category Capsule Selector */}
                <div>
                  <label className="block uppercase tracking-wider font-semibold text-[var(--bone)] mb-1">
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
                    className="w-full h-10 px-3 bg-[var(--ink)] border border-[var(--hairline)] text-[var(--bone)] focus:outline-none focus:border-[var(--acc)] cursor-pointer"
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
                    <label className="block uppercase tracking-wider font-semibold text-[var(--bone)] mb-1">
                      Colourway *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingProduct.colour}
                      onChange={(e) => {
                        const val = e.target.value
                        const colourKey = val.toLowerCase().includes('green')
                          ? 'green'
                          : val.toLowerCase().includes('white')
                          ? 'white'
                          : 'black'
                        setEditingProduct({
                          ...editingProduct,
                          colour: val,
                          colourKey,
                        })
                      }}
                      className="w-full h-10 px-3 bg-transparent border border-[var(--hairline)] text-[var(--bone)] focus:outline-none focus:border-[var(--acc)]"
                    />
                  </div>

                  <div>
                    <label className="block uppercase tracking-wider font-semibold text-[var(--bone)] mb-1">
                      Price (NGN) *
                    </label>
                    <input
                      type="number"
                      required
                      value={editingProduct.price}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, price: Number(e.target.value) })
                      }
                      className="w-full h-10 px-3 bg-transparent border border-[var(--hairline)] text-[var(--bone)] focus:outline-none focus:border-[var(--acc)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block uppercase tracking-wider font-semibold text-[var(--bone)] mb-1">
                    Print Specification *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.print}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, print: e.target.value })
                    }
                    className="w-full h-10 px-3 bg-transparent border border-[var(--hairline)] text-[var(--bone)] focus:outline-none focus:border-[var(--acc)]"
                  />
                </div>

                <div>
                  <label className="block uppercase tracking-wider font-semibold text-[var(--bone)] mb-1">
                    Blurb / Story *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={editingProduct.blurb}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, blurb: e.target.value })
                    }
                    className="w-full p-3 bg-transparent border border-[var(--hairline)] text-[var(--bone)] focus:outline-none focus:border-[var(--acc)]"
                  />
                </div>

                <div>
                  <label className="block uppercase tracking-wider font-semibold text-[var(--bone)] mb-1">
                    Ground Colour *
                  </label>
                  <select
                    value={editingProduct.ground}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, ground: e.target.value as any })
                    }
                    className="w-full h-10 px-3 bg-[var(--ink)] border border-[var(--hairline)] text-[var(--bone)] focus:outline-none focus:border-[var(--acc)] cursor-pointer"
                  >
                    <option value="bone">Bone Ground (Black & Green tees)</option>
                    <option value="ink">Ink Ground (White tees)</option>
                  </select>
                </div>

                {/* Stock per size */}
                <div>
                  <label className="block uppercase tracking-wider font-semibold text-[var(--bone)] mb-2">
                    Inventory Stock Per Size
                  </label>
                  <div className="grid grid-cols-5 gap-2 font-mono">
                    {editingProduct.variants.map((v, i) => (
                      <div key={v.size} className="text-center">
                        <span className="block text-[10px] text-[var(--muted)] mb-1">{v.size}</span>
                        <input
                          type="number"
                          min={0}
                          value={v.stock}
                          onChange={(e) => {
                            const newVariants = [...editingProduct.variants]
                            newVariants[i] = {
                              ...v,
                              stock: Math.max(0, parseInt(e.target.value) || 0),
                            }
                            setEditingProduct({ ...editingProduct, variants: newVariants })
                          }}
                          className="w-full h-9 text-center bg-transparent border border-[var(--hairline)] text-[var(--bone)] focus:outline-none focus:border-[var(--acc)]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Cloudinary Upload & Live Ground Preview */}
              <div className="space-y-4">
                {/* Cloudinary Image Upload Box */}
                <div className="p-4 border border-dashed border-[var(--acc)]/60 bg-[var(--surface-deep)] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="label-caps text-[var(--acc)] flex items-center gap-1.5">
                      <UploadCloud className="h-4 w-4" />
                      Cloudinary Image Upload
                    </span>
                    <span className="text-[10px] font-mono text-[var(--muted)]">
                      Saves URL to product
                    </span>
                  </div>

                  <label className="flex flex-col items-center justify-center p-4 border border-[var(--hairline)] hover:border-[var(--acc)] cursor-pointer bg-[var(--ink)] transition-colors text-center">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleCloudinaryUpload}
                      disabled={uploadingImages}
                      className="hidden"
                    />
                    <span className="text-xs font-mono uppercase tracking-wider text-[var(--bone)]">
                      {uploadingImages
                        ? 'Uploading to Cloudinary...'
                        : '+ Select Product Image(s) to Upload'}
                    </span>
                    <span className="text-[10px] text-[var(--muted)] mt-1">
                      PNG, WEBP, JPG • Automatically optimized & stored on Product
                    </span>
                  </label>

                  {/* Uploaded Image URLs & Thumbnails */}
                  <div className="space-y-2 max-h-36 overflow-y-auto">
                    {editingProduct.images.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="flex items-center justify-between gap-2 p-2 border border-[var(--hairline)] bg-[var(--ink)] text-[11px]"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={url}
                            alt=""
                            className="h-8 w-8 object-contain bg-[var(--surface-deep)] shrink-0"
                          />
                          <span className="font-mono text-[var(--muted)] truncate">{url}</span>
                        </div>
                        {editingProduct.images.length > 1 && (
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
                            className="text-[var(--muted)] hover:text-[var(--acc)] p-1 cursor-pointer"
                            title="Remove image"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Live Preview on Selected Ground */}
                <div
                  data-tone={editingProduct.ground}
                  className={`aspect-square w-full p-6 border border-[var(--hairline)] flex flex-col justify-between ${
                    editingProduct.ground === 'ink' ? 'bg-[var(--ink)]' : 'bg-[var(--bone-muted)]'
                  }`}
                >
                  <div className="flex justify-between items-center text-xs">
                    <Numeral value={editingProduct.position} size="sm" />
                    <span className="text-[10px] uppercase font-mono text-[var(--muted)]">
                      {editingProduct.ground.toUpperCase()} GROUND
                    </span>
                  </div>
                  <div className="w-full flex-1 flex items-center justify-center">
                    {editingProduct.images?.[0] ? (
                      <img
                        src={editingProduct.images[0]}
                        alt={editingProduct.name}
                        className="w-full h-full max-h-44 object-contain"
                      />
                    ) : (
                      <TeeCutout
                        design={getTeeMeta(editingProduct).design}
                        colour={getTeeMeta(editingProduct).colour}
                        withDiamondAccent={false}
                        className="w-full h-full max-h-44"
                      />
                    )}
                  </div>
                  <div className="text-center font-serif text-sm">
                    {editingProduct.name} ({editingProduct.colour})
                  </div>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="col-span-full pt-4 border-t border-[var(--hairline)] flex flex-wrap items-center justify-between gap-3">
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
                    className="min-h-[40px] px-3.5 py-2 border border-[var(--acc)]/60 text-xs font-mono uppercase tracking-wider text-[var(--acc)] hover:bg-[var(--acc)] hover:text-[var(--bone)] transition-colors flex items-center gap-1.5 cursor-pointer"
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
          <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-sm" />
          <Dialog.Content className="pane-ink fixed left-1/2 top-1/2 z-[61] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 border border-[var(--acc)] bg-[var(--ink)] p-6 shadow-2xl focus:outline-none space-y-5">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--hairline)]">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 border border-[var(--acc)] bg-[var(--acc)]/10 flex items-center justify-center shrink-0">
                  <AlertTriangle className="h-4 w-4 text-[var(--acc)]" />
                </div>
                <div>
                  <span className="label-caps text-[var(--acc)] block">
                    Destructive Studio Action
                  </span>
                  <Dialog.Title className="font-serif text-xl text-[var(--bone)]">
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
                  className="text-[var(--muted)] hover:text-[var(--bone)] p-1 cursor-pointer"
                  aria-label="Close confirmation dialog"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>

            <Dialog.Description className="text-xs font-sans text-[var(--muted)] leading-relaxed">
              You are about to permanently remove{' '}
              <strong className="text-[var(--bone)] font-mono">{confirmTarget?.name}</strong> from
              the ROF studio catalog. This action is recorded in the studio audit ledger and cannot
              be undone.
            </Dialog.Description>

            <div className="pt-2 border-t border-[var(--hairline)] flex items-center justify-end gap-3">
              <Dialog.Close asChild>
                <Button type="button" variant="secondary" size="sm" disabled={deletingTarget}>
                  Cancel
                </Button>
              </Dialog.Close>
              <button
                type="button"
                disabled={deletingTarget}
                onClick={handleConfirmDestructiveAction}
                className="min-h-[40px] px-4 py-2 bg-[var(--acc)] text-[var(--bone)] text-xs font-mono uppercase tracking-wider font-semibold hover:opacity-90 transition-opacity flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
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
