import { getCategories } from '@/lib/actions/categories'
import { HeroBanner } from '@/components/shop/hero-banner'
import { CategoryCard } from '@/components/shop/category-card'
import { CategoryCardSkeleton } from '@/components/ui/skeleton'

export default async function MenuPage() {
  const result = await getCategories()
  const categories = 'data' in result ? result.data : []

  return (
    <div>
      <HeroBanner />

      <section id="categories" className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold font-[family-name:var(--font-fredoka)] text-[var(--foreground)] mb-2">
          Unsere Kategorien
        </h2>
        <p className="text-[var(--muted-foreground)] mb-8">
          Wähle eine Kategorie und entdecke unsere Getränke & Snacks
        </p>

        {categories.length === 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <CategoryCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.map((cat, i) => (
              <CategoryCard key={cat.id} category={cat} index={i} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
