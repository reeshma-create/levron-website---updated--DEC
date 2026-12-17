import { products } from '@/content/products'
import { scrollToSection } from '@/navigation/navigate'

export type ProductsChapterMeta = {
  index: string
  label: string
}

/** Marks a section as a chapter of LEVRON Products and links back to the product list. */
export function ProductsChapterKicker({ label }: ProductsChapterMeta) {
  return (
    <p className="products-subchapter__kicker">
      <span className="products-subchapter__relation">Part of</span>
      <button
        type="button"
        className="products-subchapter__parent"
        onClick={() => scrollToSection(products.id)}
      >
        {products.title}
      </button>
      <span className="products-subchapter__sep" aria-hidden>
        ·
      </span>
      <span className="products-subchapter__index">Supporting chapter</span>
      <span className="products-subchapter__name">{label}</span>
    </p>
  )
}
