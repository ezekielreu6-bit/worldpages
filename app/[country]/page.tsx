import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CountryPageContent } from '@/components/CountryPageContent'
import { getCountries, getCountry } from '@/lib/data'

export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return getCountries().map(({ code }) => ({ country: code }))
}

export async function generateMetadata({ params }: { params: Promise<{ country: string }> }): Promise<Metadata> {
  const { country: code } = await params
  const country = getCountry(code)
  if (!country) return { title: 'Country not found — World Pages' }
  const title = country.name
  const description = `Discover independent builders and products from ${country.name}.`
  const alternates = country.code === 'ca' ? { canonical: '/ca', languages: { 'en-CA': '/ca', 'fr-CA': '/ca/fr' } } : { canonical: `/${country.code}` }
  return { title, description, alternates, openGraph: { title, description, type: 'website', locale: country.code === 'ca' ? 'en_CA' : undefined } }
}

export default async function CountryPage({ params }: { params: Promise<{ country: string }> }) {
  const { country: code } = await params
  const country = getCountry(code)
  if (!country) notFound()
  return <CountryPageContent country={country} />
}
