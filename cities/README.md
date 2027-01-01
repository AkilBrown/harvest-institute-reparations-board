# Renovation locales

Each renovation locale has its own folder:

```
cities/<state>/<city-slug>/
  README.md       locale data, history, anti-displacement approach, cost range
  directors.md    one note per Director; "Not started" where no locale file exists
  city.json       structured data the website reads at build time
  video/          city video
```

## Published locales

- [`georgia/atlanta-sweet-auburn/`](georgia/atlanta-sweet-auburn/) — Atlanta, GA, Sweet Auburn / Old Fourth Ward (Core)

## Add the next city

1. Copy [`_template/`](_template/) to `cities/<state>/<city-slug>/`.
2. Fill `city.json`, `README.md`, and `directors.md` from the matching row in [`frameworks/economic/southern-district-renovation.md`](../frameworks/economic/southern-district-renovation.md). Numbers must match that table exactly.
3. Put the city video in `video/`.
4. Set `"status": "published"` and a unique `"slug"` in `city.json`. The site builds one page per published city at `/<city-slug>`.

The four-city pilot film lives in [`pilot/`](../pilot/), not inside a single city folder.

Geography stays locked to Mississippi, Alabama, Georgia, Florida, North Carolina, and South Carolina. No Texas.
