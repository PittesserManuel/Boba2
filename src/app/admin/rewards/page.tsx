'use client'

import { useEffect, useState } from 'react'
import { getAllRewards, createReward, updateReward, deleteReward } from '@/lib/actions/rewards'
import type { Reward } from '@/lib/types/database'
import { DataTable } from '@/components/admin/data-table'
import { FormModal } from '@/components/admin/form-modal'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Toggle } from '@/components/ui/toggle'
import { PageSpinner } from '@/components/ui/spinner'
import { toast } from '@/components/ui/toast'
import { formatPrice } from '@/lib/utils/format'
import { Plus, Pencil, Trash2 } from 'lucide-react'

const REWARD_TYPE_LABELS: Record<string, string> = {
  free_product: 'Gratis Produkt',
  discount_percent: 'Rabatt %',
  discount_fixed: 'Rabatt €',
}

export default function AdminRewardsPage() {
  const [rewards, setRewards] = useState<Reward[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Reward | null>(null)
  const [saving, setSaving] = useState(false)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [pointsCost, setPointsCost] = useState('')
  const [rewardType, setRewardType] = useState('discount_fixed')
  const [rewardValue, setRewardValue] = useState('')
  const [isActive, setIsActive] = useState(true)
  const [sortOrder, setSortOrder] = useState('0')

  useEffect(() => { loadData() }, [])

  async function loadData() {
    const res = await getAllRewards()
    if ('data' in res) setRewards(res.data)
    setLoading(false)
  }

  function openCreate() {
    setEditing(null)
    setName(''); setDescription(''); setPointsCost(''); setRewardType('discount_fixed')
    setRewardValue(''); setIsActive(true); setSortOrder('0')
    setModalOpen(true)
  }

  function openEdit(r: Reward) {
    setEditing(r)
    setName(r.name); setDescription(r.description ?? ''); setPointsCost(String(r.points_cost))
    setRewardType(r.reward_type); setRewardValue(String(r.reward_value))
    setIsActive(r.is_active); setSortOrder(String(r.sort_order))
    setModalOpen(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const data = {
      name, description: description || null,
      points_cost: parseInt(pointsCost) || 0,
      reward_type: rewardType as Reward['reward_type'],
      reward_value: parseFloat(rewardValue) || 0,
      is_active: isActive, sort_order: parseInt(sortOrder) || 0,
    }
    const result = editing ? await updateReward(editing.id, data) : await createReward(data as any)
    if ('error' in result) toast(result.error, 'error')
    else { toast(editing ? 'Prämie aktualisiert!' : 'Prämie erstellt!', 'success'); setModalOpen(false); loadData() }
    setSaving(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Prämie wirklich löschen?')) return
    const result = await deleteReward(id)
    if ('error' in result) toast(result.error, 'error')
    else { toast('Prämie gelöscht.', 'success'); loadData() }
  }

  if (loading) return <PageSpinner />

  const columns = [
    { key: 'name', label: 'Name', render: (r: Reward) => <span className="font-medium">{r.name}</span> },
    { key: 'points_cost', label: 'Kosten', render: (r: Reward) => <span className="font-bold text-[var(--primary)]">{r.points_cost} Pkt</span> },
    { key: 'reward_type', label: 'Typ', render: (r: Reward) => <Badge variant="info">{REWARD_TYPE_LABELS[r.reward_type]}</Badge> },
    { key: 'reward_value', label: 'Wert', render: (r: Reward) => <span>{r.reward_type === 'discount_percent' ? `${r.reward_value}%` : formatPrice(r.reward_value)}</span> },
    { key: 'is_active', label: 'Aktiv', render: (r: Reward) => <Toggle checked={r.is_active} onChange={async () => { await updateReward(r.id, { is_active: !r.is_active }); loadData() }} /> },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold font-[family-name:var(--font-fredoka)] text-[var(--foreground)]">Prämien</h1>
        <Button variant="primary" onClick={openCreate}><Plus size={18} className="mr-1" /> Neue Prämie</Button>
      </div>
      <DataTable data={rewards} columns={columns} searchKey="name" actions={(r) => (
        <>
          <button onClick={() => openEdit(r)} className="p-2 text-[var(--info)] hover:bg-[var(--muted)] rounded-[var(--radius-sm)] transition cursor-pointer"><Pencil size={16} /></button>
          <button onClick={() => handleDelete(r.id)} className="p-2 text-[var(--error)] hover:bg-[var(--muted)] rounded-[var(--radius-sm)] transition cursor-pointer"><Trash2 size={16} /></button>
        </>
      )} />
      <FormModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Prämie bearbeiten' : 'Neue Prämie'} onSubmit={handleSubmit} loading={saving}>
        <div className="space-y-4">
          <div><label className="block text-sm font-medium mb-1">Name</label><input value={name} onChange={(e) => setName(e.target.value)} required className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" /></div>
          <div><label className="block text-sm font-medium mb-1">Beschreibung</label><textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm resize-none" /></div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="block text-sm font-medium mb-1">Punkte-Kosten</label><input type="number" value={pointsCost} onChange={(e) => setPointsCost(e.target.value)} required className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" /></div>
            <div><label className="block text-sm font-medium mb-1">Typ</label><select value={rewardType} onChange={(e) => setRewardType(e.target.value)} className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm">{Object.entries(REWARD_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
            <div><label className="block text-sm font-medium mb-1">Wert</label><input type="number" step="0.01" value={rewardValue} onChange={(e) => setRewardValue(e.target.value)} required className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" /></div>
          </div>
          <div className="flex gap-4">
            <Toggle label="Aktiv" checked={isActive} onChange={setIsActive} />
            <div><label className="block text-sm font-medium mb-1">Sortierung</label><input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="w-24 px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" /></div>
          </div>
        </div>
      </FormModal>
    </div>
  )
}
