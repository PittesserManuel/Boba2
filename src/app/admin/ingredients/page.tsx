'use client'

import { useEffect, useState } from 'react'
import { getAllIngredients, createIngredient, updateIngredient, deleteIngredient } from '@/lib/actions/ingredients'
import type { Ingredient } from '@/lib/types/database'
import { DataTable } from '@/components/admin/data-table'
import { FormModal } from '@/components/admin/form-modal'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Toggle } from '@/components/ui/toggle'
import { PageSpinner } from '@/components/ui/spinner'
import { toast } from '@/components/ui/toast'
import { formatPrice } from '@/lib/utils/format'
import { Plus, Pencil, Trash2 } from 'lucide-react'

const INGREDIENT_TYPE_LABELS: Record<string, string> = {
  topping: 'Topping',
  sauce: 'Sauce',
  syrup: 'Sirup',
  fruit: 'Frucht',
  extra: 'Extra',
}

export default function AdminIngredientsPage() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Ingredient | null>(null)
  const [saving, setSaving] = useState(false)
  const [filterType, setFilterType] = useState('')

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [ingredientType, setIngredientType] = useState('topping')
  const [price, setPrice] = useState('')
  const [allergens, setAllergens] = useState('')
  const [isAvailable, setIsAvailable] = useState(true)
  const [sortOrder, setSortOrder] = useState('0')

  useEffect(() => { loadData() }, [])

  async function loadData() {
    const res = await getAllIngredients()
    if ('data' in res) setIngredients(res.data)
    setLoading(false)
  }

  function openCreate() {
    setEditing(null)
    setName(''); setDescription(''); setIngredientType('topping')
    setPrice(''); setAllergens(''); setIsAvailable(true); setSortOrder('0')
    setModalOpen(true)
  }

  function openEdit(ing: Ingredient) {
    setEditing(ing)
    setName(ing.name)
    setDescription(ing.description ?? '')
    setIngredientType(ing.ingredient_type)
    setPrice(String(ing.price))
    setAllergens((ing.allergens ?? []).join(', '))
    setIsAvailable(ing.is_available)
    setSortOrder(String(ing.sort_order))
    setModalOpen(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    const data = {
      name,
      description: description || null,
      ingredient_type: ingredientType as Ingredient['ingredient_type'],
      price: parseFloat(price) || 0,
      allergens: allergens ? allergens.split(',').map((a) => a.trim()).filter(Boolean) : [],
      is_available: isAvailable,
      sort_order: parseInt(sortOrder) || 0,
    }

    const result = editing
      ? await updateIngredient(editing.id, data)
      : await createIngredient(data as any)

    if ('error' in result) toast(result.error, 'error')
    else {
      toast(editing ? 'Zutat aktualisiert!' : 'Zutat erstellt!', 'success')
      setModalOpen(false)
      loadData()
    }
    setSaving(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Zutat wirklich löschen?')) return
    const result = await deleteIngredient(id)
    if ('error' in result) toast(result.error, 'error')
    else { toast('Zutat gelöscht.', 'success'); loadData() }
  }

  if (loading) return <PageSpinner />

  const filtered = filterType
    ? ingredients.filter((i) => i.ingredient_type === filterType)
    : ingredients

  const columns = [
    {
      key: 'name',
      label: 'Name',
      render: (i: Ingredient) => <span className="font-medium text-[var(--foreground)]">{i.name}</span>,
    },
    {
      key: 'ingredient_type',
      label: 'Typ',
      render: (i: Ingredient) => (
        <Badge variant="info">{INGREDIENT_TYPE_LABELS[i.ingredient_type] ?? i.ingredient_type}</Badge>
      ),
    },
    {
      key: 'price',
      label: 'Preis',
      render: (i: Ingredient) => <span className="font-semibold">{formatPrice(i.price)}</span>,
    },
    {
      key: 'allergens',
      label: 'Allergene',
      render: (i: Ingredient) => (
        <span className="text-xs text-[var(--muted-foreground)]">
          {(i.allergens ?? []).join(', ') || '-'}
        </span>
      ),
    },
    {
      key: 'is_available',
      label: 'Verfügbar',
      render: (i: Ingredient) => (
        <Toggle
          checked={i.is_available}
          onChange={async () => {
            await updateIngredient(i.id, { is_available: !i.is_available })
            loadData()
          }}
        />
      ),
    },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold font-[family-name:var(--font-fredoka)] text-[var(--foreground)]">
          Zutaten
        </h1>
        <Button variant="primary" onClick={openCreate}>
          <Plus size={18} className="mr-1" /> Neue Zutat
        </Button>
      </div>

      {/* Type Filter */}
      <div className="flex gap-2 mb-4 flex-wrap">
        <button
          onClick={() => setFilterType('')}
          className={`px-3 py-1.5 rounded-full text-sm font-medium transition cursor-pointer ${
            !filterType ? 'bg-[var(--primary)] text-white' : 'bg-[var(--muted)] text-[var(--muted-foreground)] hover:bg-[var(--border)]'
          }`}
        >
          Alle
        </button>
        {Object.entries(INGREDIENT_TYPE_LABELS).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setFilterType(key)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition cursor-pointer ${
              filterType === key ? 'bg-[var(--primary)] text-white' : 'bg-[var(--muted)] text-[var(--muted-foreground)] hover:bg-[var(--border)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        searchKey="name"
        searchPlaceholder="Zutat suchen..."
        actions={(ing) => (
          <>
            <button onClick={() => openEdit(ing)} className="p-2 text-[var(--info)] hover:bg-[var(--muted)] rounded-[var(--radius-sm)] transition cursor-pointer">
              <Pencil size={16} />
            </button>
            <button onClick={() => handleDelete(ing.id)} className="p-2 text-[var(--error)] hover:bg-[var(--muted)] rounded-[var(--radius-sm)] transition cursor-pointer">
              <Trash2 size={16} />
            </button>
          </>
        )}
      />

      <FormModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Zutat bearbeiten' : 'Neue Zutat'} onSubmit={handleSubmit} loading={saving}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} required className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Beschreibung</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Typ</label>
              <select value={ingredientType} onChange={(e) => setIngredientType(e.target.value)} className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm">
                {Object.entries(INGREDIENT_TYPE_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Preis (€)</label>
              <input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Allergene (kommagetrennt)</label>
            <input value={allergens} onChange={(e) => setAllergens(e.target.value)} placeholder="milk, gluten, eggs" className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Sortierung</label>
              <input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" />
            </div>
            <div className="flex items-end">
              <Toggle label="Verfügbar" checked={isAvailable} onChange={setIsAvailable} />
            </div>
          </div>
        </div>
      </FormModal>
    </div>
  )
}
