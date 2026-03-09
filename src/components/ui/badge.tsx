import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils/cn'

const badgeVariants = cva(
  'inline-flex items-center gap-1 font-medium rounded-[var(--radius-xl)] whitespace-nowrap',
  {
    variants: {
      variant: {
        default: 'bg-[var(--muted)] text-[var(--foreground)]',
        primary: 'bg-[var(--primary)]/10 text-[var(--primary)]',
        success: 'bg-[var(--success-light)] text-[var(--success)]',
        warning: 'bg-[var(--warning-light)] text-[var(--warning)]',
        error: 'bg-[var(--error-light)] text-[var(--error)]',
        info: 'bg-[var(--info-light)] text-[var(--info)]',
        accent: 'bg-[var(--accent)]/30 text-[var(--accent-dark)]',
      },
      size: {
        sm: 'text-xs px-2 py-0.5',
        md: 'text-xs px-2.5 py-1',
        lg: 'text-sm px-3 py-1',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
)

interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, size, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, size, className }))} {...props} />
  )
}
