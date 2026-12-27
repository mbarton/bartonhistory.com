# Irrecoverable content

Interactive embeds whose original content no longer exists, or may no longer exist, and cannot be recovered from the Markdown URLs alone. Recorded so that plain-link vs. static-reconstruction decisions are made with full information. Original URLs are preserved here where the content was removed from the pages.

| Item | Pages | Status | What is lost | What survives |
|---|---|---|---|---|
| Dipity "Barton family history" timeline | `Timeline.md` | **Gone** — Dipity shut down in 2018 | The interactive timeline itself (events, dates, pins). Its data was not encoded in the URL and is unrecoverable | Only the URLs, preserved below. Both the embed construct and the plain link were removed from `Timeline.md` |
| MapChannels embedded street maps (21 embeds) | 14 pages | **Gone** — MapChannels is a deprecated service | The interactive street-map view | Each URL still encodes latitude, longitude and zoom, so a static map can be reconstructed from another provider. **Decision 2026-12-26:** single pins kept as `:::location` lat/lon directives **without zoom**; no zoom/link follow-up |
| Google My Maps custom maps (16 distinct maps, 33 embeds) | 13 pages | **Recoverable** — all 16 exported as KML to [custom-maps/](custom-maps/) (the legacy `/maps/ms?msid=…` embed format no longer works, but the KML export endpoint still redirects to the current map ID) | Nothing lost — pins, outlines and labels recovered | Original `msid` filenames plus the new `mid` and embed locations in [custom-maps/index.md](custom-maps/index.md) |
| Thornhaugh, Croydon ("the Aunts' home") | `Thornhaugh, Croydon.md` | **Location lost** — the original map embed's coordinates do not correspond to the house: both candidate pins showed as fields in the 1880s–1900s on NLS side-by-side maps (then houses after WWII), while the family documents place the house in use from October 1890 to Christmas 1902 | The house itself is unidentified in the source ("I haven't identified this yet"); only the prose mentions survive. The removed `location` front matter and the two candidate coordinate pairs are preserved below for reference |

## Dipity URLs (removed from `Timeline.md`)

- Embed: `http://www.dipity.com/dbhbarton/Barton-family-history/embed_map?bgcolor=%237a99c1`
- Timeline: `http://www.dipity.com/dbhbarton/Barton-family-history`

## Thornhaugh, Croydon candidate coordinates (removed from front matter)

- Map centre `cp` (originally in front matter): `51.369121, -0.073269`
- Search `where1`/`q` (pushpin was `undefined`): `51.381300, -0.054300`

Both showed as fields in the 1880s–1900s on NLS side-by-side maps, then houses after WWII — neither matches the house in the period covered by the family documents (October 1890 – Christmas 1902).

## Notes

- For all map embeds (Bing, Google, MapChannels), the geographic data (coordinates, zoom) is preserved in the URLs; only the interactive widgets are at risk.
- MapChannels decision (2026-12-26): the 21 embeds were single-location pins; the surviving coordinates are kept as `:::location` lat/lon directives **without zoom** — no zoom-adding or link-conversion follow-up.
- YouTube, Google Books and Internet Archive embeds converted in the same workstream are **not** irrecoverable — the underlying videos, books and page targets all still exist at their canonical URLs.
