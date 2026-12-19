# David Machado — Portfolio

Personal portfolio of David Machado, a full-stack developer and software engineering student in
Medellín, Colombia. The site presents three working projects and a meal-planning concept.
Zentric and Faroo include source links. NegozioApp has a private repository.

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
npm run dev        # local development server
npm run build      # production bundle + route-specific static HTML
npm run preview    # preview the production bundle
npm run typecheck  # tsc --noEmit
npm run lint       # biome check .
npm test           # vitest run
```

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

- `GET /api/github` fetches live contribution data from GitHub and parses per-day counts and streak stats; `GitHubActivityCard` falls back immediately to the synced snapshot (`src/app/data/github-activity.json`), which is also refreshed daily via `.github/workflows/sync-github.yml`.
- `GET /api/spotify` returns currently playing or most recently played track data when these Worker secrets are configured:

```bash
npx wrangler secret put SPOTIFY_CLIENT_ID
npx wrangler secret put SPOTIFY_CLIENT_SECRET
npx wrangler secret put SPOTIFY_REFRESH_TOKEN
```

If Spotify secrets are not configured, `/api/spotify` returns `{ "status": "unavailable", "isPlaying": false }` and the footer widget stays hidden.
