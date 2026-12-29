# atelier-store

Next.js (App Router), TypeScript, Tailwind CSS, Better Auth, Drizzle ORM and Neon Postgres.

## Setup

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

## Layout

| Path | Purpose |
| --- | --- |
| `src/app/` | Routes |
| `src/styles/` | Design tokens, layout and component primitives |
| `src/app/api/auth/[...all]/route.ts` | Better Auth handler |
| `src/lib/auth.ts` | Better Auth server instance |
| `src/lib/auth-client.ts` | Better Auth React client |
| `src/db/index.ts` | Drizzle client (Neon) |
| `src/db/schema.ts` | Database schema (empty) |
| `drizzle.config.ts` | Drizzle Kit config |

## Scripts

`dev`, `build`, `start`, `lint`, `typecheck`, `db:generate`, `db:migrate`, `db:studio`

## Before using auth

Better Auth has no tables yet, so every `/api/auth/*` request returns a 500 (schema mismatch) until these steps are done.

1. Run `npx auth@latest generate --output src/db/auth-schema.ts`.
2. Add `export * from "./auth-schema";` to `src/db/schema.ts`.
3. Run `npm run db:generate`, then `npm run db:migrate`.
4. Enable a sign-in method in `src/lib/auth.ts`.
