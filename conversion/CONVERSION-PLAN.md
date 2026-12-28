# Markdown conversion cleanup plan

**Status:** In progress. Non-embed double-bracket constructs, raw HTML cleanup, and encoding fixes are complete. Link repair is partially done (tracking + initial fixes, red links identified as renderer concern). Embedded widgets, image normalization, and anchor convention decision remain outstanding.

## Progress

| Workstream | Status |
|---|---|
| Non-embed double-bracket constructs (128 items) | **Done** — PR #5 |
| Embedded widgets (253 items, review-gated) | Outstanding — needs human review |
| Raw HTML cleanup (`<u>`, `<sup>`, `<a id>`, `<br>`) | **All done.** `<u>`: retain in allowlist. `<sup>`: 7 ordinal suffixes retain in allowlist. `<a id>`: 461 converted from `<a name>`, needs allowlist. `<br>`: all 5 removed. |
| External image normalization | Outstanding — IMAGE-REVIEW.md complete, decisions pending implementation |
| Local image fixes (2 missing targets) | **Done.** Both were filename mismatches: Dora Broadbent image (double space in URL), mdbarton.jpg (extension case `.jpg` → `.JPG`). |
| Caption figures | **Clear candidates done.** 190 image occurrences converted to `:::figure` blocks; 124 judgment entries remain in [CAPTION_REVIEW.md](CAPTION_REVIEW.md). |
| Anchor convention and fragment cleanup | **Partial.** `<a name>` → `<a id>` conversion done (461 anchors). Convention decision (heading IDs vs inline `<a id>`) and full fragment validation still outstanding. |
| Broken link repair (396 items) | **Partial.** Tracking tables created (MISSING.md, MATCHES.md). 11 confirmed matches fixed (44 link replacements). 2 capitalization fixes. 1 page rename fix (Living descendants → Living connections, 12 links). ~363 remaining are red links — renderer concern (added to renderer plan, PR #3). |
| Encoding fixes (mojibake) | **Done.** Renamed `FranÃ]oise` → `Françoise` (filename). Fixed double-encoded UTF-8 in `_Nicolson et al 1777.md` (Â£→£, Â«→«, etc., 44 lines). |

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
| Raw `<a name>` anchors | 461 across 42 pages | **Done:** Converted to `<a id>`. Must be in renderer HTML allowlist. |
| Raw `<br>` tags | 5 across 2 pages | **Done:** All removed (replaced with punctuation/spaces). |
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
  - Update 2026-12-26: the MapChannels embeds were single-location pins; the surviving ones were converted to `:::location` lat/lon directives **without zoom** (decision — no zoom/link follow-up). See [MAP-REVIEW.md](MAP-REVIEW.md).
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

### Named anchors — **Done**

All 461 `<a name="…">` anchors have been converted to `<a id="…">` across 42 files. This is valid HTML5 and preserves all existing fragment identifiers — links like `page.md#42` continue to work unchanged.

**`<a id>` must be included in the renderer's HTML allowlist** alongside `<u>` and `<sup>`.

The renderer should rewrite the `.md` pathname while preserving the fragment. The explicit ID convention (heading IDs vs inline `<a id>`) can be decided independently later; the current `<a id>` form works for both standalone and inline anchors without requiring content changes.

### Table line breaks — **Done**

All five `<br>` tags have been removed:
- `_Dalston parish records.md`: 2 tags replaced with `; ` to separate entries within table cells
- `_Marx 1861-3.md`: 3 tags in table headers replaced with spaces (e.g., `*Weekly pay*`)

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

### Caption presentation — implemented

The caption review ([CAPTION_REVIEW.md](CAPTION_REVIEW.md)) tracks the remaining judgment entries; clear candidates have already been converted. Use a block directive for captions that need more than a short phrase:

```markdown
:::figure
![John Barton and family](../files/john-barton-family.jpg)

John Barton with his family at Holy Trinity Vicarage, 1884.

Back row: Ethel, Jack, Cecil, Jessie and Fred.
:::
```

This is the implemented source representation. It keeps the Markdown source readable and maps to a semantic figure in the renderer and a future ProseMirror `figure` node. GitHub may show the directive markers as plain text; the inner Markdown remains visible.

For rendered output:

- Use `<figure>` with the image and `<figcaption>` directly attached below it. Keep the existing `image-with-metadata` structure as the starting point, but separate visible caption text from credit/license/source metadata.
- Style captions with Matcha's existing muted colors, background, radius, spacing, and smaller-text utilities (`var(--muted)`, `var(--bg-muted)`, `var(--bd-radius)`, and Matcha utility classes). Use border-box sizing and constrain caption/flex children with `min-width: 0` and `max-width: 100%`; allow the caption row to wrap on narrow screens so padding and long text cannot overflow the viewport. Do not introduce a new palette, font, icon font, or CSS framework. Only add layout CSS where Matcha utilities cannot keep the image and caption together.
- Put credit/license/source details in an inline region below the caption row. Use a right-aligned button with an emoji information icon, `aria-expanded`, `aria-controls`, and an accessible label; toggle the region's `hidden` state with a small script. Reuse Matcha button styles and do not use a modal or side panel. Do not place the disclosure inside a flex item, which causes the details to open beside the caption.
- Treat `TODO` and missing licence values as unknown. Do not show a disclosure for images with no usable metadata. Where only some metadata is known, show the icon and list the known details, explicitly marking any unknown licence inside the disclosure.
- Preserve alt text and semantic caption content independently of the visual treatment. The future editor should edit figure/caption nodes rather than raw HTML strings.

A temporary static preview can exercise short/long captions, known metadata, partial metadata, and unknown licences before renderer changes are implemented.

## 4. Repair links, fragments, and encoding

- Address the 396 broken internal links/missing files across 157 pages recorded in the original review, or document explicit exceptions.
- Validate every internal page target, media target, and fragment after the anchor convention is approved and any cleanup is complete.
- Keep source links between Markdown pages as `.md` links with their existing fragments stable; mapping pathnames to public `.html` URLs while preserving fragments belongs in the renderer.
- ~~Fix encoding artifacts such as the mojibake in `markdown/FranÃ§oise de Vignolles (1643-1700).md` and review any affected links.~~ ** Done** (PR #10): renamed `FranÃ§oise` → `Françoise` (filename), fixed double-encoded UTF-8 in `_Nicolson et al 1777.md`.
- Preserve escaped OCR text as text rather than interpreting it as HTML.

## 5. Keep these responsibilities in the renderer

Content cleanup should not move standard rendering behavior into one-off source edits. The renderer should still provide:

- CommonMark backslash hard breaks and GFM tables.
- Internal `.md`-to-`.html` pathname mapping that preserves URL fragments.
- Source-relative `../files/` asset resolution.
- Deterministic IDs for new headings plus the separately approved explicit ID/anchor convention for legacy targets; legacy content must not be rewritten merely to match an undecided slug algorithm.
- DOMPurify sanitization, including for future edits, even after the current corpus is cleaned.
- HTML allowlist including `<u>` (for historical underline emphasis), `<sup>` (for ordinal/abbreviation suffixes), and `<a id>` (for named anchors), styled via CSS.

## Suggested implementation order

1. **~~Review inventories first:~~** prepare the per-map inventory and complete the external-image provenance/licensing table; obtain human decisions before changing the corresponding content. ** Outstanding.**
2. **~~Mechanical markup cleanup:~~** convert regular non-embed links with a tested codemod, excluding maps, other review-gated embeds, and images; manually handle the exceptions. ** Done** (PR #5: 128 constructs resolved).
3. **Anchor convention and fragment cleanup:** ~~approve an explicit ID convention independently of automatic renderer slugs, then update targets and links and run a full fragment check.~~ **Partial.** `<a name>` → `<a id>` conversion done (461 anchors, PR #6). Convention decision (heading IDs vs inline `<a id>`) and full fragment validation still outstanding.
4. **~~Raw formatting cleanup:~~** review underline and superscript by document meaning, then handle the five table `<br>` tags. ** Done** (`<u>` retained in allowlist, `<sup>` partially retained, `<br>` all removed).
5. **Approved embed and image changes:** implement only the recorded map, embed, and image decisions; ~~repair the two missing local targets separately.~~ ** Partial.** Two missing local targets fixed (filename mismatches). Map/embed decisions still outstanding.
6. **Corpus validation:** ~~repair remaining broken links and encoding issues, then scan for all forbidden or unreviewed constructs.~~ ** Partial.** Broken link tracking and initial fixes done (PR #8). Red links identified as renderer concern (PR #3). Encoding fixes done (PR #10). Final corpus scan still outstanding.

Keep each workstream in a separate reviewable commit so content semantics can be reviewed independently from mechanical transformations.

## Acceptance criteria

- Every map and other embedded widget has a recorded review decision; no interactive content is flattened without approval.
- No unreviewed Wikispaces `[[…]]` constructs remain.
- No scripts, event handlers, or unsafe URLs remain; no iframes, objects, or embeds remain unless explicitly reviewed, sanitized, and documented as interactive exceptions.
- Legacy fragment IDs remain stable unless changed under the approved explicit anchor convention, independently of automatic renderer slugs.
- Every external image has a recorded provenance/licensing review and approved treatment before modification; unresolved items remain unchanged and documented.
- All local image targets exist or have documented exceptions.
- Any remaining raw HTML is limited to a documented, minimal allowlist (`<u>`, `<sup>` for ordinal suffixes, `<a id>` for anchors).
- All internal page, media, and fragment links pass validation or have documented exceptions.
- Standard hard breaks and tables remain intact.
- All 373 content pages remain present and render successfully in the future renderer.
- DOMPurify remains enabled regardless of the final source cleanliness.
- Caption and metadata regions stay within the viewport at mobile widths, with no horizontal overflow caused by figure captions or disclosure content.
