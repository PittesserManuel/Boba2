'use client'

import { useEffect, useState } from 'react'
import { getAllUpsells, createUpsell, updateUpsell, deleteUpsell } from '@/lib/actions/upsells'
import { getAllCategories } from '@/lib/actions/categories'
import { getAllProducts } from '@/lib/actions/products'
import type { Upsell, Category, Product } from '@/lib/types/database'
import { DataTable } from '@/components/admin/data-table'
import { FormModal } from '@/components/admin/form-modal'
import { Button } from '@/components/ui/button'
import { Toggle } from '@/components/ui/toggle'
import { PageSpinner } from '@/components/ui/spinner'
import { toast } from '@/components/ui/toast'
import { Plus, Pencil, Trash2 } from 'lucide-react'

export default function AdminUpsellsPage() {
  const [upsells, setUpsells] = useState<Upsell[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Upsell | null>(null)
  const [saving, setSaving] = useState(false)

  const [triggerCategoryId, setTriggerCategoryId] = useState('')
  const [suggestedProductId, setSuggestedProductId] = useState('')
  const [label, setLabel] = useState('')
  const [isActive, setIsActive] = useState(true)
  const [sortOrder, setSortOrder] = useState('0')

  useEffect(() => { loadData() }, [])

  async function loadData() {
    const [u, c, p] = await Promise.all([getAllUpsells(), getAllCategories(), getAllProducts()])
    if ('data' in u) setUpsells(u.data)
    if ('data' in c) setCategories(c.data)
    if ('data' in p) setProducts(p.data)
    setLoading(false)
  }

  function openCreate() {
    setEditing(null); setTriggerCategoryId(''); setSuggestedProductId('')
    setLabel(''); setIsActive(true); setSortOrder('0')
    setModalOpen(true)
  }

  function openEdit(u: Upsell) {
    setEditing(u); setTriggerCategoryId(u.trigger_category_id)
    setSuggestedProductId(u.suggested_product_id); setLabel(u.label)
    setIsActive(u.is_active); setSortOrder(String(u.sort_order))
    setModalOpen(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const data = {
      trigger_category_id: triggerCategoryId, suggested_product_id: suggestedProductId,
      label, is_active: isActive, sort_order: parseInt(sortOrder) || 0,
    }
    const result = editing ? await updateUpsell(editing.id, data) : await createUpsell(data as any)
    if ('error' in result) toast(result.error, 'error')
    else { toast(editing ? 'Upsell aktualisiert!' : 'Upsell erstellt!', 'success'); setModalOpen(false); loadData() }
    setSaving(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Upsell wirklich löschen?')) return
    const result = await deleteUpsell(id)
    if ('error' in result) toast(result.error, 'error')
    else { toast('Upsell gelöscht.', 'success'); loadData() }
  }

  if (loading) return <PageSpinner />

  const columns = [
    { key: 'trigger', label: 'Auslöser-Kategorie', render: (u: Upsell) => <span>{categories.find((c) => c.id === u.trigger_category_id)?.name ?? '-'}</span> },
    { key: 'product', label: 'Vorgeschlagenes Produkt', render: (u: Upsell) => <span className="font-medium">{products.find((p) => p.id === u.suggested_product_id)?.name ?? '-'}</span> },
    { key: 'label', label: 'Label', render: (u: Upsell) => <span className="text-sm">{u.label}</span> },
    { key: 'is_active', label: 'Aktiv', render: (u: Upsell) => <Toggle checked={u.is_active} onChange={async () => { await updateUpsell(u.id, { is_active: !u.is_active }); loadData() }} /> },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold font-[family-name:var(--font-fredoka)] text-[var(--foreground)]">Upsells</h1>
        <Button variant="primary" onClick={openCreate}><Plus size={18} className="mr-1" /> Neuer Upsell</Button>
      </div>
      <DataTable data={upsells} columns={columns} actions={(u) => (
        <>
          <button onClick={() => openEdit(u)} className="p-2 text-[var(--info)] hover:bg-[var(--muted)] rounded-[var(--radius-sm)] transition cursor-pointer"><Pencil size={16} /></button>
          <button onClick={() => handleDelete(u.id)} className="p-2 text-[var(--error)] hover:bg-[var(--muted)] rounded-[var(--radius-sm)] transition cursor-pointer"><Trash2 size={16} /></button>
        </>
      )} />
      <FormModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Upsell bearbeiten' : 'Neuer Upsell'} onSubmit={handleSubmit} loading={saving}>
        <div className="space-y-4">
          <div><label className="block text-sm font-medium mb-1">Auslöser-Kategorie</label><select value={triggerCategoryId} onChange={(e) => setTriggerCategoryId(e.target.value)} required className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm"><option value="">Auswählen...</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          <div><label className="block text-sm font-medium mb-1">Vorgeschlagenes Produkt</label><select value={suggestedProductId} onChange={(e) => setSuggestedProductId(e.target.value)} required className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm"><option value="">Auswählen...</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
          <div><label className="block text-sm font-medium mb-1">Label</label><input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="z.B. Dazu eine Bubble Waffle?" required className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" /></div>
          <div className="flex gap-4">
            <Toggle label="Aktiv" checked={isActive} onChange={setIsActive} />
            <div><label className="block text-sm font-medium mb-1">Sortierung</label><input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="w-24 px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" /></div>
          </div>
        </div>
      </FormModal>
    </div>
  )
}
