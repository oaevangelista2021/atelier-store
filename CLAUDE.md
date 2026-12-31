# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

An eCommerce app at the scaffolding stage: Next.js App Router, Tailwind CSS v4, Better Auth, Drizzle ORM and Neon Postgres. The tooling and auth wiring exist, with a homepage and product pages that read products, categories and stock from the database. The cart is kept in the browser (`src/lib/cart.ts`). Shoppers can sign up and sign in with email and password. There is no checkout, email verification or password reset yet.

## Commands

The package manager is npm.

```bash
npm run dev
npm run build
npm run lint
npx eslint path/to/file.ts   # lint one file
npm run typecheck            # generates route types, then runs tsc
npm run db:generate          # write a migration from schema changes
npm run db:migrate           # apply migrations
npm run db:studio
npm run db:seed       # insert the initial catalogue
```

No test framework is installed, so there is no test command.

`next build` does not run ESLint, so run `npm run lint` separately.

## Environment

Copy `.env.example` to `.env.local` and fill it in. `src/lib/auth.ts` rejects a missing, default or short (under 32 characters) auth secret, so `npm run build` fails without one. Generate it with `openssl rand -base64 32`.

Next.js loads `.env.local` itself. Drizzle Kit runs outside Next.js, so `drizzle.config.ts` and the seed script import `src/db/load-env.ts`, which loads the same `.env*` files as Next.js. `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` are read by Better Auth directly and do not appear in the source.

## Architecture

Requests to `/api/auth/*` go through one chain:

`src/app/api/auth/[...all]/route.ts` → `src/lib/auth.ts` (Better Auth server, Drizzle adapter) → `src/db/index.ts` (Drizzle client) → Neon

Browser code uses `src/lib/auth-client.ts`, not `auth` or `db`.

The storefront reads the catalogue only through `src/db/queries.ts`, which caches results with `use cache`, so database changes show after about a minute. `npm run build` needs a reachable database with at least one product.

`src/db/schema.ts` is the single schema entry point for both the runtime client and Drizzle Kit, so any table defined in another file must be re-exported from it.

The database client uses `drizzle-orm/neon-serverless` (WebSocket) instead of `neon-http` so that interactive transactions work.

`next.config.ts` enables `cacheComponents` and `partialPrefetching`, which change how rendering and caching behave. Check the bundled Next.js docs before writing pages or route handlers that read request data or the database.

## Design system

`src/app/globals.css` only imports Tailwind and `src/styles/`: `tokens.css` (theme), `base.css` (element defaults), `layout.css` (`@utility` layout primitives, which take variants) and `components.css` (`.btn`, `.link`, product and media classes in the components layer).

Tailwind's default colors, type sizes, radii, shadows and tracking are cleared in `tokens.css`, so classes such as `text-sm`, `bg-zinc-50` or `rounded-lg` produce no CSS and no error. Use the tokens (`text-caption`, `bg-surface`), or add a token there.

The direction is a restrained luxury retail look: square corners, no shadows, monochrome interface with color coming from photography, edge-to-edge imagery, light theme only.

## Auth

Email and password sign-in is enabled in `src/lib/auth.ts`. Better Auth's tables are in `src/db/auth-schema.ts`, generated with `npx auth@latest generate --output src/db/auth-schema.ts` and re-exported from `src/db/schema.ts`. Regenerate it after adding Better Auth plugins that need their own tables or columns, then `npm run db:generate` and `npm run db:migrate`.

Pages that need a user call `auth.api.getSession` inside `<Suspense>` and redirect to `/sign-in` without one (see `src/app/account/page.tsx`).
