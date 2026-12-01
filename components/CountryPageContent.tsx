import type { CSSProperties } from 'react'
import type { Country } from '@/lib/schema'
import { BuilderCard } from '@/components/BuilderCard'
import { CountryHero } from '@/components/CountryHero'
import { LanguageToggle } from '@/components/CountrySwitcher'
import { SiteHeader } from '@/components/SiteHeader'
import { getCountries, getProducts } from '@/lib/data'

const sectionIds = ['about', 'culture', 'funFacts', 'localFlavor'] as const
const englishSectionTitles = { about: 'A place to begin', culture: 'Made of many voices', funFacts: 'A few things to know', localFlavor: 'The local feeling' }

type Locale = string

export function CountryPageContent({ country, locale = 'en' }: { country: Country; locale?: Locale }) {
  const products = getProducts(country.code)
  const countries = getCountries()
  const translations = country.translations ?? {}
  const translation = locale === 'en' ? undefined : translations[locale]
  const textDirection = locale.toLowerCase().startsWith('ar') ? 'rtl' : 'ltr'
  const headline = translation?.headline ?? country.hero.headline
  const subline = translation?.subline ?? country.hero.subline
  const copy = translation ?? country.sections
  const sectionTitles = translation?.sectionTitles ?? englishSectionTitles

  return (
    <main className="country-page" lang={locale} dir={textDirection} style={{ '--country-primary': country.theme.primary, '--country-secondary': country.theme.secondary, '--country-accent': country.theme.accent, '--country-font': country.theme.font } as CSSProperties}>
      <SiteHeader countries={countries} currentCode={country.code} />
      <article>
        <div className="country-toolbar"><p className="eyebrow">{locale === 'fr' ? 'UN GUIDE POUR DÉCOUVRIR' : 'A FIELD GUIDE TO SOMEWHERE NEW'}</p>{(country.languages.length > 1 || Object.keys(translations).length > 0) && <LanguageToggle code={country.code} lang={locale} languages={country.languages} translations={Object.keys(translations)} />}</div>
        <CountryHero country={country} headline={headline} subline={subline} locale={locale} />
        <div className="country-facts"><span>{country.code.toUpperCase()} — {country.name}</span><span>{country.languages.join(' · ')}</span><span>{locale === 'fr' ? 'Monnaie' : 'Currency'} / {country.currency}</span></div>
        <div className="story-sections">
          {sectionIds.map((id, index) => <section className={`story-section story-${id}`} key={id}><div className="story-label"><span>0{index + 1}</span><p className="eyebrow">{sectionTitles[id]}</p></div><div className="story-copy">{copy[id].map((paragraph, itemIndex) => <p key={itemIndex}>{paragraph}</p>)}</div></section>)}
        </div>
        <section className="builders-section" id="builders" aria-labelledby="builders-title">
          <div className="builders-heading"><div><p className="eyebrow">{locale === 'fr' ? 'CRÉÉ ICI / PARTAGÉ PARTOUT' : 'MADE HERE / SHARED EVERYWHERE'}</p><h2 id="builders-title">{translation?.buildersTitle ?? `See what people are building from ${country.name}`}</h2></div><span className="builders-total">{products.length.toString().padStart(2, '0')} {locale === 'fr' ? 'RÉPERTORIÉS' : 'LISTED'}</span></div>
          {products.length ? <div className="builders-grid">{products.map((product) => <BuilderCard key={product.name} product={product} countryCode={country.code} />)}</div> : <div className="empty-state"><span aria-hidden="true">＋</span><p>{locale === 'fr' ? `Personne n’a encore répertorié d’outil au ${country.name}. Ajoutez le vôtre.` : `Nobody has listed a tool from ${country.name} yet. Add yours.`}</p></div>}
          <a className="add-tool-link" href="https://github.com/ezekielreu6-bit/worldpages/blob/main/CONTRIBUTING.md" target="_blank" rel="noreferrer">{translation?.addTool ?? 'Add your tool'} <span aria-hidden="true">↗</span></a>
        </section>
      </article>
      <footer className="site-footer" lang={locale}><a href="/">WORLD PAGES</a><span>{locale === 'fr' ? 'OUTILS INDÉPENDANTS, PARTOUT.' : 'INDEPENDENT TOOLS, EVERYWHERE.'}</span><a href="https://github.com/ezekielreu6-bit/worldpages/blob/main/CONTRIBUTING.md" target="_blank" rel="noreferrer">{locale === 'fr' ? 'CONTRIBUER ↗' : 'CONTRIBUTE ↗'}</a></footer>
    </main>
  )
}
