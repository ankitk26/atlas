# Atlas

A simple country explorer built with [Void](https://void.cloud), deployed to Cloudflare Workers.

**Live:** https://atlas.antr.workers.dev

## What it does

Shows all countries with their flags, population, region, and capital. You can search and filter by region. Click on a country to see more details like currencies, languages, and border countries.

## Running locally

```bash
pnpm install
pnpm run dev
```

Open http://localhost:5173

## Tech used

- [Void](https://void.cloud) — full-stack framework for Cloudflare Workers, powered by Vite
- [Vite+](https://viteplus.dev) — unified toolchain (`vp` for dev, build, lint, and format)
- React 19 + Tailwind CSS v4
- pnpm

## Structure

Void's file-based conventions:

- `pages/` — UI: `index.tsx` (home), `countries/[code].tsx` (detail), `_not-found`, `_error`
- `pages/*.server.ts` — server loaders that fetch country data
- `src/` — shared components, providers, types, and utilities
- `public/` — static assets
- `void.config.ts` — Void app config (head defaults, Cloudflare Worker settings)
- `env.ts` — environment schema

## Data

Country data comes from the [REST Countries API v5](https://restcountries.com). The key is read from `RESTCOUNTRIES_API_KEY`:

- Local: put it in `.env` (gitignored)
- Production: it's set as a Cloudflare Worker secret on the `atlas` Worker

## Scripts

- `pnpm run dev` - start dev server (`vp dev`)
- `pnpm run build` - build for production (`vp build`)
- `pnpm run deploy` - deploy to Cloudflare Workers (`void deploy`)
- `pnpm run lint` - run oxlint (`vp lint`)
- `pnpm run format` - format with oxfmt (`vp fmt`)

## Notes

- `void`'s local D1 dev tooling needs `better-sqlite3`, which requires a C++ build toolchain (Visual Studio on Windows). This app doesn't use a database, so if the build script fails during `pnpm install`, it's safe to ignore.
