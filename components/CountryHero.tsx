import type { CSSProperties } from 'react'
import type { Country } from '@/lib/schema'

export function CountryHero({ country, headline, subline, locale }: { country: Country; headline: string; subline: string; locale: 'en' | 'fr' }) {
  return (
    <section className="country-hero" style={{ '--country-primary': country.theme.primary, '--country-secondary': country.theme.secondary, '--country-accent': country.theme.accent } as CSSProperties}>
      <div className="hero-copy">
        <p className="eyebrow"><span>{country.code.toUpperCase()}</span> / {locale === 'fr' ? 'UN MONDE DE CRÉATEURS' : 'A WORLD OF MAKERS'}</p>
        <h1>{headline}</h1>
        <p className="hero-subline">{subline}</p>
        <div className="hero-meta"><span>{country.languages.join(' · ')}</span><span>{country.currency}</span></div>
      </div>
      <div className="hero-stamp" role="img" aria-label={`${country.name} country identifier`}><span aria-hidden="true">{country.code.toUpperCase()}</span><small>{country.name}</small></div>
      <div className="hero-index" aria-hidden="true">WORLD PAGES<br />No. {country.code.toUpperCase()}</div>
    </section>
  )
}
