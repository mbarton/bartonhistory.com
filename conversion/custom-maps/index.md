# Custom maps (Google My Maps) — recovered KML

Each file is named after the original `msid` from the embed URL (`maps.google.(co.uk|com)/maps/ms?msa=0&msid=<msid>`). The KML was exported via `https://maps.google.com/maps/ms?msa=0&msid=<msid>&output=kml`, which redirects to the current map ID (`mid`) shown below.

Each map has also been converted to a merged GeoJSON FeatureCollection (all layers combined; names/descriptions preserved as feature properties) at `files/geo-json/<msid>.geojson` — 379 placemarks in total. The markdown embeds were replaced 1:1 with `:::geojson src="../files/geo-json/<msid>.geojson"` directives (renderer-gated) and the orphaned `View … in a larger map` helper links were removed, so the msid no longer appears in `markdown/`; the GeoJSON filenames and the [MAP-REVIEW.md](../MAP-REVIEW.md) rows provide the cross-reference back to each original embed location.

| File | Map name | New map ID (`mid`) | Embedded on | Placemarks |
|---|---|---|---|---:|
| [113677220254684947542.0004916cc50677cb5b8b0.kml](113677220254684947542.0004916cc50677cb5b8b0.kml) | The Barton Triangle | `17g0XBpZy1WR8jAuUdGAffwQmzSI` | index.md (L18) | 4 |
| [113677220254684947542.0004922d2b256e9504fa3.kml](113677220254684947542.0004922d2b256e9504fa3.kml) | Cumberland parishes | `1wT1VAs14XZj9uUu4OnDkGrfm3Vo` | Parishes of Cumberland and Westmorland.md (L9) | 21 |
| [113677220254684947542.0004947a956d2c61a1a16.kml](113677220254684947542.0004947a956d2c61a1a16.kml) | Emily Dougan's 1856 sketchbook | `1IBZcCp_haJBsVUE3O2ZzMc1rAGE` | _Emily Dougan's 1856 Sketchbook.md (L14) | 21 |
| [113677220254684947542.000496cec8301f8ac4499.kml](113677220254684947542.000496cec8301f8ac4499.kml) | Emily & John's Tour of South India, 1874-5 | `1pxYO1i5cWjqg0ZlvqzAXm3o9STs` | _Memoirs of Emily Elliott.md (L590) | 1 |
| [113677220254684947542.000496e337a55ced5c4d9.kml](113677220254684947542.000496e337a55ced5c4d9.kml) | Places called Barton in the UK | `1dyxnrb0gYLWfwJqQLUG_mqDQB5k` | The Barton name.md (L14) | 44 |
| [113677220254684947542.00049747f9c7e4db860bb.kml](113677220254684947542.00049747f9c7e4db860bb.kml) | Emily & John's Tour of Southern Europe, 1898-1900 | `1fgDVb1ZryC09XVp2VQQNK801OYA` | _Memoirs of Emily Elliott.md (L905) | 38 |
| [204227934348798681488.000497782227437abcab9.kml](204227934348798681488.000497782227437abcab9.kml) | John Barton's tour of Scotland, 1857 | `1oPXNKzSlNr1IMp_tuJIvr6VBfZg` | _Memoirs of John Barton.md (L189) | 34 |
| [204227934348798681488.000497798ab31428b328b.kml](204227934348798681488.000497798ab31428b328b.kml) | John Barton's tour of Wales, 1856 | `1WApZJLziVMFBeJkm4POSErWwOio` | _Memoirs of John Barton.md (L157) | 12 |
| [204227934348798681488.00049798e1b74d44c5ae2.kml](204227934348798681488.00049798e1b74d44c5ae2.kml) | John Barton's holiday in the Lake District, 1855 | `1gBooii-Zrzpt4fgNOxSQNjdVU3E` | _Memoirs of John Barton.md (L125) | 7 |
| [204227934348798681488.00049a4c7771672acf026.kml](204227934348798681488.00049a4c7771672acf026.kml) | Ronald Barton's war diary 1941 | `1P0hNaMqdM_n1TdTn2rvHLHctmxQ` | _Ronald Barton Diary and Letters.md (L19) | 5 |
| [204227934348798681488.00049a86ae6a518ca6652.kml](204227934348798681488.00049a86ae6a518ca6652.kml) | Broadbent locations | `1XR4B4KKbZVLkIQDt1WuBdNFCSGo` | _Broadbent 1976.md (L88) | 8 |
| [204227934348798681488.00049abe9d107869ec674.kml](204227934348798681488.00049abe9d107869ec674.kml) | John Edward Broadbent in India, 1868-1869 | `1AMAHSue8Oj9P5eaxPpGa2AN6J54` | _Broadbent 1976.md (L785) | 17 |
| [204227934348798681488.0004b62bf8c93840d8dcb.kml](204227934348798681488.0004b62bf8c93840d8dcb.kml) | Ronald's tour of the blitz, 9 Feb 1941 | `1ojzTYopt7KONiOkORuEGD_LoPCA` | _Ronald Barton Diary and Letters.md (L516) | 1 |
| [204227934348798681488.0004b76e42d60acfffec8.kml](204227934348798681488.0004b76e42d60acfffec8.kml) | Cecil Barton's mountaineering expeditions 1: Kolahoi, June 1900 | `1-q3GcudB7e4lyOn__XppwDtxiNc` | _Cecil Barton Mountaineering Journals.md (16 embeds) | 58 |
| [204227934348798681488.0004c09e55b3f4668d8a2.kml](204227934348798681488.0004c09e55b3f4668d8a2.kml) | BartonHistory master map | `1uJmkUvAnAyKYJyXwKSFXPN6edfk` | Places.md (L34); Whenby, Yorkshire.md (L11) | 83 |
| [204227934348798681488.0004c26bdc19c65ecdc7b.kml](204227934348798681488.0004c26bdc19c65ecdc7b.kml) | Ormside Barton Connections | `1IFOGccFg8SCDPgD69SZw46vtsl4` | Barton (hamlet & parish).md (L8); Ormside Hall.md (L93) | 25 |

All 16 maps exported successfully. To re-fetch a map: `curl -sL "https://maps.google.com/maps/ms?msa=0&msid=<msid>&output=kml" -o <msid>.kmz` (KMZ is a zip containing `doc.kml`).
