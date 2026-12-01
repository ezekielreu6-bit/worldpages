import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CountryPageContent } from '@/components/CountryPageContent'
import { getCountry } from '@/lib/data'

export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return [{ country: 'ca', locale: 'fr' }]
}

export async function generateMetadata({ params }: { params: Promise<{ country: string; locale: string }> }): Promise<Metadata> {
  const { country: code, locale } = await params
  const country = getCountry(code)
  if (!country || country.code !== 'ca' || locale !== 'fr') return { title: 'Page introuvable — World Pages' }
  const title = 'Canada'
  const description = 'Découvrez les créateurs indépendants et leurs produits au Canada.'
  return {
    title,
    description,
    alternates: { canonical: '/ca/fr', languages: { 'en-CA': '/ca', 'fr-CA': '/ca/fr' } },
    openGraph: { title, description, type: 'website', locale: 'fr_CA' },
  }
}

export default async function FrenchCountryPage({ params }: { params: Promise<{ country: string; locale: string }> }) {
  const { country: code, locale } = await params
  const country = getCountry(code)
  if (!country || country.code !== 'ca' || locale !== 'fr' || !country.translations?.fr) notFound()
  return <CountryPageContent country={country} locale="fr" />
}
