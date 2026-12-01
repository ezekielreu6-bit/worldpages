import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { CountrySchema, ProductSchema, type CatalogProduct, type Country } from './schema'

const root = process.cwd()
const countryDirectory = path.join(root, 'countries')
const productDirectory = path.join(root, 'products')

export function getCountries(): Country[] {
  return readdirSync(countryDirectory)
    .filter((file) => file.endsWith('.json'))
    .map((file) => CountrySchema.parse(JSON.parse(readFileSync(path.join(countryDirectory, file), 'utf8'))))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function getCountry(code: string): Country | undefined {
  const country = getCountries().find((item) => item.code === code.toLowerCase())
  return country
}

export function getProducts(code: string): CatalogProduct[] {
  const directory = path.join(productDirectory, code)
  let files: string[] = []
  try {
    files = readdirSync(directory).filter((file) => file.endsWith('.json'))
  } catch {
    return []
  }
  return files
    .map((file) => ({
      ...ProductSchema.parse(JSON.parse(readFileSync(path.join(directory, file), 'utf8'))),
      slug: path.basename(file, '.json'),
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function getBuilderCounts(): Record<string, number> {
  return Object.fromEntries(getCountries().map((country) => [country.code, getProducts(country.code).length]))
}
