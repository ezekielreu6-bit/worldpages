import type { CatalogProduct } from '@/lib/schema'
import { LogoImage } from './LogoImage'

export function BuilderCard({ product, countryCode }: { product: CatalogProduct; countryCode: string }) {
  const content = <>
    <div className="builder-card-top">
      <div className="builder-logo">
        <LogoImage src={`/logos/${countryCode}/${product.slug}.png`} alt="" />
        <span aria-hidden="true">{product.name.slice(0, 1).toUpperCase()}</span>
      </div>
      {product.url !== 'TODO' && <span className="card-arrow" aria-hidden="true">↗</span>}
    </div>
    <p className="category-label">{product.category}</p>
    <h3>{product.name}</h3>
    <p className="builder-tagline">{product.tagline}</p>
    <span className="builder-handle">{product.builderHandle}</span>
  </>
  if (product.url === 'TODO') return <article className="builder-card">{content}</article>
  return <a className="builder-card" href={product.url} target="_blank" rel="noreferrer" aria-label={`${product.name}: ${product.tagline} (opens in a new tab)`}>{content}</a>
}
