# Embed review — remaining unconverted embeds

**Date:** 2026-12-26 · **Scope:** second workstream in [CONVERSION-PLAN.md](CONVERSION-PLAN.md) — "Embedded widgets (253 items, review-gated)".

## Status

All **253 `[[Embedded …]](…)` constructs across 101 pages** were present in `markdown/` in their original Wikispaces form at the time of writing. **Update 2026-12-26:** the 8 Google Books viewers have been removed as embeds. Where a "(online [here](…))" link to the same book existed, it was made page-specific using the embed's `pg=` target and the embed line was removed (7 cases; `John Barton Senior`'s here-link already matched). `Maria Hack (1777-1844).md` had no here-link, so its embed remains as a `[Google Books](…)` link. **Update 2026-12-26 (Internet Archive):** the 87 Internet Archive book viewer embeds have also been removed. 17 prose links to the same books were made page-specific (`https://archive.org/details/<id>/page/<n>/mode/2up`) and their embed lines removed; 4 more embeds matched book-level prose links and were removed; the remaining 66 became `[Internet Archive](…)` links (books with several embedded pages keep their prose link book-level). Two prose links that were not "[here]" links were treated the same way: the bare "See also" link in `Church Missionary House, Madras.md` and the book-title link in `_Ronald Barton Diary and Letters.md`. **Update 2026-12-26 (YouTube):** the 7 YouTube video embeds have also been removed, each kept as a `[YouTube](…)` link to the canonical `https://www.youtube.com/watch?v=<id>` URL in the same position (prose flow unchanged; no here-links existed for these). **Update 2026-12-26 (Flash object):** the Flash object in `Charlotte Elliott (1789-1871).md` (a YouTube video reference with start/end times) has also been removed, kept as a `[YouTube](…)` link with the start time preserved (`t=220s`; the end time cannot be expressed in a plain link). **Update 2026-12-26 (Dipity):** both Dipity items on `Timeline.md` (the embed construct and the plain link) have been removed — Dipity shut down in 2018 and the timeline is unrecoverable; recorded in [IRRECOVERABLE.md](IRRECOVERABLE.md). **Update 2026-12-26 (place maps):** on the 24 place pages whose map embed showed the page's own location, the embeds were removed and replaced with structured `location` coordinates (`lat`/`lon`) in each page's front matter (23 of the 24 pages). Thornhaugh, Croydon had no reliable coordinates — both candidate pins showed as fields in the period on NLS maps — so its front matter was removed and it is recorded in [IRRECOVERABLE.md](IRRECOVERABLE.md). Non-exact embeds on partial-match pages were kept (Holy Trinity Church's Vicarage map, Ormside Hall's other four maps, Whenby's master pins map). **0 active embed constructs remain** (all maps); the final 11 (6 cp-vs-pp coordinate conflicts, 5 regional overviews) are commented out pending review in `markdown/` — see [GitHub issue #17](https://github.com/mbarton/bartonhistory.com/issues/17). **Update 2026-12-26 (single-location maps):** 71 single-location embeds (42 Bing, 15 Google, 14 MapChannels) were replaced with `:::location lat=… lon=…` directives and their orphaned widget helper links removed (56 helper lines; the MapChannels embeds had none). Decision (2026-12-26): the MapChannels embeds were single-location pins and stay as `:::location` lat/lon directives **without zoom** — no zoom-adding or link-conversion follow-up (the service is deprecated and cannot render). **Duplicate decisions (2026-12-26):** the Mary Irving L34 and Penfold L44 MapChannels embeds were removed (adjacent same-sentence provider duplicates of the Google embed); Perriam L238 was kept and converted (separate Long Island article section). **Update 2026-12-26 (custom maps):** the 33 custom-map pins embeds (16 distinct Google My Maps) were recovered as KML into [custom-maps/](custom-maps/), merged to one GeoJSON FeatureCollection per map in `files/geo-json/<msid>.geojson` (379 placemarks total), and each embed was replaced 1:1 with a `:::geojson src="../files/geo-json/<msid>.geojson"` directive; the orphaned "View … in a larger map" helper links were removed with the embeds. `_Cecil Barton Mountaineering Journals.md` had 16 embeds of the same map at different viewports, replaced 1:1 — each directive records its own centre/zoom (and pin where the centre was within 2 km of one). **Decision (2026-12-26): keep all 16 directives; do not collapse** — collapsing would discard those per-viewport centres. All 33 directives record the original centre (`lat`/`lon`) and zoom (`z`). Original counts matched the plan exactly:

| Type | Embeds | Pages |
|---|---:|---:|
| Maps (Bing / Google / MapChannels) | 11 commented out pending review (issue #17); 71 single-location embeds converted to location directives, 2 duplicates removed, 33 pins embeds to GeoJSON directives; 31 exact-match embeds moved to front matter, 1 recorded as lost | 69 |
| Internet Archive book viewers | 0 remaining (87 embeds removed) | 33 |
| Google Books viewers | 0 remaining (8 embeds removed; here-links made page-specific) | 7 |
| YouTube videos | 0 remaining (7 embeds removed) | 3 |
| Flash object | 0 remaining (1 embed removed) | 1 |
| Dipity timeline | 0 remaining (both items removed) | 1 |
| **Total** | **0 active embeds; 11 commented out pending review (issue #17)** (253 originally, all maps) | **101** |

## Cross-check against CONVERSION-REVIEW.md

Every URL listed in the review's embed sections (253 URLs) matches a `[[Embedded …]](…)` construct in the markdown, page for page. **Nothing is missing and nothing extra was found.** Two deliberate deltas, both expected:

- `Françoise de Vignolles (1643-1700).md` appears in the review under its old mojibake filename (`FranÃ]oise…`). Same Google Books URL; the file was renamed in the encoding-fix work (PR #10).
- `Timeline.md` had 2 Dipity items in the review; only 1 remains as an embed construct. The other ("Dipity timeline embed" text) is already a plain link: `[Barton family history](http://www.dipity.com/dbhbarton/Barton-family-history)`.

Already plain links / resolved in the review, no embed action needed: the Twitter widgets in `index.md` (`[Tweets by @BartonHistory]`, `[Follow @BartonHistory]`), the removed Twitter scripts, the Wikispaces auto-generated page lists (now static lists), and the removed tag cloud.

## Maps (149 embeds on 69 pages — original inventory; 32 exact-match embeds since moved to front matter coordinates)

The 11 commented-out embeds are tracked in [MAP-REVIEW.md](MAP-REVIEW.md) and [GitHub issue #17](https://github.com/mbarton/bartonhistory.com/issues/17), including the coordinate conflicts and the regional category that still need decisions.

### A. Single location — 111 embeds

The URL encodes exactly one point or one place (a pushpin, a place query, or a tightly-centered view).

| Provider | Count | URL shape |
|---|---:|---|
| Bing maps embed | 67 | `bing.com/maps/embed/?…cp=lat~lon` — single pushpin |
| MapChannels street map | 21 | `data.mapchannels.com/streetmap/v101/…` — single point. **MapChannels is a deprecated service; these embeds cannot render.** **Decision:** single pins kept as `:::location` lat/lon directives without zoom; no follow-up. |
| Google place query | 9 | `maps.google…/maps?…q=<place or coords>…&output=embed` |
| Google centered point | 14 | `ll=…&spn=…&z=…` tight zoom on one place (z ≥ 12) |

| Page | Line | Provider | Location encoded in URL |
|---|---|---|---|
| 47 Portland Place, London.md | 10 | Bing | pin at 51.52157894307469, -0.14595201322768503 — 51.5215388888889, -0.145930555555556 |
| 47 Portland Place, London.md | 14 | MapChannels | point 51.521548, -0.145682 (z=17) — decision: lat/lon pin without zoom |
| Barton (hamlet & parish).md | 12 | Bing | pin at 54.624372782626786, -2.8022941946983337 — United Kingdom |
| Bartons Farm, Thomas Close.md | 8 | Bing | pin at 54.75519436892505, -2.883836030960083 — Ivegill, Cumbria |
| Bernard Barton of Carlisle (1728-1773).md | 158 | Bing | pin at 54.893449999999994, -2.937413888888898 — 54.89345, -2.93741388888889 |
| Bernard Barton the Quaker poet (1784-1849).md | 39 | Google (centered) | center 52.091683,1.31476; span 0.001318,0.004286; z=18 |
| Bernard Barton the Quaker poet (1784-1849).md | 43 | MapChannels | point 52.091779, 1.314781 (z=16) — decision: lat/lon pin without zoom |
| Bertie Bowman Barton (d.1917).md | 15 | Bing | pin at 54.89146522830386, -2.9113488197326642 |
| Broadwater and Worthing Cemetery, Sussex.md | 6 | Bing | pin at 50.82794291787994, -0.3773227925356526 |
| Chateau Castelnau.md | 9 | Google (centered) | center 43.997006,4.239124; span 0.003087,0.008572; z=17 |
| Chateau Castelnau.md | 13 | MapChannels | point 43.996405, 4.239571 (z=16) — decision: lat/lon pin without zoom |
| Church Missionary House, Madras.md | 9 | Google (place query) | q=egmore, chennai; center 13.073124,80.257187, z=14 |
| Col. John Edward Broadbent (1845-1931).md | 29 | Bing | pin at 53.65243055555559, -1.8458055555555575 — 53.6524305555556, -1.84580555555556 |
| East Leigh House, Havant.md | 8 | Bing | pin at 50.865935034532434, -0.9616922929847931 |
| Edward Wigram (b.1802).md | 11 | Google (place query) | q=2 Connaught Place West, Hyde Park; center 51.513603,-0.161276, z=14 |
| Elizabeth Barton (1822-1909).md | 12 | Bing | pin at 54.89235748607737, -2.9321359258079527 |
| Elizabeth Barton (1822-1909).md | 32 | Bing | pin at 54.84993476265163, -3.1788437366485645 |
| Elizabeth Barton (1822-1909).md | 36 | MapChannels | point 54.850108, -3.177146 (z=15) — decision: lat/lon pin without zoom |
| Hartsop Hall.md | 14 | Bing | pin at 54.49808658858833, -2.93124192064073 — 54.5000055555556, -2.93046944444444 |
| High Head Chapel.md | 6 | Google (place query) | q=54.783807,-2.927744; center 54.783786,-2.927728, z=15 |
| Holy Trinity Church, Cambridge.md | 8 | Bing | pin at 52.205888888888886, 0.12026388888889983 — 52.2058888888889, 0.120263888888889 |
| Holy Trinity Church, Cambridge.md | 12 | MapChannels | point 52.206106, 0.120334 (z=18) — decision: lat/lon pin without zoom |
| Holy Trinity Church, Cambridge.md | 41 | MapChannels | point 52.195964, 0.122798 (z=18) — decision: lat/lon pin without zoom |
| Huguenot Cemetery, Dublin.md | 8 | Google (centered) | center 53.338681,-6.254885; span 0.00048,0.002146; z=19 |
| Huguenot Cemetery, Dublin.md | 12 | MapChannels | point 53.33855, -6.255164 (z=16) — decision: lat/lon pin without zoom |
| Ive Bank, Ivegill.md | 6 | Bing | pin at 54.78040427279739, -2.9182007831420833 — 54.778647, -2.908459 |
| Ive Bank, Ivegill.md | 10 | Bing | pin at 54.78040427279739, -2.9182007831420833 — 54.778647, -2.908459 |
| Ivegill.md | 8 | Google (place query) | q=54.778663,-2.908394; center 54.778663,-2.908459, z=14 |
| Ivegill.md | 12 | Bing | pin at 54.77886298489646, -2.918297052383423 — Ivegill, Cumbria |
| John Barton of Newcastle-under-Lyme (1737-1836).md | 15 | Google (centered) | center 53.010032,-2.223015; span 0.082421,0.136986; z=12 |
| John Barton of Newcastle-under-Lyme (1737-1836).md | 33 | Google (centered) | center 53.236249,-1.424446; span 0.010249,0.017123; z=15 |
| John Barton the Elder (1754-1789).md | 74 | Google (centered) | center 51.503186,-0.0945; span 0.002004,0.008572; z=17 |
| Mary Irving (1804-1890).md | 14 | Bing | pin at 54.84997856687362, -3.1786007881164524 |
| Mary Irving (1804-1890).md | 18 | Bing | pin at 55.09631621102902, -2.7559591693115193 |
| Mary Irving (1804-1890).md | 30 | Google (centered) | center 54.892545,-2.93394; span 0.000617,0.00107; z=19 |
| Mary Irving (1804-1890).md | 34 | MapChannels | point 54.892545, -2.93394 (z=15) — decision: lat/lon pin without zoom |
| Mary Richardson (1746-1821).md | 20 | Bing | pin at 54.950926651105846, -2.734747648239144 |
| Moorcroft, Weybridge in Surrey.md | 8 | Bing | pin at 51.36454158108362, -0.45929660272574324 — 51.3645527777778, -0.459233333333333 |
| Ormside Hall.md | 13 | Bing | pin at 54.54995745978187, -2.463194137573254 — Ormside Hall, United Kingdom |
| Ormside Hall.md | 71 | Bing | pin at 54.51960683964824, -2.4643809795379723 |
| Ormside Hall.md | 84 | Bing | pin at 54.51659329226183, -2.9330752014160244 |
| Ormside Hall.md | 88 | Bing | pin at 54.6124375876189, -2.821495306396493 |
| Osmaston Manor, Derbyshire.md | 6 | Bing | pin at 52.98298096833469, -1.7013084143392199 |
| Parkwood Mills, Huddersfield.md | 6 | Bing | pin at 53.647046262323286, -1.8351738443915933 |
| Parkwood Mills, Huddersfield.md | 10 | MapChannels | point 53.647937, -1.843466 (z=16) — decision: lat/lon pin without zoom |
| Parsy Close, near Thomas Close.md | 23 | Bing | pin at 54.751917517517704, -2.9002078342088766 — Ivegill, Cumbria |
| Rev. Cecil Barton (1870-1909).md | 57 | Bing | pin at 50.7148643831883, -2.9994163513183647 — Rousdon, Devon |
| Rev. Edward King Elliott (1828-1920).md | 14 | Google (place query) | q=broadwater, sussex; center 50.828764,-0.37405, z=14 |
| Rev. Gerard Barton (1834-1889).md | 20 | Bing | pin at 52.524407290627295, 1.1695725470781326 |
| Robert Barton (1747-1795).md | 17 | Bing | pin at 54.84511656722249, -3.1666128635406543 |
| Robert Barton (1747-1795).md | 21 | MapChannels | point 54.845106, -3.165369 (z=15) — decision: lat/lon pin without zoom |
| Robert Barton (1828-1917).md | 14 | Bing | pin at 54.89235748607737, -2.9321359258079527 |
| Robert Barton (1828-1917).md | 39 | Bing | pin at 54.97174399734663, -2.9394117589052815 |
| Robert Barton (1828-1917).md | 43 | Bing | pin at 55.0582095811342, -2.9234043355044026 |
| Robert de Barton, King's clerk (13th-14thC).md | 37 | Bing | pin at 54.16665757018705, -0.9131118655204729 |
| Robert de Barton, King's clerk (13th-14thC).md | 41 | Bing | pin at 54.12981303150283, -1.047763824462884 |
| Shimla, India.md | 10 | Google (centered) | center 31.104189,77.174642; span 0.005512,0.017145; z=16 |
| Smithills Hall.md | 12 | Bing | pin at 53.60340511667975, -2.4565601348876953 — Smithills Hall, Smithills Dean Road, Bolton, Lancashire BL1 7NP |
| Srinagar, India.md | 10 | Google (centered) | center 34.066028,74.813805; span 0.085322,0.274315; z=12 |
| Srinagar, India.md | 47 | Bing | pin at 34.07007379278853, 74.81232905435003 |
| St. Mary's Church, Tattingstone.md | 10 | Google (centered) | center 51.990635,1.111872; span 0.002643,0.008572; z=17 |
| Tattingstone Rectory, Suffolk.md | 9 | Bing | pin at 51.9900055555556, 1.1120166666666478 — 51.9900055555556, 1.11201666666667 |
| The Grange, Ivegill.md | 6 | Bing | pin at 54.77701872850951, -2.906886518520764 — 54.7783305555556, -2.90658611111111 |
| The portrait of John Barton the Elder.md | 27 | Bing | pin at 54.89375513107407, -2.934707879120597 |
| Thomas Barton (1833-1893).md | 13 | Bing | pin at 54.89146522830386, -2.9113488197326642 |
| Thomas Dougan (d.1797).md | 13 | Google (centered) | center 6.787353,-58.182564; span 0.136367,0.274315; z=12 |
| Thornhaugh, Croydon.md | 6 | Bing | pin at 51.36912111621171, -0.073268582152477 — 51.3813, -0.0543 |
| Whenby, Yorkshire.md | 12 | Bing | pin at 54.13820752672715, -0.9748241305351213 |
| William Barton (1785-1846).md | 22 | Bing | pin at 54.8924596689596, -2.9334716796874982 |
| William Barton (1785-1846).md | 26 | MapChannels | point 54.892189, -2.930802 (z=18) — decision: lat/lon pin without zoom |
| William Barton (1785-1846).md | 36 | Bing | pin at 54.89212918403913, -2.9325838547134397 |
| William Barton (1785-1846).md | 40 | MapChannels | point 54.89234, -2.93273 (z=16) — decision: lat/lon pin without zoom |
| William Barton of Beacon Hill.md | 50 | Bing | pin at 54.78739162299206, -2.8994151217040987 |
| _Broadbent 1976.md | 135 | MapChannels | point 53.654126, -1.849121 (z=15) — decision: lat/lon pin without zoom |
| _Broadbent 1976.md | 151 | MapChannels | point 53.647937, -1.843466 (z=16) — decision: lat/lon pin without zoom |
| _Broadbent 1976.md | 225 | MapChannels | point 53.652202, -1.845833 (z=15) — decision: lat/lon pin without zoom |
| _Broadbent 1976.md | 472 | MapChannels | point 51.512421, -0.149717 (z=15) — decision: lat/lon pin without zoom |
| _Dalston parish records.md | 11 | Google (place query) | q=dalston, cumbria; center 54.841431,-2.984161, z=11 |
| _Dougan 1826.md | 15 | Bing | pin at 18.428393211096363, -64.61045549755858 |
| _Memoirs of John Barton.md | 75 | Google (place query) | q=stoughton sussex; center 50.896537,-0.86174, z=11 |
| _Memoirs of John Barton.md | 251 | Bing | pin at 51.520635785911104, -0.129848169311515 — Keppel Street, London WC1E 6 |
| _Miscellaneous records.md | 57 | Bing | pin at 54.63196606529824, -2.8176089376211166 — Dacre, Cumbria |
| _Miscellaneous records.md | 356 | Bing | pin at 54.59453568915194, -2.626134753227234 — Morland, Cumbria |
| _Miscellaneous records.md | 434 | Bing | pin at 54.88429676563237, -2.9634520411491394 — CA2 6JP, Carlisle, Cumbria |
| _Miscellaneous records.md | 517 | Bing | pin at 54.67691408478287, -2.8086054840087797 — 54.846281, -3.175875 (cid=2A988D526A36CC69!112) |
| _Miscellaneous records.md | 525 | Bing | pin at 54.8440817984148, -3.166776947021475 — 54.846281, -3.175875 (cid=2A988D526A36CC69!112) |
| _Nicolson et al 1777.md | 125 | Bing | pin at 54.54517818569649, -2.4849951324463007 — Ormside Hall, United Kingdom |
| _Penfold.md | 12 | Bing | pin at 54.84997856687362, -3.1786007881164524 |
| _Penfold.md | 16 | Bing | pin at 55.09631621102902, -2.7559591693115193 |
| _Penfold.md | 22 | Bing | pin at 54.845031776706804, -3.1664339299257893 |
| _Penfold.md | 26 | Bing | pin at 54.958023879559306, -2.7197272777557457 |
| _Penfold.md | 40 | Google (centered) | center 54.892545,-2.93394; span 0.000617,0.00107; z=19 |
| _Penfold.md | 44 | MapChannels | point 54.892545, -2.93394 (z=15) — decision: lat/lon pin without zoom |
| _Penfold.md | 48 | Google (centered) | center 54.890499,-2.922192; span 0.002468,0.004281; z=17 |
| _Penfold.md | 52 | Bing | pin at 54.866490613361954, -2.9319214820861728 |
| _Penfold.md | 64 | Bing | pin at 54.86899041580495, -2.962103366851798 |
| _Penfold.md | 84 | Bing | pin at 54.7547538161436, -2.882211158691408 |
| _Penfold.md | 88 | Bing | pin at 54.971980795376666, -2.9396748046264665 — Thomas Close, Thomas Close CA11 9 |
| _Perriam articles and research.md | 30 | Bing | pin at 54.88843643752348, -2.935477972030638 |
| _Perriam articles and research.md | 34 | MapChannels | point 54.890148, -2.936617 (z=17) — decision: lat/lon pin without zoom |
| _Perriam articles and research.md | 120 | Bing | pin at 54.8924596689596, -2.9334716796874982 |
| _Perriam articles and research.md | 124 | MapChannels | point 54.892189, -2.930802 (z=18) — decision: lat/lon pin without zoom |
| _Perriam articles and research.md | 134 | Bing | pin at 54.89212918403913, -2.9325838547134397 |
| _Perriam articles and research.md | 138 | MapChannels | point 54.89234, -2.93273 (z=16) — decision: lat/lon pin without zoom |
| _Perriam articles and research.md | 238 | Bing | pin at 54.88843643752348, -2.935477972030638 |
| _Ronald Barton Diary and Letters.md | 23 | MapChannels | point 51.580816, -0.17684 (z=15) — decision: lat/lon pin without zoom |
| _Ronald Barton Diary and Letters.md | 1003 | Google (centered) | center 51.562779,-0.180175; span 0.001334,0.004286; z=18 |
| _Transactions CWAAS v13 1895.md | 17 | Google (place query) | q=westward cumbria; center 54.793956,-3.130417, z=11 |
| _Transactions CWAAS v6 1882.md | 18 | Bing | pin at 54.356625059291, -2.7560900000000004 — Burneside Hall, United Kingdom |
| _Transactions CWAAS v9 1888.md | 20 | Google (place query) | q=Sebergham; center 54.767424,-3.000641, z=12 |
| _Wheatley 1903.md | 13 | Bing | pin at 54.958023879559306, -2.7197272777557457 |

Notes on this group:

- **Duplicate coverage:** 9 pages embed both a Bing and a MapChannels map of the same or a near-identical point (47 Portland Place London, Elizabeth Barton (1822-1909), Holy Trinity Church Cambridge, Mary Irving (1804-1890), Parkwood Mills Huddersfield, Robert Barton (1747-1795), William Barton (1785-1846), _Penfold, _Perriam articles and research). One of each pair is enough if the goal is a plain link. (Several further pages pair a Google map with a MapChannels map of the same point instead.)
- **Malformed / duplicate URLs:** `Ive Bank, Ivegill.md` embeds the *same* Bing map twice (L6 street style, L10 hybrid style; L10's URL has a leading space in `emid=%20aabfef3d…`). `Thornhaugh, Croydon.md` has `pp=undefined~undefined`. `_Miscellaneous records.md` L517/L525 use Bing `cid=` entity pins.

### B. Map with pins — 33 embeds on 13 pages, 16 distinct custom Google maps

All are legacy `maps.google.(co.uk|com)/maps/ms?…msid=…` "My Maps" embeds. **The pins, outlines and labels live in the custom map on Google's servers, not in the URL** — a plain link preserves only the map ID. The `/maps/ms` embed format is no longer supported by current Google Maps, so these embeds cannot render as they were originally.

| Custom map (id suffix) | Used on | Embeds | What it shows (from page context) |
|---|---|---:|---|
| …c26bdc19c65ecdc7b | Barton (hamlet & parish) L8; Ormside Hall L94 | 2 | "Ormside Barton Connections": Barton hamlet pin, Barton parish outline, Ormside Hall lands |
| …c09e55b3f4668d8a2 | Places.md L34; Whenby, Yorkshire L8 | 2 | "BartonHistory master map" of all places (world view on Places.md) |
| …b76e42d60acfffec8 | _Cecil Barton Mountaineering Journals | 16 | One map, 16 different viewports along the Kashmir tour route |
| …922d2b256e9504fa3 | Parishes of Cumberland and Westmorland | 1 | The parishes of Cumberland and Westmorland |
| …96e337a55ced5c4d9 | The Barton name | 1 | Geographic spread of the Barton name |
| …49a86ae6a518ca6652 | _Broadbent 1976 L88 | 1 | Huddersfield area |
| …49abe9d107869ec674 | _Broadbent 1976 L785 | 1 | India view |
| …947a956d2c61a1a16 | _Emily Dougan's 1856 Sketchbook | 1 | Europe view |
| …96cec8301f8ac4499 | _Memoirs of Emily Elliott L590 | 1 | South India view |
| …9747f9c7e4db860bb | _Memoirs of Emily Elliott L905 | 1 | Italy view |
| …49798e1b74d44c5ae2 | _Memoirs of John Barton L125 | 1 | Cumbria view |
| …97798ab31428b328b | _Memoirs of John Barton L157 | 1 | Wales view |
| …97782227437abcab9 | _Memoirs of John Barton L189 | 1 | Scotland view |
| …49a4c7771672acf026 | _Ronald Barton Diary and Letters L19 | 1 | London/South-east view |
| …4b62bf8c93840d8dcb | _Ronald Barton Diary and Letters L516 | 1 | London view |
| …4916cc50677cb5b8b0 | index.md L18 | 1 | Site places map |

Full per-embed list:

| Page | Line | Provider | Custom map / viewport |
|---|---|---|---|
| Barton (hamlet & parish).md | 8 | Google (custom map) | map …c19c65ecdc7b; viewport 54.568081,-2.622986, z=10 |
| Ormside Hall.md | 94 | Google (custom map) | map …c19c65ecdc7b; viewport 54.57445,-2.60376, z=10 |
| Parishes of Cumberland and Westmorland.md | 9 | Google (custom map) | map …b256e9504fa3; viewport 54.78485,-2.92511, z=11 |
| Places.md | 34 | Google (custom map) | map …5b3f4668d8a2; viewport 31.052934,6.328125, z=2 |
| The Barton name.md | 14 | Google (custom map) | map …7a55ced5c4d9; viewport 53.383328,-4.262695, z=5 |
| Whenby, Yorkshire.md | 8 | Google (custom map) | map …5b3f4668d8a2; viewport 54.055357,-0.995636, z=10 |
| _Broadbent 1976.md | 88 | Google (custom map) | map …e6a518ca6652; viewport 53.655576,-1.83712, z=14 |
| _Broadbent 1976.md | 785 | Google (custom map) | map …d107869ec674; viewport 25.799891,76.464844, z=4 |
| _Cecil Barton Mountaineering Journals.md | 63 | Google (custom map) | map …2d60acfffec8; viewport 34.045832,75.205536, z=10 |
| _Cecil Barton Mountaineering Journals.md | 115 | Google (custom map) | map …2d60acfffec8; viewport 34.045832,74.965553, z=12 |
| _Cecil Barton Mountaineering Journals.md | 140 | Google (custom map) | map …2d60acfffec8; viewport 34.073706,75.086746, z=12 |
| _Cecil Barton Mountaineering Journals.md | 158 | Google (custom map) | map …2d60acfffec8; viewport 34.141646,75.148201, z=12 |
| _Cecil Barton Mountaineering Journals.md | 177 | Google (custom map) | map …2d60acfffec8; viewport 34.132268,75.222359, z=12 |
| _Cecil Barton Mountaineering Journals.md | 199 | Google (custom map) | map …2d60acfffec8; viewport 34.100292,75.300293, z=13 |
| _Cecil Barton Mountaineering Journals.md | 237 | Google (custom map) | map …2d60acfffec8; viewport 34.123316,75.353165, z=13 |
| _Cecil Barton Mountaineering Journals.md | 249 | Google (custom map) | map …2d60acfffec8; viewport 34.076408,75.361748, z=13 |
| _Cecil Barton Mountaineering Journals.md | 274 | Google (custom map) | map …2d60acfffec8; viewport 34.091478,75.415821, z=13 |
| _Cecil Barton Mountaineering Journals.md | 309 | Google (custom map) | map …2d60acfffec8; viewport 34.119337,75.463371, z=14 |
| _Cecil Barton Mountaineering Journals.md | 325 | Google (custom map) | map …2d60acfffec8; viewport 34.099012,75.431099, z=13 |
| _Cecil Barton Mountaineering Journals.md | 337 | Google (custom map) | map …2d60acfffec8; viewport 34.087924,75.465603, z=13 |
| _Cecil Barton Mountaineering Journals.md | 347 | Google (custom map) | map …2d60acfffec8; viewport 34.070436,75.396338, z=14 |
| _Cecil Barton Mountaineering Journals.md | 368 | Google (custom map) | map …2d60acfffec8; viewport 34.018803,75.332909, z=12 |
| _Cecil Barton Mountaineering Journals.md | 382 | Google (custom map) | map …2d60acfffec8; viewport 33.938803,75.29892, z=11 |
| _Cecil Barton Mountaineering Journals.md | 399 | Google (custom map) | map …2d60acfffec8; viewport 33.913734,74.97345, z=10 |
| _Emily Dougan's 1856 Sketchbook.md | 14 | Google (custom map) | map …56d2c61a1a16; viewport 48.166085,8.525391, z=5 |
| _Memoirs of Emily Elliott.md | 590 | Google (custom map) | map …8301f8ac4499; viewport 10.876465,78.112793, z=6 |
| _Memoirs of Emily Elliott.md | 905 | Google (custom map) | map …9c7e4db860bb; viewport 44.527843,8.876953, z=5 |
| _Memoirs of John Barton.md | 125 | Google (custom map) | map …1b74d44c5ae2; viewport 54.648413,-2.911377, z=8 |
| _Memoirs of John Barton.md | 157 | Google (custom map) | map …ab31428b328b; viewport 53.054422,-3.982544, z=8 |
| _Memoirs of John Barton.md | 189 | Google (custom map) | map …227437abcab9; viewport 56.752723,-4.020996, z=7 |
| _Ronald Barton Diary and Letters.md | 19 | Google (custom map) | map …771672acf026; viewport 51.592429,-0.280151, z=10 |
| _Ronald Barton Diary and Letters.md | 516 | Google (custom map) | map …8c93840d8dcb; viewport 51.51118,-0.117915, z=? |
| index.md | 18 | Google (custom map) | map …50677cb5b8b0; viewport 54.638876,-2.697144, z=9 |

### C. Something else — regional overviews with no pin — 5 embeds

Wide-area Google views (z ≤ 11 or very wide span) centered on a region rather than one place. All on person pages, showing regions associated with the sitter.

| Page | Line | Center | Span | Z | Context |
|---|---:|---|---|---:|---|
| John Barton of Dublin (1782-1874).md | 13 | 55.065, -3.597 | 0.31, 0.55 | 10 | Scottish Borders region |
| John Barton of Dublin (1782-1874).md | 17 | 53.349, -6.276 | 0.65, 1.09 | 9 | Wide view over Ireland/Dublin |
| John Barton of Newcastle-under-Lyme (1737-1836).md | 19 | 55.065, -3.597 | 0.31, 0.55 | 10 | Scottish Borders region (same view as above) |
| John Barton of Newcastle-under-Lyme (1737-1836).md | 29 | 54.179, -6.334 | 0.32, 0.55 | 10 | Northern Ireland region |
| Robert Barton (1893-1916).md | 25 | 50.694, 3.187 | 0.13, 0.55 | 11 | Roubaix, France region — page text says he was buried at Roubaix |

## Embeds that exactly match their own page

**Update 2026-12-26: done.** The 32 exact-match embeds on these 24 pages were removed and replaced with `location` front matter coordinates (Bing map center `cp` used as the source). Six pages had conflicting coordinates within their embeds: five are resolved in the PR (Bartons Farm, Ivegill and Parsy Close keep the map center; Parkwood Mills uses the MapChannels center; Ive Bank uses the pushpin, which matches the house by the Ive), and Thornhaugh is recorded as lost in [IRRECOVERABLE.md](IRRECOVERABLE.md) — both candidate pins showed as fields in the period on NLS maps. The tables below are the original inventory. The orphaned Bing/Google widget helper links (`View Larger Map`, `Get Directions`, `View Bird's Eye`) left behind by the removed embeds were also removed; helper links belonging to kept embeds were retained.

**Flag for decision:** place pages whose map embed shows the very place the page is about. 24 place pages, 32 embeds. These are the lowest-information-loss candidates for conversion to a plain link — the page title already names the place, and a link (optionally with the coordinates) preserves everything the embed's URL encodes.

| Page | Embeds | What the map shows |
|---|---:|---|
| 47 Portland Place, London.md | 2 (Bing L10, MapChannels L14) | The address itself (51.5215, -0.1459) |
| Bartons Farm, Thomas Close.md | 1 (Bing L8) | The farm's location near Ivegill |
| Chateau Castelnau.md | 2 (Google L9, MapChannels L13) | The chateau near Uzès, S. France |
| Church Missionary House, Madras.md | 1 (Google L9) | Egmore, Chennai (= Madras) |
| East Leigh House, Havant.md | 1 (Bing L8) | The house's location |
| Hartsop Hall.md | 1 (Bing L14) | The hall's location |
| High Head Chapel.md | 1 (Google L6) | The chapel's coordinates |
| Holy Trinity Church, Cambridge.md | 2 of 3 (Bing L8, MapChannels L12) | The church (the 3rd MapChannels, L41, is the Vicarage at 7 Brookside — a different place in a page section) |
| Huguenot Cemetery, Dublin.md | 2 (Google L8, MapChannels L12) | The cemetery |
| Ive Bank, Ivegill.md | 2 (Bing L6, L10) | The same point twice (duplicate embed, different style) |
| Ivegill.md | 2 (Google L8, Bing L12) | The village |
| Moorcroft, Weybridge in Surrey.md | 1 (Bing L8) | The property |
| Ormside Hall.md | 1 of 5 (Bing L13) | Ormside Hall itself; the other 4 map Breaks Hall, the Patterdale/Hartsop area, the Pooley Bridge area, and the shared "Ormside Barton Connections" pins map |
| Osmaston Manor, Derbyshire.md | 1 (Bing L6) | The manor |
| Parkwood Mills, Huddersfield.md | 2 (Bing L6, MapChannels L10) | The mill |
| Parsy Close, near Thomas Close.md | 1 (Bing L23) | The close |
| Shimla, India.md | 1 (Google L10) | The city |
| Srinagar, India.md | 2 (Google L10, Bing L47) | The city |
| St. Mary's Church, Tattingstone.md | 1 (Google L10) | The church |
| Tattingstone Rectory, Suffolk.md | 1 (Bing L9) | The rectory |
| The Grange, Ivegill.md | 1 (Bing L6) | The property |
| Thornhaugh, Croydon.md | 1 (Bing L6) | The property (URL contains `pp=undefined~undefined`) |
| Whenby, Yorkshire.md | 1 of 2 (Bing L12) | The village (the other embed is the shared master pins map) |
| Broadwater and Worthing Cemetery, Sussex.md | 1 (Bing L6) | The cemetery |

Two **pins maps** also match their page's subject exactly:

- `Parishes of Cumberland and Westmorland.md` — custom map of exactly those parishes (pins/outlines).
- `Barton (hamlet & parish).md` L8 — the "Ormside Barton Connections" map shows the hamlet pin, the parish outline and Ormside Hall lands, directly illustrating the page text. (Its second embed, a Bing map at L12 centered 54.624, -2.802 with `where1=United Kingdom`, is centered ~13 km from the hamlet at ~54.568, -2.623 — worth verifying.)

Related but **not** exact page matches (person/source pages mapping an associated place — same conversion consideration may apply): Edward Wigram (home address), John Barton the Elder, William Barton of Beacon Hill, The portrait of John Barton the Elder (Carlisle), _Dalston parish records (Dalston), _Nicolson et al 1777 (Ormside Hall), _Transactions CWAAS v6 1882 (Burneside Hall), v9 1888 (Sebergham), v13 1895 (Westward), _Wheatley 1903, _Memoirs of John Barton (Stoughton; Keppel Street), Thomas Dougan (Georgetown, Guyana — possible burial place per page text), _Dougan 1826 (Tortola), Robert Barton (1893-1916) (Roubaix).

## Other embeds (0 remaining — all removed or converted)

All URLs match CONVERSION-REVIEW.md one-to-one (see cross-check above); the review lists every URL.

| Type | Count | Pages | Notes |
|---|---:|---:|---|
| Internet Archive book viewer | 87 embeds removed | 33 | 17 prose links made page-specific, 4 book-level matches removed, 66 kept as `[Internet Archive](…)` links to canonical `archive.org/details/<id>/page/<n>/mode/2up` URLs |
| Google Books viewer | 8 embeds removed | 7 | Here-links made page-specific, embed lines removed; Maria Hack embed kept as `[Google Books](…)` link (no here-link existed) |
| YouTube video | 7 embeds removed | 3 | Kept as `[YouTube](…)` links to canonical `youtube.com/watch?v=<id>` URLs |
| Flash object | 1 embed removed | 1 | Kept as `[YouTube](…)` link with start time preserved (`t=220s`) |
| Dipity timeline | 2 items removed | 1 | Embed construct and plain link both removed; service defunct since 2018, timeline unrecoverable — see [IRRECOVERABLE.md](IRRECOVERABLE.md) |

Per-page breakdown:

- **Internet Archive (87 embeds removed):** per-page breakdown unchanged from the review above; treatment summarized in Status.
- **Google Books (8 embeds removed):** Catherine Marsh (1818-1912).md (2); Françoise de Vignolles (1643-1700).md; _Dougan 1826.md; _Penfold.md; _The Citizen (Carlisle periodical).md; John Barton Senior (1789-1852).md — here-links made page-specific, embed lines removed. `Maria Hack (1777-1844).md` had no here-link, so its embed remains as a `[Google Books](…)` link.
- **YouTube (7 embeds removed):** _Billy Barton Diary and Letters.md; _Memoirs of Emily Elliott.md; _Ronald Barton Diary and Letters.md (5) — all kept as `[YouTube](…)` links
- **Flash (1 embed removed):** Charlotte Elliott (1789-1871).md — kept as a `[YouTube](…)` link
- **Dipity (2 items removed):** Timeline.md — see [IRRECOVERABLE.md](IRRECOVERABLE.md)

## Observations for the decision step

1. **Dead services:** MapChannels (21 embeds; single pins kept as lat/lon directives without zoom — decision 2026-12-26) and the legacy Google `/maps/ms` pins embeds (33) cannot render today; the Dipity timeline is unrecoverable (see [IRRECOVERABLE.md](IRRECOVERABLE.md)). For these, the decision is essentially "plain link vs. static reconstruction" — the interactive original is gone.
2. **Pins content is only in the msid:** for the 16 custom Google maps, the pins/outlines/labels exist only on Google's servers. If any of those maps still exist, a link to the current Google My Maps viewer (`google.com/maps/d/viewer?mid=…`) might work; otherwise a static reconstruction would need the pin data recreated by hand.
3. **Exact-match flags above** (32 single-location embeds + 2 pins maps on place pages) are the safest candidates for plain-link conversion.
4. **Duplicate pairs:** 9 pages carry both a Bing and a MapChannels embed of the same point; one per page would suffice for a link.
5. **Untested:** the old `bing.com/maps/embed` format (67 embeds) and Google `output=embed` links (23) may still resolve — worth spot-testing before deciding whether a link preserves a working interactive map.
6. **Internet Archive URLs modernized:** all new IA links use the canonical `https://archive.org/details/<id>/page/<n>/mode/2up` form; the old `/stream/<id>?ui=embed#…` embed URLs have been retired.
