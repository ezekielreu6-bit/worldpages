# Contributing to World Pages

World Pages is a community-maintained directory of independent builders and the tools they make. Country and product listings are plain JSON files; no logo field or manually added logo asset is needed. Product logos are fetched and cached automatically during the production build. If no usable icon is available, the directory shows a letter avatar.

## Add a country

1. Add `countries/<two-letter-code>.json` using the same fields as the existing country files: `code`, `name`, `flag`, `languages`, `currency`, `theme`, `hero`, and `sections` (`about`, `culture`, `funFacts`, `localFlavor`).
2. For translated pages, add a `translations` object with a locale key and translated copy. The page’s Translate control links to authored translations and marks other listed languages as coming soon. For right-to-left languages such as Arabic, use the `ar` locale; the `/<code>/ar` page is generated automatically with right-to-left text direction.
3. Validate the JSON with the Zod schema in `lib/schema.ts` and open a pull request.

Adding a country file automatically adds it to the sitemap.

## Add a tool

Create `products/<country-code>/<slug>.json` with these fields:

```json
{
  "name": "Your product",
  "url": "https://example.com",
  "tagline": "A short, useful description.",
  "category": "Your category",
  "builderHandle": "@yourhandle"
}
```

Use a public HTTPS homepage you control or are authorized to list. The logo is fetched automatically from the product homepage at build time; do not add a logo field or commit logo images. If fetching fails, the card uses the first letter of the product name. Keep descriptions accurate and concise.

## Local development

Install dependencies with `pnpm install`, then run `pnpm dev`. Run `pnpm typecheck` to check types. On production builds, the `prebuild` script validates product data and fetches missing logos; fetch failures do not fail the build.
