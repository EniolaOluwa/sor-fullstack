<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Sound of Revival — project guide

The codebase hosts three distinct user-facing products plus a hidden CMS for the DLCF
Lugbe public website:

- **DLCF Lugbe public website** (`src/app/(site)/`, `/` plus `/plan-a-visit`,
  `/about`, `/ministries`, `/messages`, `/events`, `/giving`) — the photo-led church
  site themed in DCLM blue (`design.md` §4.4). Content is stored in Postgres
  (`website_content`) and edited through the CMS. Zod contracts live in
  `src/lib/website/schema.ts`; fallback/seed defaults live in
  `src/lib/church-site.ts` and `src/lib/church-pages.ts`; document registry lives in
  `src/lib/website/registry.ts`. Public UI lives in `src/features/church-site/`.
  `getWebsiteDoc()` in `src/server/services/website-content.ts` is the cached read used
  by pages and `generateMetadata` (static until CMS publish invalidates it);
  `src/lib/church-metadata.ts` applies the CMS `settings.contentReady` `noindex` guard to
  every page plus Church/WebPage/FAQ/Video JSON-LD. SEO editorial guidance lives in
  `src/lib/website/seo.ts` and renders in the CMS editor's SEO panel. Images are hosted
  on Cloudinary (`website_media`); newsletter signups are stored in
  `newsletter_subscribers` through `src/server/services/newsletter.ts` and the public
  action in `src/features/church-site/actions.ts`.
- **Website CMS** (internal routes under `src/app/(cms)/cms/`, rewritten from the secret
  `CMS_PATH` slug; UI in `src/features/cms/`; `design.md` §4.6) — separate CMS accounts
  (`cms_users`, server-side sliding sessions in `cms_sessions`, `dlcf_cms_session`
  cookie, `CMS_SESSION_SECRET`) that expire after two hours of inactivity, owner/editor
  roles, schema-driven live-publishing editors with revision history and an SEO panel,
  Cloudinary media library, team management and owner-only subscriber export. Never
  linked, listed or indexed.
- **Gatekeeper portal** (`/gatekeeper`, public form `/gatekeeper/register`, public ID
  card `/gatekeeper/card/[token]`, public QR verification `/gatekeeper/verify/[token]`)
  — retreat registration and check-in for Fresh Focus on Jesus Our Redeemer. Uses its
  own `gatekeeper_registrations` table, services and feature code, kept separate from
  SOR, Testimony and the CMS. Existing SOR admins/superadmins use their normal session;
  the optional env-only account signs in at `/gatekeeper/login` with a separate
  `gatekeeper_session`. Only superadmins and the env account may delete registrations or
  export CSV (enforced in actions and the export route). Registration numbers are
  `FFJ-NNN-NNN-NNN`; card links and QR verification use separate unguessable bearer
  tokens. All participants — including invitees (`group = invitee`) — are automatically
  assigned a Bible study group (1–8, least populated with lowest-number tie-break,
  backfilled round-robin); it appears on the ID card and verification surfaces. Invitees
  additionally get invitee-specific SMS wording and an invitee MJML email template that
  still include their Bible Study Group. Participant notifications are best-effort through two
  independent channels: SMS via KudiSMS and email via Resend using MJML templates in
  `src/emails/` (compiled by `yarn email:build` into `src/emails/generated/`). Both
  include the fixed `GATEKEEPER_PROGRAM_URL` link, ID card link and DLCF logo (logo in
  email; never block registration); email goes to everyone so DND numbers still get
  notified. The dashboard can broadcast/retry
  each channel independently for existing registrations with atomic per-registration
  claiming. The
  protected dashboard is an installable PWA; its service worker
  (`public/gatekeeper-sw.js`) may cache only the data-free offline page and static
  build assets — never dashboard/card/verify HTML, RSC payloads, CSV or action results.
  All Gatekeeper UI follows the DLCF Lugbe website surface (`data-surface="dlcf-site"`,
  DCLM blue, shared Montserrat, website radii/shadows/pill CTAs) via its own website
  primitives; do not introduce SOR navy/gold tokens, SOR `Button`/`Badge`, or a separate
  visual system. The mobile bottom nav exposes `/gatekeeper/scan`: QR camera frames and
  uploaded photos are decoded locally in the browser (jsQR), and only the decoded QR
  payload is sent to a guarded Server Action for lookup by `verify_token`. Never upload
  or store scan images. Dashboard overview metrics use submissions grouped by
  `created_at` in `Africa/Lagos` for registered-per-day, `arrival_date` for
  newcomers-per-day, female share, group distribution, and the five newest rows.
  Participant-facing registration, ID-card and verification surfaces must not show the
  Gatekeeper name; Gatekeeper branding stays on admin URLs/login/dashboard/scanner.
  `/gatekeeper/register/qr` is a public static projection view generated with the
  configured public registration URL.
- **Sound of Revival surfaces** — event companion app for the Baze University Chapel
  Thanksgiving Service concert. The Admin routes (`src/app/(admin)/admin/`) are
  authenticated organizers' CRUD and live controls; the earlier Audience and Display
  route groups were removed in the DLCF rebrand but their design system and data
  model remain.
- **Retreat forum** (`/forum`, public read; moderation under the CMS Forum section) —
  open to read, postable only by current Gatekeeper registrants. Participants sign in
  through single-use email links (`/forum/join`, also embedded in the registration
  emails) and get a separate `dlcf_forum_session` cookie. Each post stores the chosen
  public label (first name, last name or registration number); never expose an author
  registration id, email or phone to public pages. The opening post is a normal
  `forum_posts` row. CMS editors moderate threads/posts/reports and manage topics.
  Forum pages are request-time, `noindex`, and never use the Gatekeeper admin chrome.
- **Standalone Testimony product** (`/testimony`, admin at `/testimony/admin`) keeps
  its own tables (`testimonies`, `testimony_programs`, `testimony_visits`), actions,
  visit beacon (`/api/testimony/visit`) and admin workspace. The public `/testimony`
  page uses the shared public website shell (`PublicSiteShell`, `getSiteSettings`) and
  visual system (`design.md` §4.4/§4.5); the admin remains a separate light
  black-and-white standalone workspace with its own chrome and shares only the admin
  session/login. Do not couple Testimony data or mutations to `events`, the SOR
  surfaces, or the SOR analytics tables.

## Commands

- `yarn dev` / `yarn build` / `yarn start` / `yarn lint`
- `yarn build` runs `next build` then `scripts/verify-static.ts` (also available as
  `yarn check:static`) — fails if any public page route is not fully static in the
  prerender manifest
- `yarn db:generate` — generate Drizzle migrations from `src/server/db/schema.ts`
- `yarn db:migrate` — apply migrations
- `yarn db:seed` — seed the event and first admin as a `superadmin` (reads
  `ADMIN_EMAIL`/`ADMIN_PASSWORD`)
- `yarn cms:seed` — upload `public/site/*` to Cloudinary, seed the first CMS owner and
  populate missing `website_content` documents/revisions (never overwrites CMS edits)

## Stack

Next.js 16 App Router + TypeScript + React 19 (Turbopack; Cache Components and Partial
Prefetching enabled in `next.config.ts`), Postgres via Drizzle ORM (`postgres` driver),
zod for validation, iron-session + bcrypt for admin/CMS auth, `qrcode` for song QR SVGs,
Cloudinary signed direct uploads for website images and testimony videos, CSS Modules +
design tokens for styling. Package manager: **yarn 4** (node-modules linker, see
`.yarnrc.yml`). Do not introduce npm/pnpm lockfiles.

## Architecture map (DRY)

```
src/
  proxy.ts                     # SOR/Testimony optimistic redirects, secret CMS rewrite + noindex headers — not the security boundary
  app/(site)/                  # DLCF Lugbe public website (static/CMS-cached)
  app/(cms)/cms/               # Hidden website CMS internals (direct /cms returns 404; reached via CMS_PATH rewrite)
  app/(testimony|testimony-admin)/ # Public Testimony page (public site shell) + isolated standalone admin
  app/(admin)/admin/           # Sound of Revival admin routes
  app/(gatekeeper)/gatekeeper/ # Gatekeeper portal: public form/card/verify + protected PWA dashboard
  server/                      # 'server-only' — the ONLY place that touches the DB
    db/schema.ts               # single source of truth: tables, types, relations (incl. gatekeeper_*, cms_* and website_*)
    services/*.ts              # all queries and mutations live here (gatekeeper, website-content, cms-users, …)
    gatekeeper/                # Gatekeeper env/session config, guards, QR/card builder
    cms/                       # separate CMS session + guards (getCurrentCmsUser, requireCmsUser, requireCmsOwner)
    auth/                      # SOR/Testimony session (iron-session), requireAdmin(), password hashing
    cloudinary.ts              # signed uploads/verification for testimony videos + website images
  components/ui/               # prop-driven primitives reused by the SOR surfaces
  features/*/                  # feature components and hooks (gatekeeper, church-site, cms, testimony, …)
  lib/gatekeeper/              # shared Gatekeeper constants, dates, phone, filters and URL helpers
  lib/website/                 # shared website content schemas, JSON-schema editor helpers, registry, nav, placeholders, media types
  lib/                         # pure helpers, metadata builders, site config, content defaults/seed source
  styles/tokens.css            # the only place raw design values exist
```

Hard rules:

- Never query the DB outside `src/server/services` — pages, actions, and route handlers
  call services.
- SOR/Testimony admin mutations are Server Functions guarded by `requireAdmin()`; CMS
  actions use the separate `requireCmsUser()` / `requireCmsOwner()` guards (`requireCmsOwner`
  for team management, subscriber data/export and the `contentReady` toggle). Actions
  live next to their feature and delegate to a service. Public pages are read-only.
  Schema-validated public writers are Testimony submissions
  (`features/testimony/actions.ts`), the homepage newsletter
  (`features/church-site/actions.ts`), Gatekeeper registration
  (`features/gatekeeper/actions/registrations.ts`) and retreat forum actions
  (`features/forum/actions.ts`). The newsletter and Testimony/Gatekeeper forms use
  honeypots; forum content writes require the separate encrypted forum session and all
  public writers are rate-limited. Gatekeeper delete/export actions and routes must also
  check `actorCanDeleteOrExport`; hiding UI is never sufficient.
- Website content documents are validated by the shared Zod contracts in
  `src/lib/website/schema.ts` (the JSONB columns are typed from their inferred types);
  never trust raw CMS payloads or write content without parsing. SOR/Testimony tables
  keep using drizzle-zod schemas derived from Drizzle.
- CMS security rules: never link to the CMS from public/admin/Testimony pages, never add
  `CMS_PATH` or `/cms` to `robots.txt` or the sitemap, never remove the proxy noindex /
  no-referrer / no-store headers or CMS layout metadata, and never expose internal `/cms`
  links to the browser (build links from the secret base path passed by the layout).
  Obscurity is defense-in-depth — every CMS page/action must still check the CMS session.
- Reuse `components/ui` primitives and the `useLiveState()` hook; do not fork styles or
  fetch live state ad hoc.
- Design values come from `src/styles/tokens.css` only. Read `design.md` before any UI
  work.

## Cache Components conventions

`cacheComponents: true` is enabled — every route must produce a static shell:

- Cacheable reads: `'use cache'` + `cacheLife(...)` + `cacheTag(...)` in service
  functions (e.g. program list, song lyrics, posts, and `getWebsiteDoc()` tagged with
  `website-content` + `cacheLife("max")`).
- Website CMS pages are request-time: layouts/pages call `await connection()` and set
  `export const instant = false`. Saves/restores call `updateTag("website-content")`
  and `revalidatePath` for every public route (`src/features/cms/actions/content.ts`),
  then warm all public URLs and `/sitemap.xml` via `after()` — no redeploy is needed and
  the next render waits for fresh content instead of serving stale HTML.
- Request-time reads (`cookies()`, `searchParams`, live `live_state` polling data) must
  sit behind `<Suspense>` boundaries or inside `'use cache: private'` helpers; the SOR
  admin and hidden CMS opt out with `instant = false` + `connection()`.
- Mutations call `revalidateTag`/`updateTag` (never revalidate everything), and the
  admin UI uses `refresh()` where a router refresh is enough.
- Live state is a single-row `live_state` table streamed to the audience program
  page over SSE (`/api/live/[eventId]/stream`, fanned out via Postgres
  `LISTEN/NOTIFY` on the `live_state` channel); `/api/live/[eventId]` remains the
  polling fallback. Don't add WebSockets without discussing it first.

## Auth

- SOR/Testimony admin sessions are iron-session encrypted cookies (`SESSION_SECRET`),
  checked by `requireAdmin()`.
- The website CMS has its own session module (`src/server/cms/session.ts`, cookie
  `dlcf_cms_session`, `CMS_SESSION_SECRET`) and its own `cms_users` table. The cookie
  carries only an opaque ID validated against `cms_sessions` with a sliding **2-hour
  inactivity TTL** (`CMS_SESSION_TTL_SECONDS` in `src/lib/cms/constants.ts`): the client
  keep-alive component records real activity at most once a minute, every Server Action
  slides the window, and logout/account disable/password reset revoke sessions. SOR admin
  sessions never grant CMS access and CMS sessions never grant `/admin` access.
  `src/server/cms/guards.ts` exposes `getCurrentCmsUser()`, `requireCmsUser()` and
  `requireCmsOwner()`; CMS login is rate-limited.
- `src/proxy.ts` does optimistic cookie checks for `/admin*` and the secret CMS path,
  rewrites `CMS_PATH` to internal `/cms`, returns 404 for direct `/cms` requests, and
  adds CMS noindex headers. Every server action and route handler re-checks
  authorization itself.

## Instagram posts

Instagram scraping is not allowed. Flow: paste URL → extract shortcode (`lib/instagram.ts`)
→ iframe embed preview in admin → admin uploads the image for the clean projection card.
If `IG_OEMBED_TOKEN` is set, auto-fill thumbnail/caption via the Graph oEmbed API.

## Environment

- `DATABASE_URL` — Postgres connection string (details supplied per deployment)
- `SESSION_SECRET` — iron-session password, ≥ 32 chars
- `NEXT_PUBLIC_APP_URL` — public origin used in QR codes, canonical URLs, sitemap and
  the post-publish static warm-up fetch (must be reachable from the server)
- `PUBLIC_WEBSITE_LIVE` — public website launch switch. `true` serves the full DLCF
  Lugbe site; `false` (or unset in production) rewrites `/` and the marketing pages to
  the main-branch under-construction screen while Gatekeeper, the retreat forum,
  Testimony, admin, APIs and the secret CMS path stay available. Unset defaults to
  live in development. The forum uses a compact header/footer while held; CMS content
  can still be edited and published behind the switch.
- `MEDIA_DIR` — persistent directory for uploaded images (Dokploy volume)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` —
  signed direct uploads for testimony videos (max 2 minutes) and website images
  (`dlcf-website/` folder, JPEG/PNG/WebP/AVIF, ≤ 10 MB). Browser uploads go straight
  to Cloudinary; the server verifies the asset via the Admin API.
- `ADMIN_EMAIL`, `ADMIN_PASSWORD` — used by `yarn db:seed`; the admin account is the
  `superadmin` and can delete/export in the Gatekeeper portal
- `GATEKEEPER_ADMIN_EMAIL`, `GATEKEEPER_ADMIN_PASSWORD`, optional
  `GATEKEEPER_ADMIN_NAME` — dedicated Gatekeeper-only admin account. Signs in at
  `/gatekeeper/login` and can delete/export, but cannot access `/admin`. Disabled when
  email or password is unset.
- `KUDISMS_API_TOKEN`, `KUDISMS_SENDER_ID`, optional `KUDISMS_BASE_URL` (default
  `https://my.kudisms.net/api`), optional `KUDISMS_ROUTE` (`corporate` default or
  `promotional`) — best-effort Gatekeeper participant SMS through KudiSMS. Corporate
  uses `/corporate` and needs a corporate-approved sender ID; promotional uses `/sms`
  with `gateway=2` and a promotional-approved sender ID (DND numbers will not receive
  it). If token/sender are unset, registrations still succeed and are marked
  `not_configured`.
- `GATEKEEPER_PROGRAM_URL` — fixed public HTTPS download link for the retreat programme.
  Shown on the Gatekeeper dashboard and included in participant SMS and email; both
  channels wait until it is set.
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, optional `RESEND_FROM_NAME` (default
  `DLCF Lugbe`), `RESEND_REPLY_TO` (omit for no-reply), `RESEND_BASE_URL` (default
  `https://api.resend.com`), `EMAIL_LOGO_URL` (default
  `<NEXT_PUBLIC_APP_URL>/dlcflogo.jpeg`) — transactional participant email through
  Resend. Requires a verified sending domain/subdomain. If unset, registrations still
  succeed and email is marked `not_configured`.
- `CMS_PATH` — unguessable single URL segment for the hidden CMS (8–64 chars,
  `[A-Za-z0-9_-]`); e.g. `manage-<random-12-chars>`. Unset/invalid disables the CMS.
  Never commit the real value or add it to robots.txt/sitemap.
- `CMS_SESSION_SECRET` — separate iron-session password for CMS cookies, ≥ 32 chars
- `FORUM_SESSION_SECRET` — optional separate iron-session password for forum
  participant cookies, ≥ 32 chars; when unset, a forum-specific key is derived from
  `SESSION_SECRET`
- `CMS_OWNER_NAME`, `CMS_OWNER_EMAIL`, `CMS_OWNER_PASSWORD` — used by `yarn cms:seed`
  to create the first CMS owner (existing owner keeps its current password on re-run)
- `IG_OEMBED_TOKEN` — optional; enables Instagram oEmbed auto-fill

## Deployment

Dokploy (Docker, self-hosted): build with `output: 'standalone'`, run
`yarn db:migrate` as a deploy step, then `yarn cms:seed` once (idempotent — uploads seed
images to Cloudinary, creates the initial CMS owner and seeds missing website content
without overwriting later CMS edits). Set `CMS_PATH`, `CMS_SESSION_SECRET`,
`CMS_OWNER_*`, Cloudinary and existing env vars in the deployment environment; changing
`CMS_PATH` moves the CMS entry URL immediately. Mount a persistent volume at `MEDIA_DIR`
for uploads. `NEXT_PUBLIC_APP_URL` must be set at build time (it is baked into QR codes)
and must be reachable from the server so CMS publishes can warm rebuilt static pages.
Single-instance deployments revalidate in place; if running multiple Next instances,
configure distributed cache tag invalidation (or keep one instance).

