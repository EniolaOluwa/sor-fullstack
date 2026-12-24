# Sound of Revival — Design System

Design language for the Baze University Chapel event companion app ("Sound of Revival",
Thanksgiving Service concert), plus the DLCF Lugbe public website (§4.4) and standalone
Testimony product (§4.5). This document is the single source of truth for visual design.
Implementation tokens live in `src/styles/tokens.css` and must mirror this file.
**No raw color, size, or timing values belong anywhere else in the codebase.**

---

## 1. Brand foundation

The identity is derived from the event flyer: a deep navy wordmark, gold script, burgundy
and red accents, over a warm amber/cream glow with piano and harp motifs.

### 1.1 Palette

| Token | Hex | Role |
| --- | --- | --- |
| `--color-navy-900` | `#0B1B45` | Display surface background, deep contrast |
| `--color-navy-800` | `#12275A` | Primary brand navy (wordmark, headings) |
| `--color-navy-700` | `#1B3A7A` | Primary hover, gradient partner |
| `--color-royal-600` | `#2A5BD7` | Links, informational highlights |
| `--color-gold-600` | `#A8861D` | Deep gold (borders, pressed states) |
| `--color-gold-500` | `#C9A227` | Primary accent (script wordmark, current state, focus) |
| `--color-gold-400` | `#E3C558` | Highlight gold, small text on dark |
| `--color-burgundy-700` | `#7B1E3B` | Secondary accent (ceremony, "Thanksgiving" tone) |
| `--color-red-600` | `#C1272D` | Urgent accent (times, dates, alerts) |
| `--color-cream-50` | `#FBF6EA` | Audience page background |
| `--color-cream-100` | `#F7F1E4` | Admin page background, card tint |
| `--color-amber-200` | `#F6D9A0` | Glow / wash on display surface |
| `--color-ink-900` | `#1A1610` | Body text on light surfaces |
| `--color-ink-500` | `#6B6355` | Muted text on light surfaces |

Semantic aliases (used in components, never the raw scale):

| Token | Maps to | Role |
| --- | --- | --- |
| `--color-bg` | cream-50 / navy-900 (per surface) | Page background |
| `--color-surface` | white / navy-800 | Cards, panels |
| `--color-text` | ink-900 / cream-50 | Primary text |
| `--color-text-muted` | ink-500 / gold-400 | Secondary text |
| `--color-accent` | gold-500 | Highlight, current state |
| `--color-primary` | navy-800 | Primary actions |
| `--color-danger` | red-600 | Destructive, live warnings |
| `--color-success` | `#2E7D4F` | Confirmed states |
| `--color-focus` | gold-500 (gold-400 on dark, dclm-500 on the public site, white in capture/testimony admin) | Focus ring |

### 1.2 Contrast rules

- Navy 800 on cream 50, and cream 50 on navy 800: AA+ at all sizes — the default pairing.
- Gold 500 on navy 900: AA for large text only; use gold 400 for small text on dark.
- **Never** place white text on gold — pair gold backgrounds with navy 900 text.
- Burgundy 700 and red 600 are for accents on cream/white; do not stack them.

### 1.3 Gradients & glow

- `--gradient-hero`: radial amber glow fading to cream — audience hero and display idle.
- `--gradient-navy`: navy 800 → navy 700 — primary buttons and admin headers.
- `--glow-gold`: soft gold outer glow — current program item, projected QR frame.

---

## 2. Typography

| Role | Family | Usage |
| --- | --- | --- |
| Display | **Geist Sans** (semibold) | Event titles, section headings, projection headlines |
| UI / body | **Geist Sans** | All interface text, landing page, audience reading text |
| Mono | **Geist Mono** | Slugs, QR codes, IDs, admin metadata |

Geist Sans and Geist Mono are the only typefaces used by the SOR surfaces, Admin and
the Testimony admin. The DLCF Lugbe public website and the public Testimony page add
**Montserrat** (variable, loaded via `next/font`) for display headings, navigation and
buttons; body copy stays Geist Sans. No serif or script webfont faces are used anywhere.

### 2.1 Type scale (audience & admin)

| Token | Size / line-height | Use |
| --- | --- | --- |
| `--text-xs` | 0.75rem / 1.4 | Metadata, badges |
| `--text-sm` | 0.875rem / 1.5 | Labels, table cells |
| `--text-base` | 1rem / 1.6 | Body |
| `--text-lg` | 1.125rem / 1.6 | Lead paragraphs |
| `--text-xl` | 1.25rem / 1.4 | Card titles |
| `--text-2xl` | 1.5rem / 1.3 | Section headings |
| `--text-3xl` | 1.875rem / 1.2 | Page titles |
| `--text-5xl` | 3rem / 1.1 | Hero titles |

### 2.2 Projection scale (display surface)

Fluid with `clamp()`, tested at 1080p and 4K. Minimums are non-negotiable — the back row
must read every word.

| Token | Value | Use |
| --- | --- | --- |
| `--display-title` | `clamp(3rem, 8vw, 9rem)` | Idle wordmark, section announcements |
| `--display-heading` | `clamp(2rem, 5vw, 5rem)` | Program item titles, song titles |
| `--display-body` | `clamp(1.5rem, 3vw, 3rem)` | Program descriptions |
| `--display-lyric` | `clamp(2rem, 4.5vw, 4.5rem)` | Song lyrics |
| `--display-meta` | `clamp(1.25rem, 2vw, 2rem)` | QR captions, footers |

Letter-spacing: display headings `-0.01em`; small caps labels `0.08em` uppercase.

---

## 3. Tokens

### 3.1 Spacing — 4px base

`--space-1: 4px` · `2: 8` · `3: 12` · `4: 16` · `5: 20` · `6: 24` · `8: 32` · `10: 40`
· `12: 48` · `16: 64` · `20: 80` · `24: 96`

### 3.2 Radii

`--radius-sm: 6px` · `--radius-md: 10px` · `--radius-lg: 16px` · `--radius-xl: 24px`
· `--radius-pill: 999px`

### 3.3 Shadows

- `--shadow-card`: `0 1px 2px rgb(11 27 69 / 0.06), 0 4px 12px rgb(11 27 69 / 0.08)`
- `--shadow-lifted`: `0 8px 30px rgb(11 27 69 / 0.16)`
- `--shadow-glow-gold`: `0 0 0 3px rgb(201 162 39 / 0.35), 0 0 24px rgb(201 162 39 / 0.25)`

### 3.4 Motion

- Durations: `--dur-fast: 150ms` · `--dur-base: 200ms` · `--dur-slow: 300ms`
- Easing: `--ease-standard: cubic-bezier(0.2, 0, 0, 1)`; exit fades use `--ease-exit`.
- The display and testimony surfaces animate meaningfully (crossfades, entrance
  reveals, record states). Admin and audience stay near-static.
- All motion respects `prefers-reduced-motion: reduce` by collapsing to opacity-only.

### 3.5 Z-index

`--z-base: 0` · `--z-sticky: 10` · `--z-overlay: 100` · `--z-toast: 1000`

---

## 4. Surfaces

### 4.1 Audience (phones, anonymous)

- Background cream 50, text ink 900; max content width `640px`, centered.
- Hero: flyer-inspired composition — navy wordmark, gold event name, date/venue meta
  in red 600 / navy 800; `--gradient-hero` wash behind.
- Reading-first: lyrics and program text use `--text-lg`+; tap targets ≥ 44px.
- Quiet chrome: no app bar noise; sticky mini-header only when scrolled (program, lyrics).

### 4.2 Admin (desktop-first, dense)

- Background cream 100; surface white cards on `--shadow-card`.
- Max content width `1200px`; 12-column grid, sidebar nav on ≥ 1024px.
- Utilitarian density: `--text-sm` for tables, `--text-base` for forms.
- Every destructive action requires a confirm step; every mutation shows pending state.
- Live controls (set current item, project post/song) are visually gold-accented and
  always visible from the dashboard.

### 4.3 Display / projection (16:9 fullscreen)

- Navy 900 background with `--gradient-hero` glow and subtle harp/piano motif (optional,
  decorative only, ≥ 8% opacity behind content).
- 5% safe-area padding on all sides; nothing critical within the outer 5%.
- No interactive chrome, no scrollbars; one mode on screen at a time:
  `idle` · `program` · `post` · `song` · `qr`.
- Mode transitions crossfade `--dur-slow`; text never animates word-by-word.
- QR codes on display: minimum 30vh square, gold frame (`--glow-gold`), caption in
  `--display-meta`.

### 4.4 DLCF Lugbe public website (DCLM blue, photo-led)

The public website is a full-length, photo-led church site (`/`) plus six static subpages
(`/plan-a-visit`, `/about`, `/ministries`, `/messages`, `/events`, `/giving`). The
homepage's section rhythm and interactions follow Mercy Church NW: transparent-to-solid
header, full-bleed hero, scrolling ticker, visit details and photo strip, latest-message
facade, invitation collage, dark events band, three ministry cards, newsletter panel and
deep footer. The theme is DCLM blue rather than Mercy's red and cream. Tokens are scoped
to `data-surface="dlcf-site"` in `tokens.css`; this system is intentionally separate from
the Testimony admin surface `data-surface="testimony"` (§4.5).

**Palette**

| Token | Hex | Role |
| --- | --- | --- |
| `--color-dclm-50` | `#F0F7FE` | Pale section tint, icon chips |
| `--color-dclm-100` | `#DDEEFC` | Washes, success text on dark |
| `--color-dclm-200` | `#B8DCF8` | Soft text/dividers on dark surfaces |
| `--color-dclm-300` | `#8AC5F2` | Eyebrows and focus on dark surfaces |
| `--color-dclm-400` | `#5BAAEB` | Decorative highlights, bullets |
| `--color-dclm-500` | `#338FE0` | DCLM's exact primary blue — large accents, ticker, graphics |
| `--color-dclm-600` | `#1D72C2` | Accessible action blue — CTAs, links, form focus |
| `--color-dclm-700` | `#165B9C` | Hover and pressed states |
| `--color-dclm-900` | `#0B2A4A` | Deep panels, events band |
| `--color-dclm-950` | `#071B30` | Hero scrim, footer, body ink |
| `--color-mist-50` | `#F5F9FD` | Cool off-white page background |
| `--color-surface` | `#FFFFFF` | Cards, ticker, light panels |
| `--color-text-muted` | `#4F6274` | Secondary copy on light surfaces |
| `--color-danger` | `#B42318` | Validation errors only — never brand decoration |

**Contrast rules**

- `#338FE0` on white is 3.42:1: use it only for large display text (≥ 24px regular or
  ≥ 18.66px bold) and non-text accents. Never set body copy or small button labels in it.
- `#1D72C2` carries interactive blue: white on it (and it on white) is 4.95:1 at any size.
- On deep navy, use white or `dclm-200`/`dclm-300`; focus rings switch to `dclm-300`.
- DCLM red is not part of the site theme. Red appears only for form-error text (using
  `--site-danger-on-dark` over the blue newsletter panel).

**Typography**

- Montserrat (`--font-display`) for uppercase display headings, nav labels, eyebrow
  labels and buttons; mix 800 bold and 300 light phrases in a single statement.
- Geist Sans (`--font-sans`) for paragraphs, form fields and footer metadata. Geist Mono
  is reserved for admin metadata and is not used on this surface.
- Fluid display sizes live in `--site-display-xl/lg/md`; body leads use `--site-lead`.
  Display tracking is tight (`--site-tracking-display: -0.03em`), small caps labels use
  `--site-tracking-label: 0.18em`.

**Layout, shape and colour rhythm**

- Content width `--site-max: 1440px`, gutters `--site-gutter: clamp(1.25rem, 4vw, 4rem)`
  and section padding `--site-section-y: clamp(4.5rem, 9vw, 8rem)`.
- Alternate white, mist, pale-blue, deep-navy and white sections: hero (navy photo) →
  ticker (white) → visit (mist) → messages (pale blue) → invitation (white) → events
  (navy gradient) → ministries (mist) → newsletter panel (blue gradient on white) →
  footer (navy).
- Media radii are 24–36px (`--site-radius-card/media/panel`), with an arched top crop in
  the visit strip. Card and panel shadows use blue-navy tints, never pure black.
- Actions are pill CTAs with a paired circular arrow. The header and dark bands use solid
  blue/white pills; secondary actions use outlined or inline variants.

**Subpage system**

- Every subpage opens on a compact dark `PageHero` so the shared transparent header
  behaves exactly as it does on the homepage. Photo-backed heroes reuse a scrim; the
  Messages and Giving heroes use the navy gradient with concentric decorative rings
  instead of a photo. Hero height is `--site-page-hero-min-h` (mobile:
  `--site-page-hero-min-h-mobile`).
- Shared subpage primitives live in `features/church-site/pages/subpage.module.css`:
  white / mist / pale-blue / navy sections, container, eyebrow, two-tone display title and
  body lead. Each page ends with a `PageCta` navy panel: one white pill primary action and
  one `inlineLight` secondary action.
- **Forum** — a Reddit-inspired community layout inside the same site shell and DCLM
  tokens: compact navy masthead, three-column desktop grid (topic rail, conversation feed,
  information rail), circular topic avatars, underline sort tabs and compact thread cards.
  Tablets drop the right rail; phones use a single column with horizontal topic chips.
  Forum surfaces never use Reddit colours or branding.
- Page compositions:
  - **Plan a Visit** — three numbered expect cards, shared `VisitDetailsCard`, and a
    sticky heading beside the native-disclosure `FaqList`.
  - **About** — split narrative with badge-overlaid photo, four value cards, and a split
    “Part of something bigger” section linking to DCLM.
  - **Ministries** — intro header, alternating spotlight rows anchored at
    `#prayer-rain`, `#push-sunday`, and `#testimony` with scroll margins, then three
    resource cards.
  - **Messages** — featured `VideoFacade`, an archive grid that renders only when
    entries exist, and three DCLM teaching resource cards.
  - **Events** — two recurring-gathering cards with meta rows, an upcoming-event list
    that falls back to a designed empty state with social/visit actions.
  - **Giving** — three ways-to-give cards, a scripture pull-quote card, and a contact
    help panel. Bank details stay bracketed placeholders until confirmed.
- Header active states use path matching: current top-level links get
  `aria-current="page"` plus a 2px underline; active dropdown groups highlight their
  button; active dropdown/mobile items get a tinted or blue label. Internal links use
  Next `<Link>`; only genuine external destinations open in a new tab.
- Page copy lives in `src/lib/church-pages.ts`; metadata and WebPage/BreadcrumbList
  structured data are built by `src/lib/church-metadata.ts`, applying the same canonical,
  Open Graph and `contentReady` noindex guard to every page. `messages.archive.items` and
  `events.upcoming.items` start empty — their grids appear once real entries are added.
  Never invent sermons, events, leaders or bank details.

**Gatekeeper portal**

The retreat registration portal at `/gatekeeper` shares this DLCF Lugbe website
surface — not the SOR admin system. Its route tree is wrapped in
`data-surface="dlcf-site"` and loads the same Montserrat face: public registration,
login, ID-card download and QR-verification pages use the photo-led hero → white
overlapping panel rhythm and DCLM-blue pill CTAs; the public registration page shows
the retreat flyer uncropped in a website media frame above the white form panel and
does not expose a sign-in link. Participant-facing registration, ID-card download and
verification pages use DLCF Lugbe / retreat wording only; “Gatekeeper” is reserved for
admin URLs, login, dashboard and scanner. `/gatekeeper/register/qr` is a public,
static, projection-ready DLCF display with a large QR code pointing at the registration
form. The protected dashboard PWA keeps a dense utility layout beside a website-style
DCLM sidebar (with a compact mobile header and app tab bar). Its overview is a
responsive bento grid: a four-card KPI strip (total registered, registered today,
arrivals today and an animated female-share gauge), an animated daily-activity area
chart with Registrations / Arrivals tabs, fellowship-group bars, Bible-study columns
and a two-lane participant-notifications card. Chart reveals use `--site-dur-reveal`
and collapse under `prefers-reduced-motion`; charts expose text summaries and keyboard
data navigation.
Gatekeeper uses the DLCF logo/wordmark with “Gatekeeper” as a product label, but does
not mount the public `SiteHeader`/`SiteFooter` inside the portal. Its ID cards use the
DCLM-950/900 dark band, DCLM-500 accent and a white QR tile. Do not style Gatekeeper
with SOR navy/gold/cream tokens, SOR `Button`/`Badge`, or non-website fonts. The
dashboard overview covers registered-per-day and newcomers-per-day activity, female
percentage, fellowship-group distribution, Bible-study-group distribution, the fixed
programme download button and the five newest registrations with both SMS and email
status badges. The assignment-SMS and assignment-email panels sit side by side inside
one notifications card as independent lanes, each with its own progress, readiness
warning, delivery counts, send/retry action and status message. Participant email
templates use MJML with DLCF Lugbe blue styling and the DLCF logo; invitees get a
distinct invited-guest template and SMS that still include their Bible Study Group. The mobile tab bar
adds a scanner at `/gatekeeper/scan`: the QR is decoded on-device from camera frames or
a chosen photo, and only the QR token is validated server-side against the database —
images are never uploaded or saved.

**Motion and interaction**

- Header is transparent over the hero and switches to translucent white with blur after
  32px of scroll; the open mobile menu is opaque (backdrop-filter would otherwise become
  the containing block for its fixed panel).
- The ticker loops continuously; section blocks reveal on scroll only when they begin
  below the fold; cards lift and zoom their imagery on hover; the video poster is
  click-to-play.
- All reveals, ticker motion and hover transforms collapse under
  `prefers-reduced-motion: reduce`; content is visible without JavaScript.

**Content, imagery and forms**

- Homepage copy, links, placeholder facts and image paths live in
  `src/lib/church-site.ts`; subpage content lives in `src/lib/church-pages.ts`. Unknown
  church facts are square-bracket placeholders (`[Add ...]`). While `contentReady` is
  false every public page emits `noindex` and omits unverified details from structured
  data.
- Photography is self-hosted in `public/site/` with credits in `public/site/CREDITS.md`.
  Current files are licensed stock placeholders, not photos of DLCF Lugbe — replace them
  with real church photography before launch.
- Newsletter signups post to the `newsletter_subscribers` table through
  `src/server/services/newsletter.ts`. Only the normalized email and timestamp are
  stored. The public server action is the documented exception to admin-only mutations
  and is protected by a honeypot, a timing trap, validation and the in-memory IP limiter.

### 4.5 DLCF Lugbe Testimony (standalone product; public page matches the website)

The standalone **Testimony** product lives at `/testimony` (admin at
`/testimony/admin`). It keeps its own tables, actions, visit beacon
(`/api/testimony/visit`) and admin workspace. The public page shares the DLCF Lugbe
public website design system (`design.md` §4.4) through `PublicSiteShell`: the
`data-surface="dlcf-site"` tokens, Montserrat display type, the site header/footer,
`PageHero`, `Reveal` and `PageCta`. It follows the website's photo-hero → mist-section
→ navy-CTA rhythm, with the composer in a white `--site-radius-panel` card and DCLM
blue pill actions.

- **Public composer:** write/record choice cards are public-site cards with DCLM-blue
  icon chips and arrow pills; fields, selects, textareas, secondary buttons, errors,
  success states and recorder controls use `dlcf-site` tokens (`--font-display`,
  `--site-shadow-card`, `--site-radius-*`, `--color-dclm-*`). Motion uses
  `--site-dur-reveal`, `--dur-base` and `--site-ease-out`; focus uses the site blue
  focus ring.
- **Capture view:** recording runs in an **immersive full-screen capture view**
  (`data-surface="testimony-capture"` dark scope) with DCLM-blue progress accents,
  a 2:00 hard stop and pause/resume. Review keeps the video full-screen with a light
  site-styled bottom sheet (`data-surface="dlcf-site"`) for name + save, plus a
  native-camera fallback (`capture` input); the view exits full-screen after
  submission.
- **Admin workspace (separate monochrome surface):** `/testimony/admin` retains its
  quiet, isolated light black-and-white editorial system on `data-surface="testimony"`
  — pure white `#FFF`, near-black `#101014`, muted `#5B5F66`, Geist Sans, ink buttons
  and ink active nav pills. It shares only the admin session/login and keeps its own
  chrome, colour tokens, analytics and tables separate from the public website and the
  SOR surfaces. Programs (e.g. Sunday Service) are managed from the dashboard; the
  public form requires selecting one of the active programs.

### 4.6 Website CMS (internal editorial workspace, not indexed)

A hidden, separate editorial product for maintaining the DLCF Lugbe website content.
Tokens are scoped to `data-surface="cms"`. It shares no auth, cookie, chrome or design
system with the public website, SOR admin or Testimony.

- **Palette:** canvas `#F2F5F9`, white cards, ink `#111827`, muted `#5B6779`, hairlines
  `rgb(17 24 39 / 0.1)`. Fixed sidebar uses `--color-dclm-950` with
  `--cms-sidebar-active` DCLM blue; primary actions use `--color-primary` (DCLM 700).
  Success/danger/warning use soft tinted badges. Focus ring `#338FE0`.
- **Typography:** Geist Sans only (no Montserrat) — page titles `--text-3xl` 600,
  section titles `--text-lg` 600, dense body/meta at `--text-sm` / `--text-xs`,
  monospace only for Cloudinary IDs.
- **Layout:** fixed `--cms-sidebar-width: 256px` dark sidebar with grouped navigation
  (Overview, Content, Manage) and a 1120px content rail on the canvas. Below 960px the
  sidebar becomes a static top bar with wrapping navigation. Cards use 16px radius and
  `--cms-shadow-card`; the media picker uses `--cms-shadow-modal`.
- **Editors:** schema-driven forms render each document's top-level properties as
  section cards. Short fields flow in an auto-fit grid; long text, nested objects,
  arrays, booleans and images span full width. Array items are cards with title,
  reorder arrows and remove controls constrained by schema min/max; nullable objects and
  images have an explicit Add/Remove affordance. Image fields show a preview, required
  alt text, an advanced URL input and a picker/upload modal. A sticky save bar carries
  the `Save & publish` action, discard, validation summary and live/conflict notices.
- **SEO panel:** above the form, each page shows a search-result snippet preview, title
  (30–60 char) and description (120–160 char) counters, target search terms with
  found/missing states (`src/lib/website/seo.ts`) and duplicate title/description
  warnings compared with the other pages.
- **Media:** uploads go directly to Cloudinary (`dlcf-website/` folder) via short-lived
  server signatures; the server verifies the resource through the Admin API before
  recording it in `website_media`. Deletion is blocked while the public ID is referenced
  by live content or a stored revision.
- **Security and indexing:** the CMS is never indexed or advertised. A secret
  `CMS_PATH` URL is rewritten internally by `src/proxy.ts`; direct internal `/cms`
  requests return 404. Every CMS response sends `X-Robots-Tag: noindex, nofollow,
  noarchive, nosnippet, noimageindex`, `Referrer-Policy: no-referrer` and no-store
  caching; root metadata adds `robots: noindex, nofollow, nocache`. It is excluded from
  the sitemap, `robots.txt`, structured data and every public/admin link. Real
  authentication is a separate `cms_users` table and `dlcf_cms_session` cookie with a
  dedicated `CMS_SESSION_SECRET`, rate-limited login and owner/editor roles — obscurity
  is defense-in-depth, not the security boundary. Sessions are server-side rows in
  `cms_sessions` with a sliding **2-hour inactivity expiry**: real editor activity
  refreshes the session at most once a minute (and records the final activity via a
  trailing heartbeat), every Server Action slides the window, and the open tab redirects
  to login at expiry. Sign-out, disabling an account and password resets revoke
  sessions immediately.

---

## 5. Components

| Component | Spec summary |
| --- | --- |
| `Button` | Variants: primary (navy gradient, cream text), secondary (outline navy), ghost, danger (red). Sizes sm/md/lg. Focus: 2px gold ring, 2px offset. |
| `Card` | White surface, `--radius-lg`, `--shadow-card`, `--space-6` padding. Optional gold top rule for event-branded cards. |
| `Badge` | Pill, uppercase `--text-xs`, letterspaced. Tones: neutral, gold, burgundy, red, success. |
| `ProgramItem` | Three states. **Upcoming**: navy 800 title, muted meta. **Current**: gold left rule 4px, `--glow-gold`, bold title, "Now" badge. **Done**: muted text, check icon, 70% opacity. State is conveyed by icon + label, never color alone. |
| `SongCard` | Title, key/author meta, small QR thumbnail, "Sing along" affordance. |
| `LyricBlock` | Verse/chorus/bridge sections. Chorus indented with gold left rule and label. Line spacing 1.8 on audience, 1.6 on display. |
| `PostCard` | Media frame at 4:5 (gallery) or 16:9 (projection), object-fit cover, caption below, event wordmark footer. One component serves both surfaces via `variant` prop. |
| `QrCard` | White card, QR at ≥ 256px, song title, "Scan to sing along". Print variant: pure black on white, no shadows. |
| `Field` | Label above, input `--radius-md`, navy 800 focus ring. Error text red 600 with icon. |
| `EmptyState` | Centered, display headline, muted body, single action. Used by all list pages. |
| `Table` | Admin only. Sticky header, zebra tint cream 100, row actions right-aligned. |
| `CtaLink` | DLCF public website action. A pill label paired with a circular arrow. Tones: solid blue, white (dark bands), outline, inline link. `#1D72C2` action fill, blue-tinted shadow, arrow nudges on hover. |
| `VideoFacade` | 16:9 poster with badge, centred play disc and title. With a YouTube id, click swaps in a `youtube-nocookie` iframe; without one it links to the configured message destination. |
| `NewsletterForm` | Pill email field on a white/blue panel. Controlled input keeps the address on error and clears on success; pending spinner, `aria-live` status, honeypot + timing field. |
| `PublicSiteShell` | Shared public chrome: loads CMS site settings, Montserrat variable, DCLF `dlcf-site` surface, skip link, `SiteHeader` and `SiteFooter`. Used by the church pages and `/testimony`. |
| `SiteHeader` | Fixed header, transparent over the hero and white after 32px. Desktop dropdown groups + pill CTA; mobile header CTA + full-height opaque drawer. Active page gets `aria-current="page"` and an underline; active groups highlight their button and child links. |
| `PageHero` | Compact dark subpage hero (`id="top"`): photo with scrim or navy gradient with concentric rings, eyebrow, two-tone uppercase h1 and lead. Gives the fixed header a dark surface on every route. |
| `PageCta` | Reusable closing navy-gradient panel. One primary `light` pill + optional `inlineLight` secondary action, with glow and ring decoration. |
| `FaqList` | Native `<details name="page-faq">` disclosures; first question open by default, plus icon rotates to an × when open. No client JavaScript. |
| `VisitDetailsCard` | Shared white time/location card with icon chips, placeholder styling and Google/Apple Maps pills. Used on the homepage and Plan a Visit. |
| `CmsShell` | Dark fixed sidebar for the hidden website CMS with grouped links built from the secret base path, owner-only Team/Subscribers links, account link, view-site link and sign out. |
| `DocumentEditor` | Generic schema-driven content editor: section cards, `ObjectFields` / `Field` recursion, nullable Add/Remove, array reorder/remove/add, sticky save bar with dirty, validation and conflict states. |
| `SeoPanel` | Per-page SEO/AEO guidance card: snippet preview, title/description length badges, keyword checklist and duplicate metadata notice. |
| `MediaPicker` | Modal image picker with search, signed Cloudinary upload, library grid and selection callback; opened from `ImageField`. |
| `CmsSessionKeepAlive` | Invisible CMS client monitor that sends throttled activity heartbeats, refreshes the sliding session cookie and redirects to login at expiry. |

---

## 6. Accessibility

- WCAG AA minimum everywhere; AAA for lyric text on the display surface.
- Focus-visible: 2px gold 500 ring with 2px offset on light; gold 400 on dark.
- State never relies on color alone (program items, form errors, live indicators).
- `prefers-reduced-motion` collapses all transitions to simple opacity.
- Display surface uses no text below `--display-meta`; audience body text ≥ 16px.
- DLCF public website: `#338FE0` is for large text and graphics only; interactive text
  and small labels use `#1D72C2` or deeper. Focus rings are `#338FE0` on light surfaces
  and `#8AC5F2` on navy. Ticker copy is decorative (`aria-hidden`), and newsletter status
  messages are announced through a polite live region. Subpage navigation marks the
  current page with `aria-current`; the FAQ uses native disclosures so keyboard users get
  standard expand/collapse behaviour.
- Website CMS: every form control has a visible label, field errors use `role="alert"`
  and `aria-invalid`, the image picker is a labelled `role="dialog"` with `aria-modal`
  and Escape support, and destructive buttons (delete image, restore revision, discard)
  require confirmation. The CMS is an internal tool and is never indexed.

---

## 7. Implementation notes

- Tokens live in `src/styles/tokens.css`, imported by `globals.css`; consumed as CSS
  custom properties inside CSS Modules (`*.module.css`, colocated with components).
- Component variants are implemented once (prop-driven), reused across all SOR
  surfaces — audience, admin, and display — per the DRY architecture in `AGENTS.md`.
  The DLCF public website and Testimony keep their own isolated component sets
  (`src/features/church-site/` and `src/features/testimony/`); the public Testimony page
  composes `PublicSiteShell`, `PageHero` and `PageCta` from the church-site features
  while its admin stays on the standalone `testimony` monochrome surface. The website
  CMS lives in `src/features/cms/` and is reachable only through the secret `CMS_PATH`
  rewrite.
- Website content is stored as JSONB documents in `website_content`, validated by the
  shared Zod contracts in `src/lib/website/schema.ts`. Code defaults in
  `src/lib/church-site.ts` / `src/lib/church-pages.ts` seed the CMS via
  `yarn cms:seed` (which also uploads `public/site/*` to Cloudinary under
  `dlcf-website/seed/`) and remain the fallback if a document is missing. Website images
  live in `website_media` (Cloudinary public IDs + URLs); the logo stays a static asset.
- Public website pages are fully static (`cacheLife("max")` + `website-content` tag;
  verified by `scripts/verify-static.ts` in `yarn build`). Publishing in the CMS calls
  `updateTag` + `revalidatePath` for every public route and warms the pages and sitemap
  in the background via `after()`, so edits go live within seconds without a rebuild.
  `contentReady` stays `false` while `[Add …]` placeholders remain, keeping the whole
  public site `noindex, nofollow`.
- Brand assets are limited to the DLCF Lugbe logo (`public/dlcflogo.jpeg`), the event
  flyer (`public/`), and the placeholder public-website photography (`public/site/`,
  credited in `public/site/CREDITS.md`). Everything else is type, tokens, and CSS
  gradients.
- Print styles (QR sheet, program) are part of the design: no shadows, black on white,
  page-break rules between QR cards.
