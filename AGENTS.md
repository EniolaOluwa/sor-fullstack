<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Sound of Revival — project guide

The codebase hosts three distinct products that share one Next.js app:

- **DLCF Lugbe public website** (`src/app/(site)/`, `/` plus `/plan-a-visit`,
  `/about`, `/ministries`, `/messages`, `/events`, `/giving`) — the photo-led church
  site themed in DCLM blue (`design.md` §4.4). Homepage copy, links and bracketed
  placeholder facts live in `src/lib/church-site.ts`; subpage copy lives in
  `src/lib/church-pages.ts`; UI lives in `src/features/church-site/` (shared
  header/footer/PageHero/PageCta/FaqList/VisitDetailsCard plus page bodies under
  `pages/`). `src/lib/church-metadata.ts` builds per-page metadata and
  WebPage/BreadcrumbList JSON-LD, applying the `churchSite.contentReady` `noindex`
  guard to every page. Optional message/event arrays start empty and their sections
  appear once populated. Homepage newsletter signups are stored in
  `newsletter_subscribers` through `src/server/services/newsletter.ts` and the
  public action in `src/features/church-site/actions.ts`.
- **Sound of Revival surfaces** — event companion app for the Baze University Chapel
  Thanksgiving Service concert. The Admin routes (`src/app/(admin)/admin/`) are
  authenticated organizers' CRUD and live controls; the earlier Audience and Display
  route groups were removed in the DLCF rebrand but their design system and data
  model remain.
- **Standalone Testimony product** (`/testimony`, admin at `/testimony/admin`) is
  intentionally isolated — branded for **DLCF Lugbe**, its own light black-and-white
  design system (`design.md` §4.5), its own tables (`testimonies`,
  `testimony_programs`, `testimony_visits`), its own visit beacon
  (`/api/testimony/visit`), and its own admin chrome. It shares only the admin
  session/login. Do not couple it to `events`, the SOR surfaces, the public homepage
  chrome, or the SOR analytics tables.

## Commands

- `yarn dev` / `yarn build` / `yarn start` / `yarn lint`
- `yarn db:generate` — generate Drizzle migrations from `src/server/db/schema.ts`
- `yarn db:migrate` — apply migrations
- `yarn db:seed` — seed the event and first admin (reads `ADMIN_EMAIL`/`ADMIN_PASSWORD`)

## Stack

Next.js 16 App Router + TypeScript + React 19 (Turbopack; Cache Components and Partial
Prefetching enabled in `next.config.ts`), Postgres via Drizzle ORM (`postgres` driver),
zod for validation, iron-session + bcrypt for admin auth, `qrcode` for song QR SVGs,
CSS Modules + design tokens for styling. Package manager: **yarn 4** (node-modules linker,
see `.yarnrc.yml`). Do not introduce npm/pnpm lockfiles.

## Architecture map (DRY)

```
src/
  proxy.ts                     # optimistic /admin redirect only — not the security boundary
  app/(site|testimony|testimony-admin)/# DLCF Lugbe website + Testimony route groups
  app/(admin)/admin/           # Sound of Revival admin routes
  server/                      # 'server-only' — the ONLY place that touches the DB
    db/schema.ts               # single source of truth: tables, types, relations
    services/*.ts              # all queries and mutations live here
    auth/                      # session (iron-session), requireAdmin(), password hashing
  components/ui/               # prop-driven primitives reused by the SOR surfaces
  features/*/                  # feature components and hooks (church-site, testimony, …)
  lib/                         # pure helpers, site config, church-site content
  styles/tokens.css            # the only place raw design values exist
```

Hard rules:

- Never query the DB outside `src/server/services` — pages, actions, and route handlers
  call services.
- Admin mutations are Server Functions guarded by `requireAdmin()`; actions live next
  to their feature and delegate to a service. Public pages are read-only. Only two
  public writers exist, both schema-validated, honeypot-guarded and IP-rate-limited:
  Testimony submissions (`features/testimony/actions.ts`) and the homepage newsletter
  (`features/church-site/actions.ts`).
- Zod schemas are derived from the Drizzle schema (`drizzle-zod`) — do not hand-write
  duplicate validators.
- Reuse `components/ui` primitives and the `useLiveState()` hook; do not fork styles or
  fetch live state ad hoc.
- Design values come from `src/styles/tokens.css` only. Read `design.md` before any UI
  work.

## Cache Components conventions

`cacheComponents: true` is enabled — every route must produce a static shell:

- Cacheable reads: `'use cache'` + `cacheLife(...)` + `cacheTag(...)` in service
  functions (e.g. program list, song lyrics, posts).
- Request-time reads (`cookies()`, `searchParams`, live `live_state` polling data) must
  sit behind `<Suspense>` boundaries or inside `'use cache: private'` helpers.
- Mutations call `revalidateTag`/`updateTag` (never revalidate everything), and the
  admin UI uses `refresh()` where a router refresh is enough.
- Live state is a single-row `live_state` table streamed to the audience program
  page over SSE (`/api/live/[eventId]/stream`, fanned out via Postgres
  `LISTEN/NOTIFY` on the `live_state` channel); `/api/live/[eventId]` remains the
  polling fallback. Don't add WebSockets without discussing it first.

## Auth

- Admin sessions are iron-session encrypted cookies; `getCurrentUser()` uses
  `'use cache: private'` per the bundled guide
  (`node_modules/next/dist/docs/01-app/02-guides/authentication-with-cache-components.md`).
- `src/proxy.ts` only redirects unauthenticated `/admin` visits; every server action and
  route handler re-checks authorization itself.

## Instagram posts

Instagram scraping is not allowed. Flow: paste URL → extract shortcode (`lib/instagram.ts`)
→ iframe embed preview in admin → admin uploads the image for the clean projection card.
If `IG_OEMBED_TOKEN` is set, auto-fill thumbnail/caption via the Graph oEmbed API.

## Environment

- `DATABASE_URL` — Postgres connection string (details supplied per deployment)
- `SESSION_SECRET` — iron-session password, ≥ 32 chars
- `NEXT_PUBLIC_APP_URL` — public origin used in QR codes
- `MEDIA_DIR` — persistent directory for uploaded images (Dokploy volume)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` —
  signed direct uploads for testimony videos (max 2 minutes); browser uploads
  go straight to Cloudinary, the server verifies duration via the Admin API
- `ADMIN_EMAIL`, `ADMIN_PASSWORD` — used by `yarn db:seed`
- `IG_OEMBED_TOKEN` — optional; enables Instagram oEmbed auto-fill

## Deployment

Dokploy (Docker, self-hosted): build with `output: 'standalone'`, run
`yarn db:migrate` as a deploy step, and mount a persistent volume at `MEDIA_DIR` for
uploads. `NEXT_PUBLIC_APP_URL` must be set at build time (it is baked into QR codes).

