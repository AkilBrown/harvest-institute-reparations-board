# Harvest Institute site

Astro site for the Southern district renovation locales. Most pages stay prerendered. The Vercel adapter is used only so `/api/subscribe`, `/api/unsubscribe`, and `/unsubscribe` can run as serverless functions.

At build time it reads:

- `cities/*/*/city.json`, `README.md`, and `directors.md`
- `frameworks/economic/southern-district-renovation.md` for the coming-next list and portfolio stats
- `board/chair-living-dashboard.md` for the Director status board, GAO range, and verified-chain count
- `board/directors/*.md` for Director file links
- `research/1866-treaty-clauses.md` for the 1907 Dawes Freedmen count
- `developments/*.md` for the developments feed
- city and pilot videos, copied into `public/media` before the build

## Email list storage

Sign-ups use a private Vercel Blob store. Until that store is connected, the form still renders and returns “Sign-ups open soon.” Create the store in the Vercel project `harvest-institute`:

1. Store type: **Blob**
2. Name: `harvest-institute-signups`
3. Access: **Private**
4. Connect it to Production, Preview, and Development
5. Confirm these environment variables exist: `BLOB_READ_WRITE_TOKEN` (and `BLOB_STORE_ID` if Vercel adds it)

Do not put tokens in the repo. Do not send email from this site yet.

## Local build

```bash
cd site
npm install
npm run build
npm run preview
```

## Vercel

See the root [`README.md`](../README.md) for the one-time Import Project settings.
Vercel redeploys on every push to `main`. No cron is required.
