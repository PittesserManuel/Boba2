'use client'

import { forwardRef } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils/cn'
import { Loader2 } from 'lucide-react'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 cursor-pointer',
  {
    variants: {
      variant: {
        primary:
          'bg-gradient-to-r from-[var(--primary)] to-[var(--primary-light)] text-white hover:shadow-[var(--shadow-primary)] rounded-[var(--radius-md)]',
        secondary:
          'bg-[var(--secondary)] text-[var(--foreground)] hover:bg-[var(--secondary-dark)] rounded-[var(--radius-md)]',
        outline:
          'border-2 border-[var(--border)] text-[var(--foreground)] hover:border-[var(--primary)] hover:text-[var(--primary)] bg-transparent rounded-[var(--radius-md)]',
        ghost:
          'text-[var(--foreground)] hover:bg-[var(--muted)] bg-transparent rounded-[var(--radius-md)]',
        danger:
          'bg-[var(--error)] text-white hover:bg-[var(--error)]/90 rounded-[var(--radius-md)]',
        success:
          'bg-[var(--success)] text-white hover:bg-[var(--success)]/90 rounded-[var(--radius-md)]',
        link: 'text-[var(--primary)] hover:underline bg-transparent p-0',
      },
      size: {
        sm: 'text-sm px-3 py-1.5',
        md: 'text-sm px-4 py-2.5',
        lg: 'text-base px-6 py-3',
        xl: 'text-lg px-8 py-3.5',
        icon: 'p-2',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading, children, disabled, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {loading && <Loader2 size={16} className="animate-spin" />}
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'

export { Button, buttonVariants }
