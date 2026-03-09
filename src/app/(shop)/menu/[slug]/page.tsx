import { getCategoryBySlug } from '@/lib/actions/categories'
import { getProductsByCategory } from '@/lib/actions/products'
import { ProductCard } from '@/components/shop/product-card'
import { ProductCardSkeleton } from '@/components/ui/skeleton'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

interface Props {
  params: Promise<{ slug: string }>
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params

  const catResult = await getCategoryBySlug(slug)
  if ('error' in catResult) notFound()
  const category = catResult.data

  const prodResult = await getProductsByCategory(slug)
  const products = 'data' in prodResult ? prodResult.data : []

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Back Link */}
      <Link
        href="/menu"
        className="inline-flex items-center gap-2 text-sm text-[var(--muted-foreground)] hover:text-[var(--primary)] transition mb-6"
      >
        <ArrowLeft size={16} />
        Zurück zur Speisekarte
      </Link>

      {/* Category Header */}
      <div className="flex items-center gap-4 mb-8">
        {category.icon && (
          <span className="text-4xl">{category.icon}</span>
        )}
        <div>
          <h1 className="text-3xl font-bold font-[family-name:var(--font-fredoka)] text-[var(--foreground)]">
            {category.name}
          </h1>
          {category.description && (
            <p className="text-[var(--muted-foreground)] mt-1">
              {category.description}
            </p>
          )}
        </div>
      </div>

      {/* Products Grid */}
      {products.length === 0 ? (
        <div className="text-center py-16">
          <span className="text-5xl block mb-4">🧋</span>
          <p className="text-[var(--muted-foreground)]">
            Noch keine Produkte in dieser Kategorie.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      )}
    </div>
  )
}
