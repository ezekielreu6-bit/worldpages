# World Pages

An open-source world showcase for independent builders and the products they make. Each country has a distinct landing page with local context and a directory of locally made tools.

## Stack

- Next.js App Router and TypeScript
- pnpm
- Zod-validated JSON data
- Static country pages with per-country metadata
- Optional Vercel edge country suggestion (never forced)

## Get started

```sh
pnpm install
pnpm dev
```

Run `pnpm typecheck` before opening a pull request. `pnpm build` runs the logo cache step first; unavailable product websites or icons are skipped gracefully, and letter avatars remain available as a fallback.

## Content

- Country data lives in `countries/`.
- Product data lives in `products/<country-code>/`.
- Product logos are cached at build time under `public/logos/`. These are third-party product icons only; no World Pages logo is added there.
- Contribution instructions: [CONTRIBUTING.md](./CONTRIBUTING.md).

World Pages is released under the MIT License; see [LICENSE](./LICENSE).
