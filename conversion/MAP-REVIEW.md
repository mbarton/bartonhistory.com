# Map conversion tracker

**Date:** 2026-12-26 · **Scope:** the 117 remaining map embeds after the place-page front matter work (see [EMBED-REVIEW.md](EMBED-REVIEW.md)).

## Strategy

Convert each map embed into an inline directive with coordinates, e.g.:

```
:::location lat=54.123456 lon=-2.123456
```

For custom maps with pins, the directive points at a merged GeoJSON file (one FeatureCollection per map, in `files/geo-json/`, named by the original `msid`; KML sources in [custom-maps/](custom-maps/)):

```
:::geojson src="../files/geo-json/<msid>.geojson" lat=54.123456 lon=-2.123456 z=10 [pin="Pin name"]
```

Every custom-map directive also records the original viewport centre (`lat`/`lon`, from the embed's `ll`) and zoom (`z`); where the centre was within 2 km of a pin, that pin's name is recorded in `pin`. One embed (Ronald Barton's blitz route) had no zoom in its URL, so its span (`spn`) is recorded instead.

This is a custom Markdown directive — the renderer must support it (or an allowlisted HTML equivalent such as `<location lat="…" lon="…">`); until then the directive is inert text. Conversion is renderer-gated per the conversion plan. When an embed is converted, its orphaned widget helper links (`View Larger Map`, `Get Directions`, `View Bird's Eye`) should be removed too, as was done for the place pages.

**Progress: 104 of 117 converted, 2 removed as duplicates** (33 pins embeds → `:::geojson` directives; 71 single-location embeds → `:::location` directives). Line numbers below are as of this file's creation.

## Categories and conflicts

- **Single location (79 embeds):** **71 CONVERTED** to `:::location lat=… lon=…` directives (42 Bing, 15 Google, 14 MapChannels), with orphaned widget helper links removed (57 Bing/Google helper lines; the MapChannels embeds had none). Decision (2026-12-26): the 14 MapChannels embeds were single-location pins, so they stay as `:::location` lat/lon directives **without zoom** — no zoom-adding or link-conversion follow-up (MapChannels is a deprecated service and cannot render). **Duplicate decisions (2026-12-26):** Mary Irving L34 and Penfold L44 MapChannels embeds **removed** (adjacent same-sentence provider duplicates of the Google embed); Perriam L238 **kept and converted** (separate Long Island article section). **6 rows remain pending**: the cp-vs-pp coordinate conflicts.
- **Custom maps with pins (33 embeds, 16 distinct maps):** **CONVERTED.** The pins, outlines and labels were recovered as KML into [custom-maps/](custom-maps/) and merged to one GeoJSON FeatureCollection per map in `files/geo-json/<msid>.geojson` (379 placemarks total). Each embed was replaced 1:1 with a `:::geojson` directive and its orphaned `View … in a larger map` helper link removed. Most original viewports were panned away from any pin, so only centre/zoom is recorded there. Two maps are routes rather than pins (LineStrings: the South India tour and Ronald's blitz route). Note: `_Cecil Barton Mountaineering Journals.md` had 16 embeds of the same map at different viewports — each directive records its own centre/zoom (and pin where applicable). **Decision (2026-12-26): keep all 16 directives; do not collapse to a single directive** — collapsing would discard those per-viewport centres.
- **Regional overviews (5 embeds):** **CONFLICT** — lat/long captures only the centre; the regional extent (span/zoom) would be lost. Needs a decision: extend the directive with span/zoom, or keep as a link.

## Inventory

| Page | Line | Provider | Type | Lat | Lon | Status | Conflicts / notes |
|---|---:|---|---|---:|---:|---|---|
| Barton (hamlet & parish).md | 8 | Google | pins | 54.568081 | -2.622986 | converted | custom map …c19c65ecdc7b; viewport 54.568081,-2.622986, z=10; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.0004c26bdc19c65ecdc7b.geojson" |
| Barton (hamlet & parish).md | 12 | Bing | single | [54.624373](https://www.google.com/maps?q=54.624373,-2.802294) | [-2.802294](https://www.google.com/maps?q=54.624373,-2.802294) | pending | cp vs pp differ ([pp=54.071000, -2.784000](https://www.google.com/maps?q=54.071000,-2.784000)) |
| Bernard Barton of Carlisle (1728-1773).md | 158 | Bing | single | 54.893450 | -2.937414 | converted | replaced with :::location lat=54.893450 lon=-2.937414 |
| Bernard Barton the Quaker poet (1784-1849).md | 39 | Google | single | 52.091683 | 1.314760 | converted | replaced with :::location lat=52.091683 lon=1.314760 |
| Bernard Barton the Quaker poet (1784-1849).md | 43 | MapChannels | single | 52.091779 | 1.314781 | converted | replaced with :::location lat=52.091779 lon=1.314781; decision: single pin → lat/lon directive without zoom (no follow-up) |
| Bertie Bowman Barton (d.1917).md | 15 | Bing | single | 54.891465 | -2.911349 | converted | replaced with :::location lat=54.891465 lon=-2.911349 |
| Col. John Edward Broadbent (1845-1931).md | 29 | Bing | single | 53.652431 | -1.845806 | converted | replaced with :::location lat=53.652431 lon=-1.845806 |
| Edward Wigram (b.1802).md | 11 | Google | single | 51.513603 | -0.161276 | converted | replaced with :::location lat=51.513603 lon=-0.161276 |
| Elizabeth Barton (1822-1909).md | 12 | Bing | single | 54.892357 | -2.932136 | converted | replaced with :::location lat=54.892357 lon=-2.932136 |
| Elizabeth Barton (1822-1909).md | 32 | Bing | single | 54.849935 | -3.178844 | converted | replaced with :::location lat=54.849935 lon=-3.178844 |
| Elizabeth Barton (1822-1909).md | 36 | MapChannels | single | 54.850108 | -3.177146 | converted | replaced with :::location lat=54.850108 lon=-3.177146; decision: single pin → lat/lon directive without zoom (no follow-up) |
| Holy Trinity Church, Cambridge.md | 38 | MapChannels | single | 52.195964 | 0.122798 | converted | replaced with :::location lat=52.195964 lon=0.122798; decision: single pin → lat/lon directive without zoom (no follow-up) |
| John Barton of Dublin (1782-1874).md | 13 | Google | regional | 55.065000 | -3.596649 | pending | regional view, span=0.313775,0.547943, z=10; extent not captured by lat/long |
| John Barton of Dublin (1782-1874).md | 17 | Google | regional | 53.348912 | -6.275940 | pending | regional view, span=0.654169,1.095886, z=9; extent not captured by lat/long |
| John Barton of Newcastle-under-Lyme (1737-1836).md | 15 | Google | single | 53.010032 | -2.223015 | converted | replaced with :::location lat=53.010032 lon=-2.223015 |
| John Barton of Newcastle-under-Lyme (1737-1836).md | 19 | Google | regional | 55.065000 | -3.596649 | pending | regional view, span=0.313775,0.547943, z=10; extent not captured by lat/long |
| John Barton of Newcastle-under-Lyme (1737-1836).md | 29 | Google | regional | 54.179316 | -6.333618 | pending | regional view, span=0.320681,0.547943, z=10; extent not captured by lat/long |
| John Barton of Newcastle-under-Lyme (1737-1836).md | 33 | Google | single | 53.236249 | -1.424446 | converted | replaced with :::location lat=53.236249 lon=-1.424446 |
| John Barton the Elder (1754-1789).md | 74 | Google | single | 51.503186 | -0.094500 | converted | replaced with :::location lat=51.503186 lon=-0.094500 |
| Mary Irving (1804-1890).md | 14 | Bing | single | 54.849979 | -3.178601 | converted | replaced with :::location lat=54.849979 lon=-3.178601 |
| Mary Irving (1804-1890).md | 18 | Bing | single | 55.096316 | -2.755959 | converted | replaced with :::location lat=55.096316 lon=-2.755959 |
| Mary Irving (1804-1890).md | 30 | Google | single | 54.892545 | -2.933940 | converted | replaced with :::location lat=54.892545 lon=-2.933940 |
| Mary Irving (1804-1890).md | 34 | MapChannels | single | 54.892545 | -2.933940 | removed | duplicate of L30; decision 2026-12-26: embed removed (adjacent same-sentence provider duplicate); kept :::location lat=54.892545 lon=-2.933940 at L30 |
| Mary Richardson (1746-1821).md | 20 | Bing | single | 54.950927 | -2.734748 | converted | replaced with :::location lat=54.950927 lon=-2.734748 |
| Ormside Hall.md | 70 | Bing | single | 54.519607 | -2.464381 | converted | replaced with :::location lat=54.519607 lon=-2.464381 |
| Ormside Hall.md | 83 | Bing | single | 54.516593 | -2.933075 | converted | replaced with :::location lat=54.516593 lon=-2.933075 |
| Ormside Hall.md | 87 | Bing | single | 54.612438 | -2.821495 | converted | replaced with :::location lat=54.612438 lon=-2.821495 |
| Ormside Hall.md | 93 | Google | pins | 54.574450 | -2.603760 | converted | custom map …c19c65ecdc7b; viewport 54.57445,-2.60376, z=10; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.0004c26bdc19c65ecdc7b.geojson" |
| Parishes of Cumberland and Westmorland.md | 9 | Google | pins | 54.784850 | -2.925110 | converted | custom map …b256e9504fa3; viewport 54.78485,-2.92511, z=11; pins not in URL; replaced with :::geojson src="../files/geo-json/113677220254684947542.0004922d2b256e9504fa3.geojson"; centre within 2km of pin "Ivebank, Ivegill" (recorded in directive) |
| Places.md | 34 | Google | pins | 31.052934 | 6.328125 | converted | custom map …5b3f4668d8a2; viewport 31.052934,6.328125, z=2; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.0004c09e55b3f4668d8a2.geojson" |
| Rev. Cecil Barton (1870-1909).md | 57 | Bing | single | 50.714864 | -2.999416 | converted | replaced with :::location lat=50.714864 lon=-2.999416 |
| Rev. Edward King Elliott (1828-1920).md | 14 | Google | single | 50.828764 | -0.374050 | converted | replaced with :::location lat=50.828764 lon=-0.374050 |
| Rev. Gerard Barton (1834-1889).md | 20 | Bing | single | 52.524407 | 1.169573 | converted | replaced with :::location lat=52.524407 lon=1.169573 |
| Robert Barton (1747-1795).md | 17 | Bing | single | 54.845117 | -3.166613 | converted | replaced with :::location lat=54.845117 lon=-3.166613 |
| Robert Barton (1747-1795).md | 21 | MapChannels | single | 54.845106 | -3.165369 | converted | replaced with :::location lat=54.845106 lon=-3.165369; decision: single pin → lat/lon directive without zoom (no follow-up) |
| Robert Barton (1828-1917).md | 14 | Bing | single | 54.892357 | -2.932136 | converted | replaced with :::location lat=54.892357 lon=-2.932136 |
| Robert Barton (1828-1917).md | 39 | Bing | single | 54.971744 | -2.939412 | converted | replaced with :::location lat=54.971744 lon=-2.939412 |
| Robert Barton (1828-1917).md | 43 | Bing | single | 55.058210 | -2.923404 | converted | replaced with :::location lat=55.058210 lon=-2.923404 |
| Robert Barton (1893-1916).md | 25 | Google | regional | 50.694283 | 3.186722 | pending | regional view, span=0.130488,0.54863, z=11; extent not captured by lat/long |
| Robert de Barton, King's clerk (13th-14thC).md | 37 | Bing | single | 54.166658 | -0.913112 | converted | replaced with :::location lat=54.166658 lon=-0.913112 |
| Robert de Barton, King's clerk (13th-14thC).md | 41 | Bing | single | 54.129813 | -1.047764 | converted | replaced with :::location lat=54.129813 lon=-1.047764 |
| Smithills Hall.md | 12 | Bing | single | 53.603405 | -2.456560 | converted | replaced with :::location lat=53.603405 lon=-2.456560 |
| The Barton name.md | 14 | Google | pins | 53.383328 | -4.262695 | converted | custom map …7a55ced5c4d9; viewport 53.383328,-4.262695, z=5; pins not in URL; replaced with :::geojson src="../files/geo-json/113677220254684947542.000496e337a55ced5c4d9.geojson" |
| The portrait of John Barton the Elder.md | 27 | Bing | single | 54.893755 | -2.934708 | converted | replaced with :::location lat=54.893755 lon=-2.934708 |
| Thomas Barton (1833-1893).md | 13 | Bing | single | 54.891465 | -2.911349 | converted | replaced with :::location lat=54.891465 lon=-2.911349 |
| Thomas Dougan (d.1797).md | 13 | Google | single | 6.787353 | -58.182564 | converted | replaced with :::location lat=6.787353 lon=-58.182564 |
| Whenby, Yorkshire.md | 11 | Google | pins | 54.055357 | -0.995636 | converted | custom map …5b3f4668d8a2; viewport 54.055357,-0.995636, z=10; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.0004c09e55b3f4668d8a2.geojson" |
| William Barton (1785-1846).md | 22 | Bing | single | 54.892460 | -2.933472 | converted | replaced with :::location lat=54.892460 lon=-2.933472 |
| William Barton (1785-1846).md | 26 | MapChannels | single | 54.892189 | -2.930802 | converted | replaced with :::location lat=54.892189 lon=-2.930802; decision: single pin → lat/lon directive without zoom (no follow-up) |
| William Barton (1785-1846).md | 36 | Bing | single | 54.892129 | -2.932584 | converted | replaced with :::location lat=54.892129 lon=-2.932584 |
| William Barton (1785-1846).md | 40 | MapChannels | single | 54.892340 | -2.932730 | converted | replaced with :::location lat=54.892340 lon=-2.932730; decision: single pin → lat/lon directive without zoom (no follow-up) |
| William Barton of Beacon Hill.md | 50 | Bing | single | 54.787392 | -2.899415 | converted | replaced with :::location lat=54.787392 lon=-2.899415 |
| _Broadbent 1976.md | 88 | Google | pins | 53.655576 | -1.837120 | converted | custom map …e6a518ca6652; viewport 53.655576,-1.83712, z=14; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.00049a86ae6a518ca6652.geojson"; centre within 2km of pin "~Gatesgarth in Lindley" (recorded in directive) |
| _Broadbent 1976.md | 135 | MapChannels | single | 53.654126 | -1.849121 | converted | replaced with :::location lat=53.654126 lon=-1.849121; decision: single pin → lat/lon directive without zoom (no follow-up) |
| _Broadbent 1976.md | 151 | MapChannels | single | 53.647937 | -1.843466 | converted | replaced with :::location lat=53.647937 lon=-1.843466; decision: single pin → lat/lon directive without zoom (no follow-up) |
| _Broadbent 1976.md | 225 | MapChannels | single | 53.652202 | -1.845833 | converted | replaced with :::location lat=53.652202 lon=-1.845833; decision: single pin → lat/lon directive without zoom (no follow-up) |
| _Broadbent 1976.md | 472 | MapChannels | single | 51.512421 | -0.149717 | converted | replaced with :::location lat=51.512421 lon=-0.149717; decision: single pin → lat/lon directive without zoom (no follow-up) |
| _Broadbent 1976.md | 785 | Google | pins | 25.799891 | 76.464844 | converted | custom map …d107869ec674; viewport 25.799891,76.464844, z=4; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.00049abe9d107869ec674.geojson" |
| _Cecil Barton Mountaineering Journals.md | 63 | Google | pins | 34.045832 | 75.205536 | converted | custom map …2d60acfffec8; viewport 34.045832,75.205536, z=10; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.0004b76e42d60acfffec8.geojson" (1 of 16 same-map embeds on this page, replaced 1:1; decision 2026-12-26: keep all 16, do not collapse) |
| _Cecil Barton Mountaineering Journals.md | 115 | Google | pins | 34.045832 | 74.965553 | converted | custom map …2d60acfffec8; viewport 34.045832,74.965553, z=12; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.0004b76e42d60acfffec8.geojson" (1 of 16 same-map embeds on this page, replaced 1:1; decision 2026-12-26: keep all 16, do not collapse) |
| _Cecil Barton Mountaineering Journals.md | 140 | Google | pins | 34.073706 | 75.086746 | converted | custom map …2d60acfffec8; viewport 34.073706,75.086746, z=12; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.0004b76e42d60acfffec8.geojson" (1 of 16 same-map embeds on this page, replaced 1:1; decision 2026-12-26: keep all 16, do not collapse); centre within 2km of pin "Valley" (recorded in directive) |
| _Cecil Barton Mountaineering Journals.md | 158 | Google | pins | 34.141646 | 75.148201 | converted | custom map …2d60acfffec8; viewport 34.141646,75.148201, z=12; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.0004b76e42d60acfffec8.geojson" (1 of 16 same-map embeds on this page, replaced 1:1; decision 2026-12-26: keep all 16, do not collapse); centre within 2km of pin "Lake Tarsar & the storm" (recorded in directive) |
| _Cecil Barton Mountaineering Journals.md | 177 | Google | pins | 34.132268 | 75.222359 | converted | custom map …2d60acfffec8; viewport 34.132268,75.222359, z=12; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.0004b76e42d60acfffec8.geojson" (1 of 16 same-map embeds on this page, replaced 1:1; decision 2026-12-26: keep all 16, do not collapse) |
| _Cecil Barton Mountaineering Journals.md | 199 | Google | pins | 34.100292 | 75.300293 | converted | custom map …2d60acfffec8; viewport 34.100292,75.300293, z=13; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.0004b76e42d60acfffec8.geojson" (1 of 16 same-map embeds on this page, replaced 1:1; decision 2026-12-26: keep all 16, do not collapse) |
| _Cecil Barton Mountaineering Journals.md | 237 | Google | pins | 34.123316 | 75.353165 | converted | custom map …2d60acfffec8; viewport 34.123316,75.353165, z=13; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.0004b76e42d60acfffec8.geojson" (1 of 16 same-map embeds on this page, replaced 1:1; decision 2026-12-26: keep all 16, do not collapse) |
| _Cecil Barton Mountaineering Journals.md | 249 | Google | pins | 34.076408 | 75.361748 | converted | custom map …2d60acfffec8; viewport 34.076408,75.361748, z=13; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.0004b76e42d60acfffec8.geojson" (1 of 16 same-map embeds on this page, replaced 1:1; decision 2026-12-26: keep all 16, do not collapse); centre within 2km of pin "Camp beyond Paslun" (recorded in directive) |
| _Cecil Barton Mountaineering Journals.md | 274 | Google | pins | 34.091478 | 75.415821 | converted | custom map …2d60acfffec8; viewport 34.091478,75.415821, z=13; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.0004b76e42d60acfffec8.geojson" (1 of 16 same-map embeds on this page, replaced 1:1; decision 2026-12-26: keep all 16, do not collapse); centre within 2km of pin "Tannin" (recorded in directive) |
| _Cecil Barton Mountaineering Journals.md | 309 | Google | pins | 34.119337 | 75.463371 | converted | custom map …2d60acfffec8; viewport 34.119337,75.463371, z=14; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.0004b76e42d60acfffec8.geojson" (1 of 16 same-map embeds on this page, replaced 1:1; decision 2026-12-26: keep all 16, do not collapse); centre within 2km of pin "View of ridge to right of Sachkats" (recorded in directive) |
| _Cecil Barton Mountaineering Journals.md | 325 | Google | pins | 34.099012 | 75.431099 | converted | custom map …2d60acfffec8; viewport 34.099012,75.431099, z=13; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.0004b76e42d60acfffec8.geojson" (1 of 16 same-map embeds on this page, replaced 1:1; decision 2026-12-26: keep all 16, do not collapse) |
| _Cecil Barton Mountaineering Journals.md | 337 | Google | pins | 34.087924 | 75.465603 | converted | custom map …2d60acfffec8; viewport 34.087924,75.465603, z=13; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.0004b76e42d60acfffec8.geojson" (1 of 16 same-map embeds on this page, replaced 1:1; decision 2026-12-26: keep all 16, do not collapse) |
| _Cecil Barton Mountaineering Journals.md | 347 | Google | pins | 34.070436 | 75.396338 | converted | custom map …2d60acfffec8; viewport 34.070436,75.396338, z=14; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.0004b76e42d60acfffec8.geojson" (1 of 16 same-map embeds on this page, replaced 1:1; decision 2026-12-26: keep all 16, do not collapse); centre within 2km of pin "Camp beyond Paslun" (recorded in directive) |
| _Cecil Barton Mountaineering Journals.md | 368 | Google | pins | 34.018803 | 75.332909 | converted | custom map …2d60acfffec8; viewport 34.018803,75.332909, z=12; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.0004b76e42d60acfffec8.geojson" (1 of 16 same-map embeds on this page, replaced 1:1; decision 2026-12-26: keep all 16, do not collapse) |
| _Cecil Barton Mountaineering Journals.md | 382 | Google | pins | 33.938803 | 75.298920 | converted | custom map …2d60acfffec8; viewport 33.938803,75.29892, z=11; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.0004b76e42d60acfffec8.geojson" (1 of 16 same-map embeds on this page, replaced 1:1; decision 2026-12-26: keep all 16, do not collapse) |
| _Cecil Barton Mountaineering Journals.md | 399 | Google | pins | 33.913734 | 74.973450 | converted | custom map …2d60acfffec8; viewport 33.913734,74.97345, z=10; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.0004b76e42d60acfffec8.geojson" (1 of 16 same-map embeds on this page, replaced 1:1; decision 2026-12-26: keep all 16, do not collapse) |
| _Dalston parish records.md | 11 | Google | single | 54.841431 | -2.984161 | converted | replaced with :::location lat=54.841431 lon=-2.984161 |
| _Dougan 1826.md | 13 | Bing | single | 18.428393 | -64.610455 | converted | replaced with :::location lat=18.428393 lon=-64.610455 |
| _Emily Dougan's 1856 Sketchbook.md | 14 | Google | pins | 48.166085 | 8.525391 | converted | custom map …56d2c61a1a16; viewport 48.166085,8.525391, z=5; pins not in URL; replaced with :::geojson src="../files/geo-json/113677220254684947542.0004947a956d2c61a1a16.geojson" |
| _Memoirs of Emily Elliott.md | 590 | Google | pins | 10.876465 | 78.112793 | converted | custom map …8301f8ac4499; viewport 10.876465,78.112793, z=6; pins not in URL; replaced with :::geojson src="../files/geo-json/113677220254684947542.000496cec8301f8ac4499.geojson" |
| _Memoirs of Emily Elliott.md | 905 | Google | pins | 44.527843 | 8.876953 | converted | custom map …9c7e4db860bb; viewport 44.527843,8.876953, z=5; pins not in URL; replaced with :::geojson src="../files/geo-json/113677220254684947542.00049747f9c7e4db860bb.geojson" |
| _Memoirs of John Barton.md | 75 | Google | single | 50.896537 | -0.861740 | converted | replaced with :::location lat=50.896537 lon=-0.861740 |
| _Memoirs of John Barton.md | 125 | Google | pins | 54.648413 | -2.911377 | converted | custom map …1b74d44c5ae2; viewport 54.648413,-2.911377, z=8; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.00049798e1b74d44c5ae2.geojson" |
| _Memoirs of John Barton.md | 157 | Google | pins | 53.054422 | -3.982544 | converted | custom map …ab31428b328b; viewport 53.054422,-3.982544, z=8; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.000497798ab31428b328b.geojson" |
| _Memoirs of John Barton.md | 189 | Google | pins | 56.752723 | -4.020996 | converted | custom map …227437abcab9; viewport 56.752723,-4.020996, z=7; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.000497782227437abcab9.geojson" |
| _Memoirs of John Barton.md | 251 | Bing | single | 51.520636 | -0.129848 | converted | replaced with :::location lat=51.520636 lon=-0.129848 |
| _Miscellaneous records.md | 57 | Bing | single | [54.631966](https://www.google.com/maps?q=54.631966,-2.817609) | [-2.817609](https://www.google.com/maps?q=54.631966,-2.817609) | pending | cp vs pp differ ([pp=54.630923, -2.839324](https://www.google.com/maps?q=54.630923,-2.839324)) |
| _Miscellaneous records.md | 356 | Bing | single | 54.594536 | -2.626135 | converted | replaced with :::location lat=54.594536 lon=-2.626135 |
| _Miscellaneous records.md | 434 | Bing | single | 54.884297 | -2.963452 | converted | replaced with :::location lat=54.884297 lon=-2.963452 |
| _Miscellaneous records.md | 517 | Bing | single | [54.676914](https://www.google.com/maps?q=54.676914,-2.808605) | [-2.808605](https://www.google.com/maps?q=54.676914,-2.808605) | pending | cp vs pp differ ([pp=54.846281, -3.175875](https://www.google.com/maps?q=54.846281,-3.175875)) |
| _Miscellaneous records.md | 525 | Bing | single | [54.844082](https://www.google.com/maps?q=54.844082,-3.166777) | [-3.166777](https://www.google.com/maps?q=54.844082,-3.166777) | pending | cp vs pp differ ([pp=54.846281, -3.175875](https://www.google.com/maps?q=54.846281,-3.175875)) |
| _Nicolson et al 1777.md | 125 | Bing | single | [54.545178](https://www.google.com/maps?q=54.545178,-2.484995) | [-2.484995](https://www.google.com/maps?q=54.545178,-2.484995) | pending | cp vs pp differ ([pp=54.552770, -2.462250](https://www.google.com/maps?q=54.552770,-2.462250)) |
| _Penfold.md | 12 | Bing | single | 54.849979 | -3.178601 | converted | replaced with :::location lat=54.849979 lon=-3.178601 |
| _Penfold.md | 16 | Bing | single | 55.096316 | -2.755959 | converted | replaced with :::location lat=55.096316 lon=-2.755959 |
| _Penfold.md | 22 | Bing | single | 54.845032 | -3.166434 | converted | replaced with :::location lat=54.845032 lon=-3.166434 |
| _Penfold.md | 26 | Bing | single | 54.958024 | -2.719727 | converted | replaced with :::location lat=54.958024 lon=-2.719727 |
| _Penfold.md | 40 | Google | single | 54.892545 | -2.933940 | converted | replaced with :::location lat=54.892545 lon=-2.933940 |
| _Penfold.md | 44 | MapChannels | single | 54.892545 | -2.933940 | removed | duplicate of L40; decision 2026-12-26: embed removed (adjacent same-sentence provider duplicate); kept :::location lat=54.892545 lon=-2.933940 at L40 |
| _Penfold.md | 48 | Google | single | 54.890499 | -2.922192 | converted | replaced with :::location lat=54.890499 lon=-2.922192 |
| _Penfold.md | 52 | Bing | single | 54.866491 | -2.931921 | converted | replaced with :::location lat=54.866491 lon=-2.931921 |
| _Penfold.md | 64 | Bing | single | 54.868990 | -2.962103 | converted | replaced with :::location lat=54.868990 lon=-2.962103 |
| _Penfold.md | 82 | Bing | single | 54.754754 | -2.882211 | converted | replaced with :::location lat=54.754754 lon=-2.882211 |
| _Penfold.md | 86 | Bing | single | [54.971981](https://www.google.com/maps?q=54.971981,-2.939675) | [-2.939675](https://www.google.com/maps?q=54.971981,-2.939675) | pending | cp vs pp differ ([pp=54.756611, -2.887361](https://www.google.com/maps?q=54.756611,-2.887361)) |
| _Perriam articles and research.md | 30 | Bing | single | 54.888436 | -2.935478 | converted | replaced with :::location lat=54.888436 lon=-2.935478 |
| _Perriam articles and research.md | 34 | MapChannels | single | 54.890148 | -2.936617 | converted | replaced with :::location lat=54.890148 lon=-2.936617; decision: single pin → lat/lon directive without zoom (no follow-up) |
| _Perriam articles and research.md | 120 | Bing | single | 54.892460 | -2.933472 | converted | replaced with :::location lat=54.892460 lon=-2.933472 |
| _Perriam articles and research.md | 124 | MapChannels | single | 54.892189 | -2.930802 | converted | replaced with :::location lat=54.892189 lon=-2.930802; decision: single pin → lat/lon directive without zoom (no follow-up) |
| _Perriam articles and research.md | 134 | Bing | single | 54.892129 | -2.932584 | converted | replaced with :::location lat=54.892129 lon=-2.932584 |
| _Perriam articles and research.md | 138 | MapChannels | single | 54.892340 | -2.932730 | converted | replaced with :::location lat=54.892340 lon=-2.932730; decision: single pin → lat/lon directive without zoom (no follow-up) |
| _Perriam articles and research.md | 238 | Bing | single | 54.888436 | -2.935478 | converted | duplicate of L30; decision 2026-12-26: kept — separate Long Island article section; replaced with :::location lat=54.888436 lon=-2.935478; helper links removed |
| _Ronald Barton Diary and Letters.md | 19 | Google | pins | 51.592429 | -0.280151 | converted | custom map …771672acf026; viewport 51.592429,-0.280151, z=10; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.00049a4c7771672acf026.geojson" |
| _Ronald Barton Diary and Letters.md | 23 | MapChannels | single | 51.580816 | -0.176840 | converted | replaced with :::location lat=51.580816 lon=-0.176840; decision: single pin → lat/lon directive without zoom (no follow-up) |
| _Ronald Barton Diary and Letters.md | 516 | Google | pins | 51.511180 | -0.117915 | converted | custom map …8c93840d8dcb; viewport 51.51118,-0.117915, z=?; pins not in URL; replaced with :::geojson src="../files/geo-json/204227934348798681488.0004b62bf8c93840d8dcb.geojson" |
| _Ronald Barton Diary and Letters.md | 1001 | Google | single | 51.562779 | -0.180175 | converted | replaced with :::location lat=51.562779 lon=-0.180175 |
| _Transactions CWAAS v13 1895.md | 17 | Google | single | 54.793956 | -3.130417 | converted | replaced with :::location lat=54.793956 lon=-3.130417 |
| _Transactions CWAAS v6 1882.md | 16 | Bing | single | 54.356625 | -2.756090 | converted | replaced with :::location lat=54.356625 lon=-2.756090 |
| _Transactions CWAAS v9 1888.md | 20 | Google | single | 54.767424 | -3.000641 | converted | replaced with :::location lat=54.767424 lon=-3.000641 |
| _Wheatley 1903.md | 13 | Bing | single | 54.958024 | -2.719727 | converted | replaced with :::location lat=54.958024 lon=-2.719727 |
| index.md | 18 | Google | pins | 54.638876 | -2.697144 | converted | custom map …50677cb5b8b0; viewport 54.638876,-2.697144, z=9; pins not in URL; replaced with :::geojson src="../files/geo-json/113677220254684947542.0004916cc50677cb5b8b0.geojson" |
