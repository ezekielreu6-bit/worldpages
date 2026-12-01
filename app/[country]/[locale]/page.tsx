import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CountryPageContent } from '@/components/CountryPageContent'
import { getCountries, getCountry } from '@/lib/data'

export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return getCountries().flatMap((country) =>
    Object.keys(country.translations ?? {})
      .filter((locale) => locale !== 'en')
      .map((locale) => ({ country: country.code, locale })),
  )
}

export async function generateMetadata({ params }: { params: Promise<{ country: string; locale: string }> }): Promise<Metadata> {
  const { country: code, locale } = await params
  const country = getCountry(code)
  const translation = country?.translations?.[locale]
  if (!country || !translation || locale === 'en') return { title: 'Translation not found — World Pages' }
  const title = country.name
  const description = country.code === 'ca' && locale === 'fr'
    ? 'Découvrez les créateurs indépendants et leurs produits au Canada.'
    : translation.subline
  const languages = {
    ...(country.code === 'ca' ? { 'en-CA': `/${country.code}` } : { en: `/${country.code}` }),
    ...Object.fromEntries(Object.keys(country.translations ?? {}).map((language) => [
      country.code === 'ca' && language === 'fr' ? 'fr-CA' : language,
      `/${country.code}/${language}`,
    ])),
  }
  return {
    title,
    description,
    alternates: { canonical: `/${country.code}/${locale}`, languages },
    openGraph: { title, description, type: 'website', locale: country.code === 'ca' && locale === 'fr' ? 'fr_CA' : locale },
  }
}

export default async function TranslatedCountryPage({ params }: { params: Promise<{ country: string; locale: string }> }) {
  const { country: code, locale } = await params
  const country = getCountry(code)
  if (!country || locale === 'en' || !country.translations?.[locale]) notFound()
  return <CountryPageContent country={country} locale={locale} />
}
