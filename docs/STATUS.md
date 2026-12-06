# STATUS - Portfolio

Read this file first when opening a session. Do not re-ask what is already answered here.
Last updated: 2026-12-03.

## What this is

Personal portfolio of David Machado (`davidmachado.dev`).
Stack: React 18 + TypeScript + Vite 6 + Tailwind CSS 4 + Cloudflare Workers (`src/worker.ts`, `wrangler.jsonc`); vendored `ascii-sharks` MIT renderer; Geist Mono + Inter + Instrument Serif.

Scripts: `dev`, `build`, `preview`, `typecheck`, `lint`, `sync:github`, `test`.

## Current work: Live GitHub & Spotify endpoints + audit fixes

Branch: `main` (local updates pending commit/deploy).

- **GitHub Activity (`src/app/components/GitHubActivityCard.tsx`, `src/app/lib/github-contributions.ts`)**:
  - Updated `src/app/data/github-activity.json` (`496` contributions, `53` weeks, synced `2026-12-03`).
  - Added `<tool-tip>` parsing for per-day counts and derived stats (`longestStreak`, `activeDays`, `busiestDay`).
  - Added daily scheduled workflow `.github/workflows/sync-github.yml` (`cron: "0 6 * * *"`).
  - Added live Cloudflare Worker endpoint `GET /api/github` with static snapshot fallback.
- **Spotify Widget (`src/app/components/SpotifyWidget.tsx`, `src/worker-api.ts`)**:
  - Added `GET /api/spotify` querying Spotify `currently-playing` with fallback to `recently-played?limit=1` (*Now playing* / *Last played*).
  - Graceful hidden fallback when secrets are unset or offline.
- **Footer & Quality fixes**:
  - Replaced thin Unicode `♥` in `BuiltWithLine.tsx` with a solid `fill="currentColor"` SVG heart across `en`/`es`/`pt`.
  - Removed static Umami script tag from `index.html` so `initAnalytics()` respects `navigator.doNotTrack === "1"`.
  - Switched `src/main.tsx` to `hydrateRoot` for prerendered SSR HTML and synchronized post-hydration language preference in `src/app/App.tsx`.
  - Relaxed `RotatingQuote.tsx` box from fixed height to `min-h` to prevent clipping 3-line quotes.
  - Added `/es` and `/es/*` rewrites in `vercel.json`.

## Pending user setup

1. Configure Cloudflare Worker secrets for Spotify when ready:
   `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REFRESH_TOKEN`.
2. Deploy updated Worker (`npx wrangler deploy`) so `/api/github` and `/api/spotify` go live on `davidmachado.dev`.
3. Reconcile email in `scripts/cv-*.html` (`davidmachado.dev07@gmail.com`) vs portfolio (`avidmachado@gmail.com`) if desired.
