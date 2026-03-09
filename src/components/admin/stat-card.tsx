import { cn } from '@/lib/utils/cn'
import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: LucideIcon
  trend?: { value: number; label: string }
  color?: 'primary' | 'success' | 'warning' | 'info'
}

const colorMap = {
  primary: 'bg-[var(--primary)]/10 text-[var(--primary)]',
  success: 'bg-[var(--success)]/10 text-[var(--success)]',
  warning: 'bg-[var(--warning)]/10 text-[var(--warning)]',
  info: 'bg-[var(--info)]/10 text-[var(--info)]',
}

export function StatCard({ title, value, subtitle, icon: Icon, trend, color = 'primary' }: StatCardProps) {
  return (
    <div className="bg-white rounded-[var(--radius-lg)] border border-[var(--border)]/50 shadow-[var(--shadow-sm)] p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[var(--muted-foreground)] font-medium">{title}</p>
          <p className="text-3xl font-bold text-[var(--foreground)] font-[family-name:var(--font-fredoka)] mt-1">
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-[var(--muted-foreground)] mt-1">{subtitle}</p>
          )}
          {trend && (
            <p
              className={cn(
                'text-xs font-medium mt-1',
                trend.value >= 0 ? 'text-[var(--success)]' : 'text-[var(--error)]'
              )}
            >
              {trend.value >= 0 ? '↑' : '↓'} {Math.abs(trend.value)}% {trend.label}
            </p>
          )}
        </div>
        <div className={cn('w-11 h-11 rounded-[var(--radius-md)] flex items-center justify-center', colorMap[color])}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  )
}
