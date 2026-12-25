# David Machado — Portfolio

Personal portfolio of David Machado, a full-stack developer and software engineering student in
Medellín, Colombia. The site presents three working projects and a meal-planning concept.
Zentric includes a public source link. Faroo and NegozioApp include demos and case studies.

Live: https://davidmachado.dev/ (ES: https://davidmachado.dev/es)

## Stack

- React 18 + TypeScript
- Vite 6 + Tailwind CSS 4
- Static HTML generation for route-specific SEO metadata
- Vitest for content, mailto, routing, language, SEO, and wheel-scroll logic
- Biome for linting

## Scripts

```bash
npm install
npm run dev                # local development server (bundled GitHub snapshot)
npm run dev -- --mode live # local development server with live /api/github proxy
npm run build      # production bundle + route-specific static HTML
npm run preview    # preview the production bundle
npm run typecheck         # tsc --noEmit
npm run lint              # biome check .
npm test                  # vitest run
npm run test:e2e:github   # GitHub activity calendar checks (needs playwright-cli session)
npm run test:e2e:keyboard # Pond Breakout keyboard navigation checks (needs playwright-cli session)
```

### Browser E2E checks

Both E2E scripts use `playwright-cli` (installed separately; not a project dependency) against an already running local server (for example `npm run dev` on `http://127.0.0.1:5173`). Open a session on `/es` first, then run the scripts:

```bash
playwright-cli open http://127.0.0.1:5173/es
npm run test:e2e:github
npm run test:e2e:keyboard
playwright-cli close
```

- `scripts/github-activity.e2e.js`: checks `/es/about` at `320px`, `375px`, and `1440px` in light and dark themes, recent-vs-full-year expansion without clipping, keyboard traversal (`Tab`, arrows, `Home`, `End`), touch selection, exact unclipped 2/3-digit counts (using a mocked `/api/github` response for boundary values `0`, `77`, `999`, and missing count), and contrast ratios.
- `scripts/pond-breakout-keyboard.e2e.js`: checks on `/es` at `1440px` that Pond Breakout renders visibly on load with its `← → · Espacio` control hint, pressing `Enter` on the projects link navigates to `/es/projects` without hijacking focus, pressing `Enter` on the focused board starts the game and keeps focus, pressing `Space` without a prior click starts without scrolling, pressing `Escape` releases global keyboard capture until the board is refocused, and pressing `ArrowRight` without a prior click starts on a single press.

## Structure

```text
src/app/
  components/   page sections and interaction primitives
  data/         featured project data and its test
  lib/          mailto builder, wheel helpers, and their tests
  i18n.ts       English, Spanish, and Portuguese copy
  seo.ts        route metadata and static HTML transformation
public/         static assets, sitemap, robots, OG image
scripts/        prerender.mjs, plus the CV source used to generate the PDF
```

## Case-study assets

The Faroo case study uses seven local WebP captures in `public/images/faroo/`, referenced from
`src/app/data/projects.ts`. They are committed to this repository and served from the site, not
fetched from `faroo.tech` at request time.

- **Public screens (3):** `faroo-explorar.webp` and `faroo-explorar-grid.webp` are both captures
  of `/explorar`; the second shows the grid scrolled into view. The portfolio URL label for the
  second capture keeps `faroo.tech/explorar#catalogo`, although the Faroo site does not define
  that anchor yet. `faroo-portal.webp` comes from `/portal/consulta`. These routes are available
  without signing in.
- **Owner-authenticated screens (4):** `faroo-dashboard.webp` (`/dashboard`),
  `faroo-contracts.webp` (`/contracts`), `faroo-charges.webp` (`/charges`), and
  `faroo-properties.webp` (`/properties`). These require a signed-in owner to reproduce
  locally, either against a real backend or by starting the Faroo web app with
  `VITE_USE_MOCKS=true`, which serves the project's COP Medellín/Bogotá fixture data.

## Content policy

- Every project states where its evidence lives: a public repository or a private case
  study available on request.
- The contact form opens a prefilled email draft. It never claims a message was sent,
  because the static site cannot observe delivery.
- Stack and metric claims are limited to what the linked repository or the client can
  back up.

## Deploy

The site is a Vite SPA + SSR prerender deployed on Cloudflare Workers (`wrangler.jsonc`, `src/worker.ts`) for `davidmachado.dev`.
`npm run build` generates full-HTML SSR documents for both English (`/`, `/projects`, ...) and Spanish (`/es`, `/es/projects`, ...) with `hreflang` alternates and a bilingual `sitemap.xml`.
Set `VITE_SITE_URL` when the public origin differs from `https://davidmachado.dev`.

### Live API endpoints (`/api/github` & `/api/spotify`)

- `GET /api/github` fetches live contribution data from GitHub and parses per-day counts and streak stats; `GitHubActivityCard` falls back immediately to the synced snapshot (`src/app/data/github-activity.json`), which is also refreshed daily via `.github/workflows/sync-github.yml`. On local dev, `/api/github` is opt-in via `npm run dev -- --mode live`.
- `GET /api/spotify` returns currently playing or most recently played track data when these Worker secrets are configured:

```bash
npx wrangler secret put SPOTIFY_CLIENT_ID
npx wrangler secret put SPOTIFY_CLIENT_SECRET
npx wrangler secret put SPOTIFY_REFRESH_TOKEN
```

If Spotify secrets are not configured, `/api/spotify` returns `{ "status": "unavailable", "isPlaying": false }` and the footer widget stays hidden.

### Zentric case-study wake-up

Opening `/projects/zentric` calls `warmZentric()` once from `ProjectPage`. The helper sends a
single anonymous `GET https://zentric.me/health` with `mode: "no-cors"`,
`credentials: "omit"`, `referrerPolicy: "no-referrer"`, and `cache: "no-store"`, then discards
the result. The request is fire-and-forget, is skipped during server rendering, and ignores
repeated calls, so the external demo can begin waking up without blocking or gating the case
study if it is asleep or offline.
