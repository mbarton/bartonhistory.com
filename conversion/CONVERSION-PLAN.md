# Markdown conversion cleanup plan

**Status:** Proposed; no content cleanup has been applied yet.

## Purpose

Prepare the 373 Markdown content pages for the future renderer by removing Wikispaces-era markup and deciding how to handle the small amount of remaining raw HTML. The preferred end state is ordinary CommonMark/GFM with a small, explicitly documented HTML allowlist where semantics require it.

The counts below come from a fresh pattern audit of `markdown/*.md`, excluding this conversion documentation. Opening HTML tags are counted once per element. The original conversion findings remain in [CONVERSION-REVIEW.md](CONVERSION-REVIEW.md).

## Content inventory

| Construct | Current volume | Recommended treatment |
|---|---:|---|
| Backslash hard-break lines | 16,033 across 173 pages | Keep; this is standard CommonMark and the renderer should support it. |
| GFM tables | 17 across 7 pages | Keep; enable GFM in the renderer and review visual layout. |
| Raw `<u>` tags | 1,114 across 96 pages | Replace with semantic Markdown where possible; retain a narrow allowlist only where underline is meaningful. |
| Raw `<sup>` tags | 23 across 6 pages | Convert reference markers to ordinary notes/links or retain a narrow allowlist. |
| Raw `<a name>` anchors | 461 across 42 pages | Replace section anchors with headings and updated fragments; define a strategy for inline and numeric anchors. |
| Raw `<br>` tags | 5 across 2 pages | Manually rewrite the affected table cells or retain a narrow allowlist. |
| External Markdown images | 96 across 35 pages; 93 unique URLs on 30 hosts | Localize into `files/` where permitted, or verify and update to HTTPS. |
| Local Markdown images | 341 across 105 pages | Keep source-relative paths; fix the two missing targets. |
| Double-bracket Wikispaces markup | 381 across 122 pages | Convert to standard Markdown links/images or clean up manually. |

The only actual raw HTML element types found in the content pages are `<u>`, `<sup>`, `<a>`, and `<br>`. Other angle-bracket-looking strings, such as `\<xtld` in the journals, are escaped OCR noise rather than HTML.

## 1. Remove Wikispaces-era markup

### Embedded-widget links

There are 253 `[[Embedded …]](…)` constructs across 101 pages:

- 149 map links across 69 pages: 67 Bing, 61 Google, and 21 MapChannels.
- 87 Internet Archive book-viewer links across 33 pages.
- 8 Google Books links across 7 pages.
- 7 YouTube links across 3 pages.
- 1 Flash object and 1 Dipity embed.

Convert them to ordinary Markdown links and do not restore the old iframe/embed behavior:

```md
[[Embedded Google map]](https://example.invalid/map)

[Google map](https://example.invalid/map)
```

### Other double-bracket constructs

- **94 double-wrapped links across 26 pages:** change `[[label](url)]` to `[label](url)`.
- **21 Wikispaces `@` links across 9 pages:** convert to normal links; inspect malformed URLs manually.
- **7 wiki image tags across 5 pages:** convert to standard Markdown images and move any sizing requirements to CSS.
- **6 miscellaneous constructs across 5 pages:** includes four old footnote references and two malformed/double-wrapped links; clean these manually.

Use a tested codemod for the regular forms, followed by a corpus scan that fails on any unreviewed `[[…]]` remainder.

## 2. Clean up raw HTML by meaning

### Underline

The 1,114 underline elements often occur inside historical transcriptions, quotations, and legal documents. Do not blindly replace every `<u>…</u>` with emphasis: nested emphasis and documents where underline itself carries meaning need review.

- Use Markdown emphasis where it preserves the intended semantics.
- Use an appropriate semantic HTML element only if a small allowlist is justified.
- Retain `<u>` only where visual underline is genuinely significant.

The work is concentrated: 519 occurrences are in `markdown/_John Barton the Elder Correspondence.md` and 199 in `markdown/_Maria Done Correspondence.md`, together about 64% of the total.

### Superscript

The 23 superscript elements are primarily reference markers. Prefer ordinary note numbers and Markdown links to a notes section, or plain `[1]`-style references where links are unnecessary. Keep `<sup>` only if the remaining cases genuinely require it.

### Named anchors

The 461 named anchors comprise:

- 102 standalone anchors, 84 of which precede a heading.
- 359 inline anchors.
- 149 numeric, page-style names; this category overlaps the preceding counts.

For section targets, replace the raw anchor with a real heading and update incoming fragments to the renderer's deterministic slug. Do not delete inline or numeric anchors without checking their incoming links. Those cases need one of:

1. A real heading where that suits the document structure.
2. A small explicit anchor-ID convention supported by the renderer.
3. A narrowly allowlisted `<a id="…">` form for exceptional targets.

About 76% of all anchors are concentrated in three files:

- `markdown/_Ronald Barton Diary and Letters.md`: 159.
- `markdown/_Memoirs of Emily Elliott.md`: 128.
- `markdown/_Cecil Barton Mountaineering Journals.md`: 62.

### Table line breaks

Manually review the five `<br>` tags in `markdown/_Dalston parish records.md` and `markdown/_Marx 1861-3.md`. Replace them with punctuation or rewritten cell content where possible; literal newlines cannot be used inside a GFM table row.

## 3. Normalize images

### External images

Of the 96 external image occurrences, 93 use HTTP and only 3 use HTTPS. This creates likely mixed-content failures on an HTTPS site and leaves the site dependent on old third-party hosts.

Preferred approach:

1. Check that reuse is permitted and record provenance where required.
2. Download stable copies into `files/` with clear filenames.
3. Update the Markdown to reference the local copy.
4. Where localization is not appropriate, verify that the host supports HTTPS and update the URL.

The renderer should not fetch remote images during build or request handling.

### Local images

Keep the 341 working local image references source-relative and let the renderer resolve them. Fix these two missing targets:

- `markdown/Dora Nicholson (1844-1897).md:19` — the Woodhall Cottage image target.
- `markdown/Living connections.md:32` — `mdbarton.jpg`.

## 4. Repair links, fragments, and encoding

- Address the 396 broken internal links/missing files across 157 pages recorded in the original review, or document explicit exceptions.
- Validate every internal page target, media target, and fragment after anchor cleanup.
- Keep source links between Markdown pages as `.md` links; mapping them to public `.html` URLs belongs in the renderer.
- Fix encoding artifacts such as the mojibake in `markdown/FranÃ§oise de Vignolles (1643-1700).md` and review any affected links.
- Preserve escaped OCR text as text rather than interpreting it as HTML.

## 5. Keep these responsibilities in the renderer

Content cleanup should not move standard rendering behavior into one-off source edits. The renderer should still provide:

- CommonMark backslash hard breaks and GFM tables.
- Internal `.md`-to-`.html` URL mapping.
- Source-relative `../files/` asset resolution.
- Deterministic heading IDs.
- DOMPurify sanitization, including for future edits, even after the current corpus is cleaned.

## Suggested implementation order

1. **Mechanical markup cleanup:** convert regular embedded links, double-wrapped links, and wiki images with a tested codemod; manually handle the exceptions.
2. **Anchor and fragment cleanup:** normalize section headings, choose the exceptional-anchor convention, and run a full fragment check.
3. **Raw formatting cleanup:** review underline and superscript by document meaning, then handle the five table `<br>` tags.
4. **Image normalization:** localize or upgrade external images and repair the two missing local targets.
5. **Corpus validation:** repair remaining broken links and encoding issues, then scan for all forbidden or unreviewed constructs.

Keep each workstream in a separate reviewable commit so content semantics can be reviewed independently from mechanical transformations.

## Acceptance criteria

- No unreviewed Wikispaces `[[…]]` constructs remain.
- No scripts, iframes, objects, embeds, event handlers, or unsafe URLs remain.
- Any remaining raw HTML is limited to a documented, minimal allowlist.
- All internal page, media, and fragment links pass validation or have documented exceptions.
- External images are local or HTTPS, and all local image targets exist.
- Standard hard breaks and tables remain intact.
- All 373 content pages remain present and render successfully in the future renderer.
- DOMPurify remains enabled regardless of the final source cleanliness.
