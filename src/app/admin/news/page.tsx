'use client'

import { useEffect, useState } from 'react'
import { getAllNews, createNews, updateNews, deleteNews } from '@/lib/actions/news'
import type { NewsItem } from '@/lib/types/database'
import { DataTable } from '@/components/admin/data-table'
import { FormModal } from '@/components/admin/form-modal'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Toggle } from '@/components/ui/toggle'
import { PageSpinner } from '@/components/ui/spinner'
import { toast } from '@/components/ui/toast'
import { formatDateTime } from '@/lib/utils/format'
import { Plus, Pencil, Trash2 } from 'lucide-react'

const CATEGORY_LABELS: Record<string, string> = { news: 'News', promotion: 'Aktion', event: 'Event' }

export default function AdminNewsPage() {
  const [news, setNews] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<NewsItem | null>(null)
  const [saving, setSaving] = useState(false)

  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [category, setCategory] = useState('news')
  const [isPublished, setIsPublished] = useState(false)
  const [membersOnly, setMembersOnly] = useState(false)

  useEffect(() => { loadData() }, [])

  async function loadData() {
    const res = await getAllNews()
    if ('data' in res) setNews(res.data)
    setLoading(false)
  }

  function openCreate() {
    setEditing(null); setTitle(''); setBody(''); setCategory('news')
    setIsPublished(false); setMembersOnly(false)
    setModalOpen(true)
  }

  function openEdit(n: NewsItem) {
    setEditing(n); setTitle(n.title); setBody(n.body); setCategory(n.category)
    setIsPublished(n.is_published); setMembersOnly(n.members_only)
    setModalOpen(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const data = {
      title, body, category: category as NewsItem['category'],
      is_published: isPublished, members_only: membersOnly,
    }
    const result = editing ? await updateNews(editing.id, data) : await createNews(data as any)
    if ('error' in result) toast(result.error, 'error')
    else { toast(editing ? 'News aktualisiert!' : 'News erstellt!', 'success'); setModalOpen(false); loadData() }
    setSaving(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('News wirklich löschen?')) return
    const result = await deleteNews(id)
    if ('error' in result) toast(result.error, 'error')
    else { toast('News gelöscht.', 'success'); loadData() }
  }

  if (loading) return <PageSpinner />

  const columns = [
    { key: 'title', label: 'Titel', render: (n: NewsItem) => <span className="font-medium">{n.title}</span> },
    { key: 'category', label: 'Kategorie', render: (n: NewsItem) => <Badge variant="info">{CATEGORY_LABELS[n.category]}</Badge> },
    { key: 'is_published', label: 'Veröffentlicht', render: (n: NewsItem) => <Toggle checked={n.is_published} onChange={async () => { await updateNews(n.id, { is_published: !n.is_published }); loadData() }} /> },
    { key: 'members_only', label: 'Nur Mitglieder', render: (n: NewsItem) => <span>{n.members_only ? 'Ja' : 'Nein'}</span> },
    { key: 'created_at', label: 'Erstellt', render: (n: NewsItem) => <span className="text-xs text-[var(--muted-foreground)]">{formatDateTime(n.created_at)}</span> },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold font-[family-name:var(--font-fredoka)] text-[var(--foreground)]">News</h1>
        <Button variant="primary" onClick={openCreate}><Plus size={18} className="mr-1" /> Neue News</Button>
      </div>
      <DataTable data={news} columns={columns} searchKey="title" actions={(n) => (
        <>
          <button onClick={() => openEdit(n)} className="p-2 text-[var(--info)] hover:bg-[var(--muted)] rounded-[var(--radius-sm)] transition cursor-pointer"><Pencil size={16} /></button>
          <button onClick={() => handleDelete(n.id)} className="p-2 text-[var(--error)] hover:bg-[var(--muted)] rounded-[var(--radius-sm)] transition cursor-pointer"><Trash2 size={16} /></button>
        </>
      )} />
      <FormModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'News bearbeiten' : 'Neue News'} onSubmit={handleSubmit} loading={saving}>
        <div className="space-y-4">
          <div><label className="block text-sm font-medium mb-1">Titel</label><input value={title} onChange={(e) => setTitle(e.target.value)} required className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" /></div>
          <div><label className="block text-sm font-medium mb-1">Inhalt</label><textarea value={body} onChange={(e) => setBody(e.target.value)} rows={4} required className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm resize-none" /></div>
          <div><label className="block text-sm font-medium mb-1">Kategorie</label><select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm">{Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
          <div className="flex gap-6">
            <Toggle label="Veröffentlichen" checked={isPublished} onChange={setIsPublished} />
            <Toggle label="Nur Mitglieder" checked={membersOnly} onChange={setMembersOnly} />
          </div>
        </div>
      </FormModal>
    </div>
  )
}
