# Irrecoverable content

Interactive embeds whose original content no longer exists, or may no longer exist, and cannot be recovered from the Markdown URLs alone. Recorded so that plain-link vs. static-reconstruction decisions are made with full information. Original URLs are preserved here where the content was removed from the pages.

| Item | Pages | Status | What is lost | What survives |
|---|---|---|---|---|
| Dipity "Barton family history" timeline | `Timeline.md` | **Gone** — Dipity shut down in 2018 | The interactive timeline itself (events, dates, pins). Its data was not encoded in the URL and is unrecoverable | Only the URLs, preserved below. Both the embed construct and the plain link were removed from `Timeline.md` |
| MapChannels embedded street maps (21 embeds) | 14 pages | **Gone** — MapChannels is a deprecated service | The interactive street-map view | Each URL still encodes latitude, longitude and zoom, so a static map can be reconstructed from another provider |
| Google My Maps custom maps (16 distinct maps, 33 embeds) | 13 pages | **Possibly gone** — the legacy `/maps/ms?msid=…` embed format no longer works; the custom maps may still exist on Google My Maps | The pins, outlines and labels, which live only on Google's servers and are not encoded in the URLs | The map IDs (`msid`), still present in `markdown/*.md` and inventoried in [EMBED-REVIEW.md](EMBED-REVIEW.md). Recovery is possible by trying `https://www.google.com/maps/d/viewer?mid=<id>` for each map |

## Dipity URLs (removed from `Timeline.md`)

- Embed: `http://www.dipity.com/dbhbarton/Barton-family-history/embed_map?bgcolor=%237a99c1`
- Timeline: `http://www.dipity.com/dbhbarton/Barton-family-history`

## Notes

- For all map embeds (Bing, Google, MapChannels), the geographic data (coordinates, zoom) is preserved in the URLs; only the interactive widgets are at risk.
- YouTube, Google Books and Internet Archive embeds converted in the same workstream are **not** irrecoverable — the underlying videos, books and page targets all still exist at their canonical URLs.
