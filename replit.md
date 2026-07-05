# Nestora

Bangladesh's premier luxury real estate marketplace — connecting buyers, renters, and investors with the finest properties across Dhaka and beyond.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/nestora run dev` — run the Nestora frontend (port 19752, proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 (port 8080, path prefix `/api`)
- Frontend: React + Vite + Tailwind CSS + shadcn/ui + wouter routing + Framer Motion
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec → React Query hooks + Zod schemas)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)
- `lib/api-zod/src/generated/api.ts` — Generated Zod schemas (do not edit manually)
- `lib/api-client-react/src/generated/` — Generated React Query hooks (do not edit manually)
- `lib/db/src/schema/` — Drizzle ORM schema (locations, properties, companies, agents, developers, projects)
- `artifacts/api-server/src/routes/` — Express route handlers (one file per domain)
- `artifacts/nestora/src/pages/` — Frontend pages (Home, Buy, Rent, NewProjects, PropertyDetail, etc.)
- `artifacts/nestora/src/components/` — Reusable UI components (Navbar, Footer, cards, etc.)
- `artifacts/nestora/src/index.css` — Design tokens (navy #0F172A, gold #D4AF37)

## Architecture decisions

- Contract-first: OpenAPI spec drives both server validation (Zod) and client hooks (React Query). Never write fetch calls by hand.
- `price_unit` enum does NOT include 'month' — for rental listings, use 'total' (the price IS the monthly rent total).
- BDT prices displayed as Lac/Cr notation (e.g., ৳ 1.80 Cr = ৳ 18,000,000).
- Orval TS2308 fix: sub-resource endpoints (e.g., `/{id}/properties`) must NOT repeat query params that duplicate path params — path-only params only.
- Reverse proxy routes traffic by path: `/api` → api-server (8080), `/` → nestora (19752).

## Product

- **Homepage**: Hero search (Buy/Rent/Projects tabs), stats, featured properties, new projects, top companies & agents
- **Buy/Rent pages**: Filterable property grid with sidebar (type, price, bedrooms), verified badges, BDT pricing
- **Property Detail**: Photo gallery, amenities, agent contact card, similar properties
- **New Projects**: Developer projects with status badges (Pre Launch, Under Construction, Ready)
- **Companies & Agents**: Directory with profiles, ratings, listing counts
- **Search**: Global search with suggestions across properties, projects, companies, locations

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- `price_unit` enum values: `total`, `sqft`, `sqyd`, `decimal`, `katha`, `bigha` — NOT 'month'
- Google Fonts import must be VERY FIRST LINE of `index.css` before `@import "tailwindcss"`
- Run codegen after any OpenAPI spec change: `pnpm --filter @workspace/api-spec run codegen`
- Run `pnpm --filter @workspace/db run push` after schema changes (dev only)

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
