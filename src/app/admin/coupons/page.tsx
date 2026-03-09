'use client'

import { useEffect, useState } from 'react'
import { getAllCoupons, createCoupon, updateCoupon, deleteCoupon } from '@/lib/actions/coupons'
import type { Coupon } from '@/lib/types/database'
import { DataTable } from '@/components/admin/data-table'
import { FormModal } from '@/components/admin/form-modal'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Toggle } from '@/components/ui/toggle'
import { PageSpinner } from '@/components/ui/spinner'
import { toast } from '@/components/ui/toast'
import { formatPrice, formatDateTime } from '@/lib/utils/format'
import { Plus, Pencil, Trash2 } from 'lucide-react'

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Coupon | null>(null)
  const [saving, setSaving] = useState(false)

  const [code, setCode] = useState('')
  const [description, setDescription] = useState('')
  const [discountType, setDiscountType] = useState('percent')
  const [discountValue, setDiscountValue] = useState('')
  const [minOrderValue, setMinOrderValue] = useState('')
  const [maxUses, setMaxUses] = useState('')
  const [isActive, setIsActive] = useState(true)

  useEffect(() => { loadData() }, [])

  async function loadData() {
    const res = await getAllCoupons()
    if ('data' in res) setCoupons(res.data)
    setLoading(false)
  }

  function openCreate() {
    setEditing(null); setCode(''); setDescription(''); setDiscountType('percent')
    setDiscountValue(''); setMinOrderValue(''); setMaxUses(''); setIsActive(true)
    setModalOpen(true)
  }

  function openEdit(c: Coupon) {
    setEditing(c); setCode(c.code); setDescription(c.description ?? '')
    setDiscountType(c.discount_type); setDiscountValue(String(c.discount_value))
    setMinOrderValue(c.min_order_value ? String(c.min_order_value) : '')
    setMaxUses(String(c.max_uses)); setIsActive(c.is_active)
    setModalOpen(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const data = {
      code, description: description || null, discount_type: discountType as 'percent' | 'fixed',
      discount_value: parseFloat(discountValue) || 0,
      min_order_value: minOrderValue ? parseFloat(minOrderValue) : null,
      max_uses: parseInt(maxUses) || 0, is_active: isActive,
    }
    const result = editing ? await updateCoupon(editing.id, data) : await createCoupon(data as any)
    if ('error' in result) toast(result.error, 'error')
    else { toast(editing ? 'Gutschein aktualisiert!' : 'Gutschein erstellt!', 'success'); setModalOpen(false); loadData() }
    setSaving(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Gutschein wirklich löschen?')) return
    const result = await deleteCoupon(id)
    if ('error' in result) toast(result.error, 'error')
    else { toast('Gutschein gelöscht.', 'success'); loadData() }
  }

  if (loading) return <PageSpinner />

  const columns = [
    { key: 'code', label: 'Code', render: (c: Coupon) => <code className="font-mono font-bold text-[var(--primary)] bg-[var(--muted)] px-2 py-0.5 rounded">{c.code}</code> },
    { key: 'description', label: 'Beschreibung', render: (c: Coupon) => <span className="text-sm">{c.description ?? '-'}</span> },
    { key: 'discount', label: 'Rabatt', render: (c: Coupon) => <span className="font-semibold">{c.discount_type === 'percent' ? `${c.discount_value}%` : formatPrice(c.discount_value)}</span> },
    { key: 'usage', label: 'Nutzung', render: (c: Coupon) => <span>{c.current_uses}/{c.max_uses || '∞'}</span> },
    { key: 'is_active', label: 'Aktiv', render: (c: Coupon) => <Toggle checked={c.is_active} onChange={async () => { await updateCoupon(c.id, { is_active: !c.is_active }); loadData() }} /> },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold font-[family-name:var(--font-fredoka)] text-[var(--foreground)]">Gutscheine</h1>
        <Button variant="primary" onClick={openCreate}><Plus size={18} className="mr-1" /> Neuer Gutschein</Button>
      </div>
      <DataTable data={coupons} columns={columns} searchKey="code" searchPlaceholder="Code suchen..." actions={(c) => (
        <>
          <button onClick={() => openEdit(c)} className="p-2 text-[var(--info)] hover:bg-[var(--muted)] rounded-[var(--radius-sm)] transition cursor-pointer"><Pencil size={16} /></button>
          <button onClick={() => handleDelete(c.id)} className="p-2 text-[var(--error)] hover:bg-[var(--muted)] rounded-[var(--radius-sm)] transition cursor-pointer"><Trash2 size={16} /></button>
        </>
      )} />
      <FormModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Gutschein bearbeiten' : 'Neuer Gutschein'} onSubmit={handleSubmit} loading={saving}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium mb-1">Code</label><input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} required className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm font-mono" /></div>
            <div><label className="block text-sm font-medium mb-1">Rabatt-Typ</label><select value={discountType} onChange={(e) => setDiscountType(e.target.value)} className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm"><option value="percent">Prozent (%)</option><option value="fixed">Fest (€)</option></select></div>
          </div>
          <div><label className="block text-sm font-medium mb-1">Beschreibung</label><input value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" /></div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="block text-sm font-medium mb-1">Wert</label><input type="number" step="0.01" value={discountValue} onChange={(e) => setDiscountValue(e.target.value)} required className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" /></div>
            <div><label className="block text-sm font-medium mb-1">Mindestbestellwert</label><input type="number" step="0.01" value={minOrderValue} onChange={(e) => setMinOrderValue(e.target.value)} placeholder="Optional" className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" /></div>
            <div><label className="block text-sm font-medium mb-1">Max. Nutzungen</label><input type="number" value={maxUses} onChange={(e) => setMaxUses(e.target.value)} placeholder="0 = unbegrenzt" className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" /></div>
          </div>
          <Toggle label="Aktiv" checked={isActive} onChange={setIsActive} />
        </div>
      </FormModal>
    </div>
  )
}
