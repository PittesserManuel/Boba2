'use client'

import { useEffect, useState } from 'react'
import { getAllMembers, searchMembers, updateMember } from '@/lib/actions/members'
import type { Member } from '@/lib/types/database'
import { DataTable } from '@/components/admin/data-table'
import { MemberDetail } from '@/components/admin/member-detail'
import { Badge } from '@/components/ui/badge'
import { Toggle } from '@/components/ui/toggle'
import { PageSpinner } from '@/components/ui/spinner'
import { toast } from '@/components/ui/toast'
import { TIER_LABELS } from '@/lib/utils/constants'
import { Eye } from 'lucide-react'

export default function AdminMembersPage() {
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedMember, setSelectedMember] = useState<Member | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  useEffect(() => { loadData() }, [])

  async function loadData() {
    const res = await getAllMembers()
    if ('data' in res) setMembers(res.data)
    setLoading(false)
  }

  function openDetail(member: Member) {
    setSelectedMember(member)
    setDetailOpen(true)
  }

  async function handleToggleActive(member: Member) {
    const result = await updateMember(member.id, { is_active: !member.is_active })
    if ('error' in result) toast(result.error, 'error')
    else loadData()
  }

  if (loading) return <PageSpinner />

  const columns = [
    {
      key: 'display_name',
      label: 'Name',
      render: (m: Member) => (
        <div>
          <span className="font-medium text-[var(--foreground)]">{m.display_name}</span>
          <p className="text-xs text-[var(--muted-foreground)]">@{m.username}</p>
        </div>
      ),
    },
    {
      key: 'current_points',
      label: 'Punkte',
      render: (m: Member) => <span className="font-bold text-[var(--primary)]">{m.current_points}</span>,
    },
    {
      key: 'tier',
      label: 'Tier',
      render: (m: Member) => {
        const tierInfo = TIER_LABELS[m.tier] || TIER_LABELS.bronze
        return (
          <Badge style={{ backgroundColor: tierInfo.color + '20', color: tierInfo.color }}>
            {tierInfo.label}
          </Badge>
        )
      },
    },
    {
      key: 'streak_days',
      label: 'Streak',
      render: (m: Member) => <span>{m.streak_days} 🔥</span>,
    },
    {
      key: 'is_active',
      label: 'Aktiv',
      render: (m: Member) => (
        <Toggle checked={m.is_active} onChange={() => handleToggleActive(m)} />
      ),
    },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold font-[family-name:var(--font-fredoka)] text-[var(--foreground)] mb-6">
        Mitglieder
      </h1>

      <DataTable
        data={members}
        columns={columns}
        searchKey="display_name"
        searchPlaceholder="Mitglied suchen..."
        actions={(member) => (
          <button
            onClick={() => openDetail(member)}
            className="p-2 text-[var(--info)] hover:bg-[var(--muted)] rounded-[var(--radius-sm)] transition cursor-pointer"
          >
            <Eye size={16} />
          </button>
        )}
      />

      <MemberDetail
        member={selectedMember}
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        onUpdate={loadData}
      />
    </div>
  )
}
