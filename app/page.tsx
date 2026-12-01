import Link from 'next/link'
import { headers } from 'next/headers'
import { CountryGrid } from '@/components/CountryGrid'
import { DetectedCountryBanner } from '@/components/CountrySwitcher'
import { SiteHeader } from '@/components/SiteHeader'
import { getBuilderCounts, getCountries, getCountry } from '@/lib/data'

export const metadata = { title: 'World Pages — Independent builders, everywhere', description: 'Discover independent products and the people building them around the world.' }

export default async function Home({ searchParams }: { searchParams: Promise<{ country?: string }> }) {
  const [query, requestHeaders] = await Promise.all([searchParams, headers()])
  const countries = getCountries()
  const counts = getBuilderCounts()
  const hasChosenCountry = requestHeaders.get('cookie')?.split('; ').some((cookie) => cookie.startsWith('world-pages-country='))
  const detected = query.country ? getCountry(query.country) : hasChosenCountry ? undefined : getCountry(requestHeaders.get('x-detected-country') ?? '')
  return (
    <main className="directory-page">
      <SiteHeader countries={countries} />
      <DetectedCountryBanner country={detected} />
      <section className="directory-intro">
        <p className="eyebrow"><span>INDEPENDENT BY NATURE</span> / OPEN DIRECTORY</p>
        <h1>The world is<br /><em>making things.</em></h1>
        <div className="intro-lower"><p>A field guide to independent makers, useful tools, and the ideas taking shape in every corner of the map.</p><span className="intro-note">{countries.length.toString().padStart(2, '0')} COUNTRIES<br />AND COUNTING</span></div>
      </section>
      <section className="places-section" aria-labelledby="places-title">
        <div className="section-heading"><div><p className="eyebrow">01 / THE DIRECTORY</p><h2 id="places-title">Choose a place</h2></div><span className="section-count">{countries.length.toString().padStart(2, '0')} COUNTRIES</span></div>
        <CountryGrid countries={countries} counts={counts} />
      </section>
      <section className="manifesto"><span className="manifesto-mark" aria-hidden="true">✳</span><div><p className="eyebrow">BUILT IN THE OPEN</p><h2>Good work knows<br />no borders.</h2></div><p>World Pages is an open-source directory. Add your country, add your tool, and help the map grow.</p><Link href="https://github.com/ezekielreu6-bit/worldpages/blob/main/CONTRIBUTING.md" target="_blank" rel="noreferrer">How to contribute <span aria-hidden="true">↗</span></Link></section>
      <footer className="site-footer"><Link href="/">WORLD PAGES</Link><span>INDEPENDENT TOOLS, EVERYWHERE.</span><span>OPEN SOURCE · MIT</span></footer>
    </main>
  )
}
