import type { MetadataRoute } from 'next'
import { getCountries } from '@/lib/data'

const BASE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://worldpages.voryn.xyz').replace(/\/+$/, '')

export default function sitemap(): MetadataRoute.Sitemap {
  const homepage: MetadataRoute.Sitemap[number] = {
    url: BASE,
    priority: 1,
    changeFrequency: 'daily',
  }

  const countryPages: MetadataRoute.Sitemap = getCountries().map((country) => ({
    url: `${BASE}/${country.code}`,
    lastModified: new Date(),
    priority: 0.8,
    changeFrequency: 'weekly',
    ...(country.code === 'ca'
      ? {
          alternates: {
            languages: {
              en: `${BASE}/ca`,
              fr: `${BASE}/ca?lang=fr`,
            },
          },
        }
      : {}),
  }))

  return [homepage, ...countryPages]
}
