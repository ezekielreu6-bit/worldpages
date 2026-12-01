import { z } from 'zod'

const copyLines = z.array(z.string().min(1)).min(1)
const sectionTitles = z.object({
  about: z.string().min(1),
  culture: z.string().min(1),
  funFacts: z.string().min(1),
  localFlavor: z.string().min(1),
}).strict()
const sections = z.object({
  about: copyLines,
  culture: copyLines,
  funFacts: copyLines,
  localFlavor: copyLines,
}).strict()

export const CountrySchema = z.object({
  code: z.string().regex(/^[a-z]{2}$/),
  name: z.string().min(1),
  flag: z.string().min(1),
  languages: z.array(z.string().min(1)).min(1),
  currency: z.string().min(1),
  theme: z.object({
    primary: z.string().regex(/^#[\da-f]{6}$/i),
    secondary: z.string().regex(/^#[\da-f]{6}$/i),
    accent: z.string().regex(/^#[\da-f]{6}$/i),
    font: z.string().min(1),
  }).strict(),
  hero: z.object({ headline: z.string().min(1), subline: z.string().min(1) }).strict(),
  sections,
  translations: z.record(z.string(), z.object({
    headline: z.string().min(1),
    subline: z.string().min(1),
    ...sections.shape,
    sectionTitles,
    buildersTitle: z.string().min(1),
    addTool: z.string().min(1),
  }).strict()).optional(),
}).strict()

export const ProductSchema = z.object({
  name: z.string().min(1),
  url: z.string().refine((value) => value === 'TODO' || (URL.canParse(value) && new URL(value).protocol === 'https:'), 'Use a public HTTPS URL or TODO'),
  tagline: z.string().min(1),
  category: z.string().min(1),
  builderHandle: z.string().min(1),
}).strict()

export type Country = z.infer<typeof CountrySchema>
export type Product = z.infer<typeof ProductSchema>
export type CatalogProduct = Product & { slug: string }
