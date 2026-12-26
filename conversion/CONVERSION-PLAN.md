# Markdown conversion cleanup plan

**Status:** In progress. Non-embed double-bracket constructs (128 items) have been resolved. Embedded widgets, raw HTML cleanup, image normalization, and link repair remain outstanding.

## Progress

| Workstream | Status |
|---|---|
| Non-embed double-bracket constructs (128 items) | **Done** — PR #5 |
| Embedded widgets (253 items, review-gated) | Outstanding — needs human review |
| Raw HTML cleanup (`<u>`, `<sup>`, `<a name>`, `<br>`) | `<u>`: Decision made (retain in allowlist). `<sup>`: Done (7 ordinal suffixes retain in allowlist, 16 reference markers converted to plain text). `<a name>`, `<br>`: Outstanding |
| External image normalization | Outstanding — IMAGE-REVIEW.md complete, decisions pending implementation |
| Local image fixes (2 missing targets) | Outstanding |
| Anchor convention and fragment cleanup | Outstanding |
| Broken link repair (396 items) | Outstanding |
| Encoding fixes (mojibake) | Outstanding |

## Purpose

Prepare the 373 Markdown content pages for the future renderer by removing Wikispaces-era markup and deciding how to handle the small amount of remaining raw HTML. The preferred end state is ordinary CommonMark/GFM with a small, explicitly documented HTML allowlist where semantics require it.

The counts below come from a fresh pattern audit of `markdown/*.md`, excluding this conversion documentation. Opening HTML tags are counted once per element. The original conversion findings remain in [CONVERSION-REVIEW.md](CONVERSION-REVIEW.md).

## Content inventory

| Construct | Current volume | Recommended treatment |
|---|---:|---|
| Backslash hard-break lines | 16,033 across 173 pages | Keep; this is standard CommonMark and the renderer should support it. |
| GFM tables | 17 across 7 pages | Keep; enable GFM in the renderer and review visual layout. |
| Raw `<u>` tags | 1,114 across 96 pages | **Decision: retain in HTML allowlist.** Renderer should style via CSS. |
| Raw `<sup>` tags | 23 across 6 pages | **Done:** 7 ordinal suffixes retain `<sup>` in allowlist. 16 reference markers converted to plain text. |
| Raw `<a name>` anchors | 461 across 42 pages | Preserve existing fragment IDs until an explicit anchor convention is approved; do not couple cleanup to renderer slugs. |
| Raw `<br>` tags | 5 across 2 pages | Manually rewrite the affected table cells or retain a narrow allowlist. |
| Map embeds | 149 across 69 pages | Inventory pins, routes, overlays, and other content; choose a treatment per map through human review. |
| External Markdown images | 96 across 35 pages; 93 unique URLs on 30 hosts | Hold for human provenance/licensing review in [IMAGE-REVIEW.md](IMAGE-REVIEW.md) before any download or rewrite. |
| Local Markdown images | 341 across 105 pages | Keep source-relative paths; fix the two missing targets. |
| Double-bracket Wikispaces markup (non-embed) | ~~381 across 122 pages~~ **0 remaining** | **Done:** all 128 non-embed constructs resolved (94 double-wrapped links, 21 @ links, 7 image tags, 6 miscellaneous). |
| Double-bracket Wikispaces markup (embeds) | 253 across 101 pages | Review-gated: maps, Internet Archive, Google Books, YouTube, Flash, Dipity require human review before conversion. |

The only actual raw HTML element types found in the content pages are `<u>`, `<sup>`, `<a>`, and `<br>`. Other angle-bracket-looking strings, such as `\<xtld` in the journals, are escaped OCR noise rather than HTML.

## 1. Remove Wikispaces-era markup

### Embedded-widget links

There are 253 `[[Embedded …]](…)` constructs across 101 pages:

- 149 map links across 69 pages: 67 Bing, 61 Google, and 21 MapChannels.
- 87 Internet Archive book-viewer links across 33 pages.
- 8 Google Books links across 7 pages.
- 7 YouTube links across 3 pages.
- 1 Flash object and 1 Dipity embed.

Do not convert these indiscriminately. A plain link preserves the destination URL, but it can lose interactive pins, routes, overlays, viewers, and other context.

#### Maps

Before changing any of the 149 map links, create a per-map inventory recording:

- Referencing page, provider, and current URL.
- Visible content and functionality, including pins, routes, overlays, and labels.
- Whether the current URL still works and what information a plain link would lose.
- Proposed treatment and the reviewer's decision.

Choose a treatment per map through human review:

1. Preserve an interactive embed through an explicitly approved, sanitized iframe allowlist and compatible CSP.
2. Use a reviewed static representation with a link to the interactive original.
3. Use an ordinary Markdown link with an explicit description of what the map contains.

No map content will be changed without that review.

#### Other embedded widgets

Review the Internet Archive, Google Books, YouTube, Flash, and Dipity items individually as well. An ordinary link is suitable only after confirming that it preserves the required information. Do not restore old embed behavior by default; any interactive exception must be explicitly approved, sanitized, and documented.

### Other double-bracket constructs — **Done**

All 128 non-embed double-bracket constructs have been resolved:

- **94 double-wrapped links across 26 pages:** ~~change `[[label](url)]` to `[label](url)`.~~ **Fixed.**
- **21 Wikispaces `@` links across 9 pages:** ~~convert to normal links; inspect malformed URLs manually.~~ **Fixed.**
- **7 wiki image tags across 5 pages:** ~~review them before converting to standard Markdown images and move any sizing requirements to CSS.~~ **Fixed.** Width/height attributes removed; sizing to be handled by renderer CSS.
- **6 miscellaneous constructs across 5 pages:** ~~includes four old footnote references and two malformed/double-wrapped links; clean these manually.~~ **Fixed.**

Corpus scan confirms zero non-embed `[[…]]` constructs remain. The 253 `[[Embedded …]](…)` constructs are tracked separately above and remain review-gated.

## 2. Clean up raw HTML by meaning

### Underline — **Decision: retain `<u>` in HTML allowlist**

**Reviewer decision:** Keep all 1,114 `<u>` tags as-is. Add `<u>` to the renderer's HTML allowlist rather than converting to Markdown emphasis.

Rationale: the underlines occur inside historical transcriptions, quotations, and legal documents where visual underline may carry meaning beyond simple emphasis. Approximately 168 are nested inside existing italic text, making automated conversion to `*` error-prone. Retaining `<u>` preserves the original formatting faithfully.

The renderer should allow `<u>` as a narrow HTML element and apply appropriate styling (e.g., `text-decoration: underline`) via CSS.

The work is concentrated: 519 occurrences are in `markdown/_John Barton the Elder Correspondence.md` and 199 in `markdown/_Maria Done Correspondence.md`, together about 64% of the total.

### Superscript — **Done**

The 23 superscript elements fall into two categories:

**Category B — Ordinal/abbreviation suffixes (7 total): Decision: retain `<sup>` in HTML allowlist.**
These are part of the text itself and genuinely require superscript formatting:
- `Sr Barnard Barton (d.1633).md`: `S<sup>r</sup>` = "Sir" (old abbreviation)
- `_Transactions CWAAS v7 1884.md`: `16<sup>th</sup>`, `B<sup>pd</sup>`, `m<sup>rd</sup>` (Latin/old text ordinal suffixes)

Add `<sup>` to the renderer's HTML allowlist alongside `<u>`, styled via CSS.

**Category A — Footnote/reference markers (16 total): Done.**
These pointed to notes sections that don't exist in the original HTML export (confirmed: no notes sections, no internal `href="#"` links). Removed `<sup>` tags, kept as plain text:
- `High Head Chapel.md`: 4 (`[1]`–`[4]`)
- `Ormside Hall.md`: 7 (`1`–`6`)
- `_Byron letters.md`: 3 (`1`–`3`)
- `_Fitzgerald 1849.md`: 2 (`1`–`2`)

### Named anchors

The 461 named anchors comprise:

- 102 standalone anchors, 84 of which precede a heading.
- 359 inline anchors.
- 149 numeric, page-style names; this category overlaps the preceding counts.

Do not couple source cleanup to an undecided renderer slug format. Relative Markdown links can preserve the page path and fragment, but they cannot define the target ID themselves.

Keep existing fragment identifiers stable for now. Before changing any anchors or incoming links, choose and document an explicit ID convention independently of the renderer's automatic slug algorithm. Approaches to evaluate are:

1. Explicit heading IDs through an approved Markdown convention.
2. A narrowly allowlisted `<a id="…">` form for exceptional inline and numeric targets.
3. Real headings only where they suit the document structure and can retain the approved ID.

The renderer should rewrite the `.md` pathname while preserving the fragment. Only after the convention is approved should targets and links be updated, followed by a full internal-fragment check. Do not delete inline or numeric anchors without checking their incoming links.

About 76% of all anchors are concentrated in three files:

- `markdown/_Ronald Barton Diary and Letters.md`: 159.
- `markdown/_Memoirs of Emily Elliott.md`: 128.
- `markdown/_Cecil Barton Mountaineering Journals.md`: 62.

### Table line breaks

Manually review the five `<br>` tags in `markdown/_Dalston parish records.md` and `markdown/_Marx 1861-3.md`. Replace them with punctuation or rewritten cell content where possible; literal newlines cannot be used inside a GFM table row.

## 3. Normalize images

### External images

Of the 96 external image occurrences, 93 use HTTP and only 3 use HTTPS. This creates likely mixed-content failures on an HTTPS site and leaves the site dependent on old third-party hosts.

Stop for human review before changing any external image. [IMAGE-REVIEW.md](IMAGE-REVIEW.md) inventories the 96 occurrences and 93 unique URLs. Its table records the referencing page, alt text, current URL, source/provenance, licence/permission evidence, proposed action, and review decision; unknowns are marked explicitly rather than inferred.

No images will be downloaded or rewritten until the reviewer approves the relevant row or batch. After approval:

1. Record the verified source and reuse permission.
2. Where approved, download a stable copy into `files/` with a clear filename and update the Markdown.
3. Where localization is not approved or appropriate, verify HTTPS and retain the external image only through an explicit decision.
4. Leave unresolved items unchanged and document them as exceptions.

The renderer should not fetch remote images during build or request handling.

### Local images

Keep the 341 working local image references source-relative and let the renderer resolve them. Fix these two missing targets:

- `markdown/Dora Nicholson (1844-1897).md:19` — the Woodhall Cottage image target.
- `markdown/Living connections.md:32` — `mdbarton.jpg`.

## 4. Repair links, fragments, and encoding

- Address the 396 broken internal links/missing files across 157 pages recorded in the original review, or document explicit exceptions.
- Validate every internal page target, media target, and fragment after the anchor convention is approved and any cleanup is complete.
- Keep source links between Markdown pages as `.md` links with their existing fragments stable; mapping pathnames to public `.html` URLs while preserving fragments belongs in the renderer.
- Fix encoding artifacts such as the mojibake in `markdown/FranÃ§oise de Vignolles (1643-1700).md` and review any affected links.
- Preserve escaped OCR text as text rather than interpreting it as HTML.

## 5. Keep these responsibilities in the renderer

Content cleanup should not move standard rendering behavior into one-off source edits. The renderer should still provide:

- CommonMark backslash hard breaks and GFM tables.
- Internal `.md`-to-`.html` pathname mapping that preserves URL fragments.
- Source-relative `../files/` asset resolution.
- Deterministic IDs for new headings plus the separately approved explicit ID/anchor convention for legacy targets; legacy content must not be rewritten merely to match an undecided slug algorithm.
- DOMPurify sanitization, including for future edits, even after the current corpus is cleaned.
- HTML allowlist including `<u>` (for historical underline emphasis) and `<sup>` (for ordinal/abbreviation suffixes), styled via CSS.

## Suggested implementation order

1. **~~Review inventories first:~~** prepare the per-map inventory and complete the external-image provenance/licensing table; obtain human decisions before changing the corresponding content. ** Outstanding.**
2. **~~Mechanical markup cleanup:~~** convert regular non-embed links with a tested codemod, excluding maps, other review-gated embeds, and images; manually handle the exceptions. ** Done** (PR #5: 128 constructs resolved).
3. **Anchor convention and fragment cleanup:** approve an explicit ID convention independently of automatic renderer slugs, then update targets and links and run a full fragment check. ** Outstanding.**
4. **Raw formatting cleanup:** review underline and superscript by document meaning, then handle the five table `<br>` tags. ** Outstanding.**
5. **Approved embed and image changes:** implement only the recorded map, embed, and image decisions; repair the two missing local targets separately. ** Outstanding.**
6. **Corpus validation:** repair remaining broken links and encoding issues, then scan for all forbidden or unreviewed constructs. ** Outstanding.**

Keep each workstream in a separate reviewable commit so content semantics can be reviewed independently from mechanical transformations.

## Acceptance criteria

- Every map and other embedded widget has a recorded review decision; no interactive content is flattened without approval.
- No unreviewed Wikispaces `[[…]]` constructs remain.
- No scripts, event handlers, or unsafe URLs remain; no iframes, objects, or embeds remain unless explicitly reviewed, sanitized, and documented as interactive exceptions.
- Legacy fragment IDs remain stable unless changed under the approved explicit anchor convention, independently of automatic renderer slugs.
- Every external image has a recorded provenance/licensing review and approved treatment before modification; unresolved items remain unchanged and documented.
- All local image targets exist or have documented exceptions.
- Any remaining raw HTML is limited to a documented, minimal allowlist (`<u>`, `<sup>` for ordinal suffixes, `<a name>`, `<br>`).
- All internal page, media, and fragment links pass validation or have documented exceptions.
- Standard hard breaks and tables remain intact.
- All 373 content pages remain present and render successfully in the future renderer.
- DOMPurify remains enabled regardless of the final source cleanliness.
