# Harvest Institute site

Static Astro site for the Southern district renovation locales. At build time it reads:

- `cities/*/*/city.json`, `README.md`, and `directors.md`
- `frameworks/economic/southern-district-renovation.md` for the coming-next list
- `board/chair-living-dashboard.md` for the Director status board
- `board/directors/*.md` for Director file links
- city and pilot videos, copied into `public/media` before the build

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
