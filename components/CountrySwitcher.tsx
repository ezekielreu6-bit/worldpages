'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import type { Country } from '@/lib/schema'

export function CountrySwitcher({ countries, currentCode }: { countries: Country[]; currentCode?: string }) {
  const router = useRouter()
  return (
    <label className="switcher-label">
      <span className="sr-only">Choose a country</span>
      <select
        aria-label="Choose a country"
        value={currentCode ?? ''}
        onChange={(event) => {
          const code = event.target.value
          if (!code) return
          document.cookie = `world-pages-country=${code}; Path=/; Max-Age=31536000; SameSite=Lax`
          router.push(`/${code}`)
        }}
      >
        <option value="" disabled>Explore a place</option>
        {countries.map((country) => <option key={country.code} value={country.code}>{country.flag} {country.name}</option>)}
      </select>
    </label>
  )
}

export function DetectedCountryBanner({ country }: { country?: Country }) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!country) return
    const dismissed = document.cookie.split('; ').some((item) => item === `world-pages-dismissed=${country.code}`)
    setVisible(!dismissed)
  }, [country])
  if (!country || !visible) return null
  return (
    <aside className="detected-banner" aria-label="Country suggestion">
      <span>{country.flag} Looks like you&apos;re visiting from <strong>{country.name}</strong>.</span>
      <Link href={`/${country.code}`} onClick={() => { document.cookie = `world-pages-country=${country.code}; Path=/; Max-Age=31536000; SameSite=Lax` }}>Explore {country.name} <span aria-hidden="true">→</span></Link>
      <button type="button" aria-label="Dismiss country suggestion" onClick={() => { document.cookie = `world-pages-dismissed=${country.code}; Path=/; Max-Age=2592000; SameSite=Lax`; setVisible(false) }}>×</button>
    </aside>
  )
}

export function LanguageToggle({ code, lang }: { code: string; lang: string }) {
  const next = lang === 'fr' ? 'en' : 'fr'
  const href = next === 'fr' ? `/${code}/fr` : `/${code}`
  return <Link className="language-toggle" href={href} aria-label={next === 'fr' ? 'Afficher en français' : 'View in English'}>{next === 'fr' ? 'FR' : 'EN'}</Link>
}
