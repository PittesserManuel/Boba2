'use client'

import { useEffect, useState } from 'react'
import { getAllCategories, createCategory, updateCategory, deleteCategory } from '@/lib/actions/categories'
import type { Category } from '@/lib/types/database'
import { DataTable } from '@/components/admin/data-table'
import { FormModal } from '@/components/admin/form-modal'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Toggle } from '@/components/ui/toggle'
import { PageSpinner } from '@/components/ui/spinner'
import { toast } from '@/components/ui/toast'
import { STATION_LABELS } from '@/lib/utils/constants'
import { Plus, Pencil, Trash2 } from 'lucide-react'

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [saving, setSaving] = useState(false)

  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [icon, setIcon] = useState('')
  const [station, setStation] = useState('tea-bar')
  const [isVisible, setIsVisible] = useState(true)
  const [sortOrder, setSortOrder] = useState('0')

  useEffect(() => { loadData() }, [])

  async function loadData() {
    const res = await getAllCategories()
    if ('data' in res) setCategories(res.data)
    setLoading(false)
  }

  function openCreate() {
    setEditing(null)
    setName(''); setSlug(''); setDescription(''); setIcon('')
    setStation('tea-bar'); setIsVisible(true); setSortOrder('0')
    setModalOpen(true)
  }

  function openEdit(cat: Category) {
    setEditing(cat)
    setName(cat.name)
    setSlug(cat.slug)
    setDescription(cat.description ?? '')
    setIcon(cat.icon ?? '')
    setStation(cat.station)
    setIsVisible(cat.is_visible)
    setSortOrder(String(cat.sort_order))
    setModalOpen(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    const data = {
      name,
      slug: slug || name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
      description: description || null,
      icon: icon || null,
      station: station as Category['station'],
      is_visible: isVisible,
      sort_order: parseInt(sortOrder) || 0,
    }

    const result = editing
      ? await updateCategory(editing.id, data)
      : await createCategory(data as any)

    if ('error' in result) toast(result.error, 'error')
    else {
      toast(editing ? 'Kategorie aktualisiert!' : 'Kategorie erstellt!', 'success')
      setModalOpen(false)
      loadData()
    }
    setSaving(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Kategorie wirklich löschen? Alle zugehörigen Produkte werden ebenfalls gelöscht.')) return
    const result = await deleteCategory(id)
    if ('error' in result) toast(result.error, 'error')
    else { toast('Kategorie gelöscht.', 'success'); loadData() }
  }

  if (loading) return <PageSpinner />

  const columns = [
    {
      key: 'icon',
      label: '',
      className: 'w-10',
      render: (c: Category) => <span className="text-xl">{c.icon || '📁'}</span>,
    },
    {
      key: 'name',
      label: 'Name',
      render: (c: Category) => <span className="font-medium text-[var(--foreground)]">{c.name}</span>,
    },
    {
      key: 'station',
      label: 'Station',
      render: (c: Category) => (
        <Badge variant="info">{STATION_LABELS[c.station] ?? c.station}</Badge>
      ),
    },
    {
      key: 'sort_order',
      label: 'Sortierung',
      render: (c: Category) => <span className="text-[var(--muted-foreground)]">{c.sort_order}</span>,
    },
    {
      key: 'is_visible',
      label: 'Sichtbar',
      render: (c: Category) => (
        <Toggle
          checked={c.is_visible}
          onChange={async () => {
            await updateCategory(c.id, { is_visible: !c.is_visible })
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
          Kategorien
        </h1>
        <Button variant="primary" onClick={openCreate}>
          <Plus size={18} className="mr-1" /> Neue Kategorie
        </Button>
      </div>

      <DataTable
        data={categories}
        columns={columns}
        searchKey="name"
        searchPlaceholder="Kategorie suchen..."
        actions={(cat) => (
          <>
            <button onClick={() => openEdit(cat)} className="p-2 text-[var(--info)] hover:bg-[var(--muted)] rounded-[var(--radius-sm)] transition cursor-pointer">
              <Pencil size={16} />
            </button>
            <button onClick={() => handleDelete(cat.id)} className="p-2 text-[var(--error)] hover:bg-[var(--muted)] rounded-[var(--radius-sm)] transition cursor-pointer">
              <Trash2 size={16} />
            </button>
          </>
        )}
      />

      <FormModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Kategorie bearbeiten' : 'Neue Kategorie'} onSubmit={handleSubmit} loading={saving}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Slug</label>
              <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="auto-generiert" className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Beschreibung</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm resize-none" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Icon (Emoji)</label>
              <input value={icon} onChange={(e) => setIcon(e.target.value)} placeholder="🧋" className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Station</label>
              <select value={station} onChange={(e) => setStation(e.target.value)} className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm">
                {Object.entries(STATION_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Sortierung</label>
              <input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" />
            </div>
          </div>
          <Toggle label="Sichtbar" checked={isVisible} onChange={setIsVisible} />
        </div>
      </FormModal>
    </div>
  )
}
