import { getAllergenIcon, getAllergenLabel } from '@/lib/utils/allergens'
import { cn } from '@/lib/utils/cn'

interface AllergenBadgesProps {
  allergens: string[]
  size?: 'sm' | 'md'
  className?: string
}

export function AllergenBadges({ allergens, size = 'sm', className }: AllergenBadgesProps) {
  if (!allergens.length) return null

  return (
    <div className={cn('flex flex-wrap gap-1', className)}>
      {allergens.map((allergen) => (
        <span
          key={allergen}
          title={getAllergenLabel(allergen)}
          className={cn(
            'inline-flex items-center gap-1 rounded-full bg-[var(--warning-light)] text-[var(--warning)]',
            size === 'sm' && 'px-1.5 py-0.5 text-xs',
            size === 'md' && 'px-2 py-1 text-sm'
          )}
        >
          <span>{getAllergenIcon(allergen)}</span>
          {size === 'md' && <span className="font-medium">{getAllergenLabel(allergen)}</span>}
        </span>
      ))}
    </div>
  )
}
