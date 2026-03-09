import { getProduct } from '@/lib/actions/products'
import { getIngredients } from '@/lib/actions/ingredients'
import { ProductConfigurator } from '@/components/shop/product-configurator'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

interface Props {
  params: Promise<{ id: string }>
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params

  const [productResult, ingredientsResult] = await Promise.all([
    getProduct(id),
    getIngredients(),
  ])

  if ('error' in productResult) notFound()
  const product = productResult.data
  const ingredients = 'data' in ingredientsResult ? ingredientsResult.data : []

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Link
        href={product.category ? `/menu/${product.category.slug}` : '/menu'}
        className="inline-flex items-center gap-2 text-sm text-[var(--muted-foreground)] hover:text-[var(--primary)] transition mb-6"
      >
        <ArrowLeft size={16} />
        Zurück
      </Link>

      <ProductConfigurator product={product} ingredients={ingredients} />
    </div>
  )
}
