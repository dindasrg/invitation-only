# E-Wedding Invitation
Web app for digital wedding invitations: couple page, guest-specific links, RSVP, wishes/guestbook.

@AGENTS.md

## Stack
- Next.js 16 (App Router), React 19, TypeScript strict, Tailwind CSS 4
- Routes in `src/app`; `@/*` maps to `src/*`
- Database: TBD. Don't add a DB, ORM or auth library without asking.
  Keep data access behind `src/lib/data/` so the backend can be swapped.

## Commands
- Dev: `npm run dev` (http://localhost:3000)
- Build: `npm run build`
- Lint: `npm run lint` (one file: `npm run lint -- src/app/page.tsx`)
- Type-check: `npx next typegen && npx tsc --noEmit`
  (typegen first: `next-env.d.ts` and route types like `LayoutProps<"/">` are generated, not committed)
- No test runner configured; don't add one.

## Before reporting a task done
- After code changes, run lint and type-check.
- Also run build if you changed routing, data fetching, caching or `next.config.ts`.
- Report anything that fails or that you couldn't verify.

## Rendering and caching
`next.config.ts` enables `cacheComponents` and `partialPrefetching`:
- Data fetching is dynamic by default. Cache explicitly with `"use cache"` (+ `cacheLife` / `cacheTag`), or wrap uncached reads and runtime APIs (`cookies()`, `headers()`) in `<Suspense>`.
- Don't export route segment configs `dynamic`, `revalidate`, `fetchCache`, `runtime`; they're unsupported.
- `new Date()`, `Math.random()`, `crypto.randomUUID()` during prerender fail the build. Call `connection()` first inside `<Suspense>`, or move them to a Client Component. This applies to countdown timers.
- A blocking route can still return 200 in dev; check the dev-server log.
- Client navigation keeps recent routes alive via `<Activity>`, so component state (form inputs, dialogs) persists on return.
- `<Link>` prefetches only the shared shell; use `prefetch={true}` to include `params`/`searchParams` content.
- Docs: `node_modules/next/dist/docs/01-app/` (caching: `01-getting-started/08-caching.md`).

## Styling
- Tailwind runs as a Turbopack loader (`@tailwindcss/turbopack`). Don't add PostCSS config or `tailwind.config`.
- Configure in the global CSS: `@import "tailwindcss"` and theme tokens via `@theme`.
- Utilities only; no custom CSS files unless unavoidable. Mobile-first, since most guests open links on phones.

## Conventions
- Server Components by default; `"use client"` only for interactivity (RSVP form, music player, animations).
- Invitation content (names, dates, venue, schedule, gallery) lives in data/config, not hardcoded in components.
- Guest links use a unique slug: `/invite/[slug]`; unknown slugs get a friendly not-found page.
- Use `next/image`; keep images and audio lightweight.
- Store each event's time with its IANA timezone (e.g. `Asia/Jakarta`). Format with `Intl` in that timezone and show the zone label, so guests elsewhere aren't misled.
- Validate all form input (RSVP, wishes) on the server.

## Working efficiently
- Read only the files relevant to the task; search before opening large files.
- Don't read the same Next.js doc twice in a session.
- Keep changes to what was asked; no unrequested refactors or extra files.
- Keep final summaries short.