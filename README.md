# Sound of Revival / DLCF Lugbe

Next.js app hosting the **DLCF Lugbe Region** public website, its hidden content CMS,
the standalone Testimony product, the Gatekeeper retreat portal, and the legacy Sound
of Revival admin.

- Public website: `/`, `/plan-a-visit`, `/about`, `/ministries`, `/messages`, `/events`,
  `/giving`
- Website CMS: served at the secret `CMS_PATH` slug and rewritten internally to `/cms`
  (never indexed or linked)
- Testimony: `/testimony` (admin at `/testimony/admin`)
- Gatekeeper: protected PWA dashboard at `/gatekeeper`, public registration form at
  `/gatekeeper/register`, public ID cards at `/gatekeeper/card/<token>`, and public QR
  verification at `/gatekeeper/verify/<token>`
- Sound of Revival admin: `/admin`

See `design.md` for the visual systems and `AGENTS.md` for architecture rules.

## Local development

```bash
yarn install
cp .env.example .env   # fill in the values below
yarn db:migrate        # apply Drizzle migrations
yarn cms:seed          # upload seed images to Cloudinary + seed CMS owner/content
yarn dev
```

Useful commands:

- `yarn lint`, `yarn build`, `yarn start`
- `yarn build` runs the static verification guard (`scripts/verify-static.ts`) after
  `next build`; `yarn check:static` runs the guard on its own
- `yarn db:generate` — generate a migration from `src/server/db/schema.ts`
- `yarn db:migrate` — apply migrations
- `yarn db:seed` — seed the Sound of Revival event/admin
- `yarn cms:seed` — idempotent website CMS seed: uploads `public/site/*` to Cloudinary
  under `dlcf-website/seed/`, creates the first CMS owner and inserts missing
  `website_content` documents. Existing CMS content is never overwritten.

## Environment

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Postgres connection string (required at build and runtime) |
| `SESSION_SECRET` | iron-session password (≥ 32 chars) for SOR/Testimony admins |
| `NEXT_PUBLIC_APP_URL` | Public origin; set at build time |
| `MEDIA_DIR` | Persistent upload directory for legacy media |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Signed direct uploads for website images (`dlcf-website/` folder) and testimony videos |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Used by `yarn db:seed`; the seeded account is a `superadmin` |
| `GATEKEEPER_ADMIN_EMAIL`, `GATEKEEPER_ADMIN_PASSWORD`, optional `GATEKEEPER_ADMIN_NAME` | Dedicated Gatekeeper-only admin (can delete/export, cannot access `/admin`). Unset disables this login. |
| `KUDISMS_API_TOKEN`, `KUDISMS_SENDER_ID`, optional `KUDISMS_BASE_URL` | Best-effort Gatekeeper welcome SMS through KudiSMS. Unset leaves registrations successful with SMS status `not_configured`. |
| `CMS_PATH` | Secret single-segment URL for the CMS, e.g. `manage-xxxxxxxxxxxx` (8–64 chars, `[A-Za-z0-9_-]`). Unset/invalid disables the CMS. Never commit or list it in robots.txt/sitemap. |
| `CMS_SESSION_SECRET` | Separate iron-session password (≥ 32 chars) for CMS accounts |
| `FORUM_SESSION_SECRET` | Optional iron-session password (≥ 32 chars) for retreat forum participants. When unset, a forum-specific key is derived from `SESSION_SECRET`. |
| `CMS_OWNER_NAME`, `CMS_OWNER_EMAIL`, `CMS_OWNER_PASSWORD` | First CMS owner created by `yarn cms:seed` |
| `IG_OEMBED_TOKEN` | Optional Instagram oEmbed auto-fill |

## Website CMS

After seeding, open `/<CMS_PATH>/login` and sign in with the seeded owner account.
The CMS is intentionally not linked from the public site or `/admin`.

- Separate accounts (`cms_users`, server-side `cms_sessions` + `dlcf_cms_session`
  cookie) and owner/editor roles; sessions expire after **2 hours of inactivity**
  (activity slides the window; logout/disable/password-reset revokes immediately)
- Public pages are prerendered static HTML (`cacheLife("max")`, tag `website-content`);
  save/restore publishes instantly via `updateTag` + `revalidatePath`, then warms every
  public page and `/sitemap.xml` in the background with `after()` — no redeploy/rebuild
  needed. Set `NEXT_PUBLIC_APP_URL` to an origin reachable from the server for warm-up.
- SEO panel per page: search snippet preview, title/description length checks, target
  term coverage (`src/lib/website/seo.ts`) and duplicate metadata warnings
- Structured data (Church, WebPage, Breadcrumb, FAQ, VideoObject), sitemap
  `lastModified`, canonical URLs and Open Graph tags; the whole site stays `noindex`
  until an owner enables `contentReady` in Site settings
- Last 20 revisions per document with restore
- Images upload directly to Cloudinary; media deletion is blocked while an asset is
  referenced by current content or history
- Owners manage Team accounts, subscriber export and the search-indexing switch
  (`contentReady`); editors edit content and media
- All CMS responses send `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet,
  noimageindex`; direct `/cms` requests return 404

## Deployment

Docker/Dokploy using `output: "standalone"`. Deploy steps:

1. Set the environment variables above (use fresh secrets and a new `CMS_PATH` in production).
2. Run `yarn db:migrate`.
3. Run `yarn cms:seed` once to seed the CMS owner/content and upload placeholder images
   to Cloudinary (safe to re-run; existing content/owner passwords are kept).
4. Build and run the standalone server. `NEXT_PUBLIC_APP_URL` must be present at build
   time and reachable from the server so CMS publishes can regenerate static pages.
