'use client'

import { useEffect, useState } from 'react'
import { getAllProducts, createProduct, updateProduct, deleteProduct } from '@/lib/actions/products'
import { getAllCategories } from '@/lib/actions/categories'
import type { Product, Category } from '@/lib/types/database'
import { DataTable } from '@/components/admin/data-table'
import { FormModal } from '@/components/admin/form-modal'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Toggle } from '@/components/ui/toggle'
import { PageSpinner } from '@/components/ui/spinner'
import { toast } from '@/components/ui/toast'
import { formatPrice } from '@/lib/utils/format'
import { Plus, Pencil, Trash2 } from 'lucide-react'

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [saving, setSaving] = useState(false)

  // Form state
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [basePrice, setBasePrice] = useState('')
  const [priceL, setPriceL] = useState('')
  const [availableSizes, setAvailableSizes] = useState<string[]>(['M'])
  const [availableTemps, setAvailableTemps] = useState<string[]>(['cold'])
  const [allergens, setAllergens] = useState('')
  const [isCustomizable, setIsCustomizable] = useState(true)
  const [isVisible, setIsVisible] = useState(true)
  const [isAvailable, setIsAvailable] = useState(true)
  const [sortOrder, setSortOrder] = useState('0')

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const [productsRes, categoriesRes] = await Promise.all([
      getAllProducts(),
      getAllCategories(),
    ])
    if ('data' in productsRes) setProducts(productsRes.data)
    if ('data' in categoriesRes) setCategories(categoriesRes.data)
    setLoading(false)
  }

  function openCreate() {
    setEditing(null)
    resetForm()
    setModalOpen(true)
  }

  function openEdit(product: Product) {
    setEditing(product)
    setName(product.name)
    setSlug(product.slug)
    setDescription(product.description ?? '')
    setCategoryId(product.category_id)
    setBasePrice(String(product.base_price))
    const prices = product.prices as Record<string, number> | null
    setPriceL(prices?.L ? String(prices.L) : '')
    setAvailableSizes(product.available_sizes ?? ['M'])
    setAvailableTemps(product.available_temps ?? ['cold'])
    setAllergens((product.allergens ?? []).join(', '))
    setIsCustomizable(product.is_customizable)
    setIsVisible(product.is_visible)
    setIsAvailable(product.is_available)
    setSortOrder(String(product.sort_order))
    setModalOpen(true)
  }

  function resetForm() {
    setName('')
    setSlug('')
    setDescription('')
    setCategoryId(categories[0]?.id ?? '')
    setBasePrice('')
    setPriceL('')
    setAvailableSizes(['M'])
    setAvailableTemps(['cold'])
    setAllergens('')
    setIsCustomizable(true)
    setIsVisible(true)
    setIsAvailable(true)
    setSortOrder('0')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    const prices: Record<string, number> = { M: parseFloat(basePrice) || 0 }
    if (availableSizes.includes('L') && priceL) prices.L = parseFloat(priceL) || 0

    const productData = {
      name,
      slug: slug || name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
      description: description || null,
      category_id: categoryId,
      base_price: parseFloat(basePrice) || 0,
      prices,
      available_sizes: availableSizes,
      available_temps: availableTemps,
      allergens: allergens ? allergens.split(',').map((a) => a.trim()).filter(Boolean) : [],
      is_customizable: isCustomizable,
      is_visible: isVisible,
      is_available: isAvailable,
      sort_order: parseInt(sortOrder) || 0,
    }

    const result = editing
      ? await updateProduct(editing.id, productData)
      : await createProduct(productData as any)

    if ('error' in result) {
      toast(result.error, 'error')
    } else {
      toast(editing ? 'Produkt aktualisiert!' : 'Produkt erstellt!', 'success')
      setModalOpen(false)
      loadData()
    }
    setSaving(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Produkt wirklich löschen?')) return
    const result = await deleteProduct(id)
    if ('error' in result) toast(result.error, 'error')
    else {
      toast('Produkt gelöscht.', 'success')
      loadData()
    }
  }

  async function handleToggle(product: Product, field: 'is_visible' | 'is_available') {
    const result = await updateProduct(product.id, { [field]: !product[field] })
    if ('error' in result) toast(result.error, 'error')
    else loadData()
  }

  if (loading) return <PageSpinner />

  const columns = [
    {
      key: 'name',
      label: 'Name',
      render: (p: Product) => (
        <span className="font-medium text-[var(--foreground)]">{p.name}</span>
      ),
    },
    {
      key: 'category',
      label: 'Kategorie',
      render: (p: Product) => {
        const cat = categories.find((c) => c.id === p.category_id)
        return <span className="text-[var(--muted-foreground)]">{cat?.name ?? '-'}</span>
      },
    },
    {
      key: 'base_price',
      label: 'Preis',
      render: (p: Product) => <span className="font-semibold">{formatPrice(p.base_price)}</span>,
    },
    {
      key: 'is_visible',
      label: 'Sichtbar',
      render: (p: Product) => (
        <Toggle checked={p.is_visible} onChange={() => handleToggle(p, 'is_visible')} />
      ),
    },
    {
      key: 'is_available',
      label: 'Verfügbar',
      render: (p: Product) => (
        <Toggle checked={p.is_available} onChange={() => handleToggle(p, 'is_available')} />
      ),
    },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold font-[family-name:var(--font-fredoka)] text-[var(--foreground)]">
          Produkte
        </h1>
        <Button variant="primary" onClick={openCreate}>
          <Plus size={18} className="mr-1" /> Neues Produkt
        </Button>
      </div>

      <DataTable
        data={products}
        columns={columns}
        searchKey="name"
        searchPlaceholder="Produkt suchen..."
        actions={(product) => (
          <>
            <button onClick={() => openEdit(product)} className="p-2 text-[var(--info)] hover:bg-[var(--muted)] rounded-[var(--radius-sm)] transition cursor-pointer">
              <Pencil size={16} />
            </button>
            <button onClick={() => handleDelete(product.id)} className="p-2 text-[var(--error)] hover:bg-[var(--muted)] rounded-[var(--radius-sm)] transition cursor-pointer">
              <Trash2 size={16} />
            </button>
          </>
        )}
      />

      <FormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Produkt bearbeiten' : 'Neues Produkt'}
        onSubmit={handleSubmit}
        loading={saving}
      >
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} required className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Slug</label>
            <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="auto-generiert" className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Kategorie</label>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm">
              <option value="">Auswählen...</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">Beschreibung</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Preis M (€)</label>
            <input type="number" step="0.01" value={basePrice} onChange={(e) => setBasePrice(e.target.value)} required className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Preis L (€)</label>
            <input type="number" step="0.01" value={priceL} onChange={(e) => setPriceL(e.target.value)} placeholder="optional" className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Größen</label>
            <div className="flex gap-2">
              {['M', 'L', 'Standard'].map((size) => (
                <label key={size} className="flex items-center gap-1.5 text-sm">
                  <input
                    type="checkbox"
                    checked={availableSizes.includes(size)}
                    onChange={(e) => {
                      if (e.target.checked) setAvailableSizes([...availableSizes, size])
                      else setAvailableSizes(availableSizes.filter((s) => s !== size))
                    }}
                  />
                  {size}
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Temperatur</label>
            <div className="flex gap-2">
              {['cold', 'hot'].map((temp) => (
                <label key={temp} className="flex items-center gap-1.5 text-sm">
                  <input
                    type="checkbox"
                    checked={availableTemps.includes(temp)}
                    onChange={(e) => {
                      if (e.target.checked) setAvailableTemps([...availableTemps, temp])
                      else setAvailableTemps(availableTemps.filter((t) => t !== temp))
                    }}
                  />
                  {temp === 'cold' ? 'Kalt' : 'Heiß'}
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Allergene (kommagetrennt)</label>
            <input value={allergens} onChange={(e) => setAllergens(e.target.value)} placeholder="milk, gluten, eggs" className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Sortierung</label>
            <input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" />
          </div>
          <div className="col-span-2 flex gap-6">
            <Toggle label="Anpassbar" checked={isCustomizable} onChange={setIsCustomizable} />
            <Toggle label="Sichtbar" checked={isVisible} onChange={setIsVisible} />
            <Toggle label="Verfügbar" checked={isAvailable} onChange={setIsAvailable} />
          </div>
        </div>
      </FormModal>
    </div>
  )
}
