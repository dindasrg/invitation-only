# E-Wedding Invitation
Web app for digital wedding invitations: couple page, guest-specific links, RSVP, wishes/guestbook.

@AGENTS.md

## Stack
- Next.js 16 (App Router), React 19, TypeScript strict, Tailwind CSS 4
- Routes in `src/app`; `@/*` maps to `src/*`
- Cloudflare: Workers (via `@opennextjs/cloudflare`), D1 with Drizzle, Workers KV for photos. Sign-in: Better Auth (Google).
- Don't add other dependencies without asking. Keep data access behind `src/lib/data/`.
- Interface text is Indonesian and lives in `src/lib/copy/id.ts`.

## Commands
Use Node from `.nvmrc` (Wrangler needs 22.19+).
- Dev: `npm run dev` (http://localhost:3000, local D1)
- Build: `npm run build`
- Lint: `npm run lint` (one file: `npm run lint -- src/app/layout.tsx`)
- Type-check: `npm run typecheck` (generates binding and route types first; they are not committed)
- Workers runtime: `npm run preview`. Deploys run from CI on Linux (`.github/workflows/ci.yml`).
- No test runner configured; don't add one.

## Before reporting a task done
- After code changes, run lint and type-check.
- Also run build if you changed routing, data fetching, caching or `next.config.ts`, and `npx opennextjs-cloudflare build` if you changed Cloudflare config or bindings.
- Report anything that fails or that you couldn't verify.

## Rendering and caching
- `cacheComponents` is **off** (the Cloudflare adapter does not fully support it). Don't use `"use cache"`.
- Pages are static by default. For per-request data call `await connection()` or read `cookies()`/`headers()`.
- Don't set `runtime = "edge"`; the adapter doesn't support it.
- Get bindings with `getCloudflareContext()`, only inside `src/lib`.
- Docs: `node_modules/next/dist/docs/app/`.

## Styling
- Tailwind runs as a Turbopack loader (`@tailwindcss/turbopack`). Don't add PostCSS config or `tailwind.config`.
- Configure in the global CSS: `@import "tailwindcss"` and theme tokens via `@theme`.
- Utilities only; no custom CSS files unless unavoidable. Mobile-first, since most guests open links on phones.

## Conventions
- Server Components by default; `"use client"` only for interactivity (RSVP form, lightbox, animations).
- Invitation content (names, dates, venue, schedule, gallery) lives in data/config, not hardcoded in components.
- Guest links use a unique slug: `/invite/[slug]`; unknown slugs get a friendly not-found page.
- Use `next/image`; keep images lightweight. Background music is out of scope.
- Store each event's time with its IANA timezone (e.g. `Asia/Jakarta`). Format with `Intl` in that timezone and show the zone label, so guests elsewhere aren't misled.
- Validate all form input (RSVP, wishes) on the server.

## Working efficiently
- Read only the files relevant to the task; search before opening large files.
- Don't read the same Next.js doc twice in a session.
- Keep changes to what was asked; no unrequested refactors or extra files.
- Keep final summaries short.