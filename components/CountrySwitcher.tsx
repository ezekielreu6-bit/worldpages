'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import type { KeyboardEvent } from 'react'
import type { Country } from '@/lib/schema'

export function CountrySwitcher({ countries, currentCode }: { countries: Country[]; currentCode?: string }) {
  const router = useRouter()
  const currentCountry = countries.find((country) => country.code === currentCode)
  const [query, setQuery] = useState(currentCountry?.name ?? '')
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const results = useMemo(() => {
    const search = query.trim().toLocaleLowerCase()
    if (!search) return countries
    return countries.filter((country) => `${country.name} ${country.code}`.toLocaleLowerCase().includes(search))
  }, [countries, query])

  function visitCountry(code: string) {
    document.cookie = `world-pages-country=${code}; Path=/; Max-Age=31536000; SameSite=Lax`
    setIsOpen(false)
    const selected = countries.find((country) => country.code === code)
    if (selected) setQuery(selected.name)
    router.push(`/${code}`)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      setIsOpen(false)
      setQuery(currentCountry?.name ?? '')
      return
    }
    if (event.key === 'ArrowDown' && results.length) {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex((index) => (index + 1) % results.length)
      return
    }
    if (event.key === 'ArrowUp' && results.length) {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex((index) => (index - 1 + results.length) % results.length)
      return
    }
    if (event.key === 'Enter' && !event.nativeEvent.isComposing && event.keyCode !== 229) {
      const country = results[activeIndex] ?? results[0]
      if (isOpen && country) {
        event.preventDefault()
        visitCountry(country.code)
      }
    }
  }

  return (
    <div className="switcher-label">
      <label className="sr-only" htmlFor="country-search">Search countries</label>
      <input
        id="country-search"
        className="country-search"
        type="search"
        role="combobox"
        aria-autocomplete="list"
        aria-controls="country-search-results"
        aria-expanded={isOpen}
        aria-label="Search countries"
        placeholder="Find a country"
        value={query}
        onFocus={() => setIsOpen(true)}
        onChange={(event) => { setQuery(event.target.value); setActiveIndex(0); setIsOpen(true) }}
        onKeyDown={handleKeyDown}
        onBlur={() => window.setTimeout(() => setIsOpen(false), 120)}
      />
      {isOpen && (
        <ul className="country-search-results" id="country-search-results" role="listbox" aria-label="Countries">
          {results.length ? results.map((country, index) => (
            <li key={country.code} role="option" aria-selected={index === activeIndex}>
              <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => visitCountry(country.code)}>
                <span className="country-search-flag" aria-hidden="true">{country.flag}</span>
                <span>{country.name}</span>
                <span className="country-search-code">{country.code.toUpperCase()}</span>
              </button>
            </li>
          )) : <li className="country-search-empty" role="presentation">No countries found</li>}
        </ul>
      )}
    </div>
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
      <span><span className="detected-country-code">{country.code.toUpperCase()}</span> Looks like you&apos;re visiting from <strong>{country.name}</strong>.</span>
      <Link href={`/${country.code}`} onClick={() => { document.cookie = `world-pages-country=${country.code}; Path=/; Max-Age=31536000; SameSite=Lax` }}>Explore {country.name} <span aria-hidden="true">→</span></Link>
      <button type="button" aria-label="Dismiss country suggestion" onClick={() => { document.cookie = `world-pages-dismissed=${country.code}; Path=/; Max-Age=2592000; SameSite=Lax`; setVisible(false) }}>×</button>
    </aside>
  )
}

const languageDisplayNames = new Intl.DisplayNames(['en'], { type: 'language' })

function normalizeLanguageName(value: string) {
  return value.toLocaleLowerCase().replace(/[^a-z]/g, '')
}

function getLocaleNames(locale: string) {
  return [locale, locale.split('-')[0]].map((value) => {
    try {
      return languageDisplayNames.of(value) ?? ''
    } catch {
      return ''
    }
  })
}

export function LanguageToggle({ code, lang, languages, translations }: { code: string; lang: string; languages: string[]; translations: string[] }) {
  const matchedTranslations = new Set<string>()
  const options: { label: string; locale?: string; comingSoonLanguage?: string }[] = [
    { label: 'EN', locale: 'en' },
    ...languages
      .filter((language) => normalizeLanguageName(language) !== 'english')
      .map((language) => {
        const translatedLocale = translations.find((translation) =>
          getLocaleNames(translation).some((name) => normalizeLanguageName(name) === normalizeLanguageName(language)),
        )
        if (translatedLocale) {
          matchedTranslations.add(translatedLocale)
          return { label: translatedLocale.toUpperCase(), locale: translatedLocale }
        }
        return { label: `${language} · Soon`, comingSoonLanguage: language }
      }),
    ...translations
      .filter((translation) => translation !== 'en' && !matchedTranslations.has(translation))
      .map((translation) => ({ label: translation.toUpperCase(), locale: translation })),
  ]

  return (
    <nav className="language-switcher" aria-label="Translate this page">
      <span className="language-switcher-label">Translate</span>
      {options.map((option) => option.locale ? (
        <Link
          className="language-toggle"
          href={option.locale === 'en' ? `/${code}` : `/${code}/${option.locale}`}
          aria-current={lang === option.locale ? 'page' : undefined}
          key={option.locale}
        >
          {option.label}
        </Link>
      ) : (
        <span className="language-toggle language-toggle-unavailable" aria-disabled="true" aria-label={`${option.comingSoonLanguage} translation coming soon`} key={option.comingSoonLanguage}>
          {option.label}
        </span>
      ))}
    </nav>
  )
}
