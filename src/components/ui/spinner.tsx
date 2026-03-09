import { cn } from '@/lib/utils/cn'
import { Loader2 } from 'lucide-react'

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeMap = {
  sm: 16,
  md: 24,
  lg: 36,
}

export function Spinner({ size = 'md', className }: SpinnerProps) {
  return (
    <div className={cn('flex items-center justify-center', className)}>
      <Loader2
        size={sizeMap[size]}
        className="animate-spin text-[var(--primary)]"
      />
    </div>
  )
}

export function PageSpinner() {
  return (
    <div className="flex items-center justify-center min-h-[40vh]">
      <div className="flex flex-col items-center gap-3">
        <Loader2 size={36} className="animate-spin text-[var(--primary)]" />
        <p className="text-sm text-[var(--muted-foreground)]">Laden...</p>
      </div>
    </div>
  )
}
