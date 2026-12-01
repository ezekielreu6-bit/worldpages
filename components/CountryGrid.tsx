import Link from 'next/link'
import type { Country } from '@/lib/schema'

export function CountryGrid({ countries, counts }: { countries: Country[]; counts: Record<string, number> }) {
  return (
    <div className="country-grid">
      {countries.map((country, index) => (
        <Link className="country-card" href={`/${country.code}`} key={country.code} style={{ '--card-accent': country.theme.primary, '--card-tint': country.theme.secondary } as React.CSSProperties}>
          <div className="country-card-top"><span className="country-number">0{index + 1}</span><span className="country-flag" aria-hidden="true">{country.code.toUpperCase()}</span></div>
          <div className="country-card-bottom"><div><h2>{country.name}</h2><p>{country.languages.slice(0, 2).join(' / ')}</p></div><span className="builder-count">{counts[country.code] ?? 0} <span>builders</span></span></div>
          <span className="country-card-arrow" aria-hidden="true">↗</span>
        </Link>
      ))}
    </div>
  )
}
