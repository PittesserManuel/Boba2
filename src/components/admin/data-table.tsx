'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Search } from 'lucide-react'

interface Column<T> {
  key: string
  label: string
  render?: (item: T) => React.ReactNode
  className?: string
}

interface DataTableProps<T> {
  data: T[]
  columns: Column<T>[]
  searchKey?: keyof T
  searchPlaceholder?: string
  actions?: (item: T) => React.ReactNode
  emptyMessage?: string
}

export function DataTable<T extends { id: string }>({
  data,
  columns,
  searchKey,
  searchPlaceholder = 'Suchen...',
  actions,
  emptyMessage = 'Keine Einträge gefunden.',
}: DataTableProps<T>) {
  const [search, setSearch] = useState('')

  const filtered = searchKey
    ? data.filter((item) => {
        const value = String(item[searchKey] ?? '').toLowerCase()
        return value.includes(search.toLowerCase())
      })
    : data

  return (
    <div>
      {searchKey && (
        <div className="relative mb-4">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 rounded-[var(--radius-md)] border border-[var(--border)] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition"
          />
        </div>
      )}

      <div className="bg-white rounded-[var(--radius-lg)] border border-[var(--border)]/50 shadow-[var(--shadow-sm)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[var(--border)]/50">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`text-left text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider px-4 py-3 ${col.className ?? ''}`}
                  >
                    {col.label}
                  </th>
                ))}
                {actions && <th className="text-right px-4 py-3 text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider">Aktionen</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/30">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + (actions ? 1 : 0)}
                    className="text-center py-8 text-sm text-[var(--muted-foreground)]"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[var(--muted)]/50 transition">
                    {columns.map((col) => (
                      <td key={col.key} className={`px-4 py-3 text-sm ${col.className ?? ''}`}>
                        {col.render
                          ? col.render(item)
                          : String((item as Record<string, unknown>)[col.key] ?? '')}
                      </td>
                    ))}
                    {actions && (
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {actions(item)}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
