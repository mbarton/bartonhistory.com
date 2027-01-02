# Renderer Output vs Original Export HTML — Divergence Review

**Date:** 2026-01-02
**Branch:** `main` (commit `9958374`)
**Scope:** 373 pages built by `renderer/dist/` compared against 373 original export HTML files at repo root.

## Summary

The renderer produces a fundamentally different HTML shell (semantic HTML5 with header/nav/footer, new CSS, new JS) — this is expected as the renderer is a redesign. However, several **unexpected content-level divergences** were found that go beyond the intentional redesign.

---

## A. Expected Divergences (by design)

These differences are intentional consequences of the renderer redesign and markdown pipeline.

| # | Aspect | Original Export | Renderer Output |
|---|--------|----------------|-----------------|
| 1 | Document shell | `<div class="wiki" id="content_view">` | Semantic `<header>`/`<nav>`/`<main>`/`<article>`/`<footer>` |
| 2 | Page title | `BartonHistory - {title}` | `{title} \| Barton History` (index: `Barton History`) |
| 3 | Stylesheets | `static/style.css` | `static/matcha.css` + `static/leaflet.css` + `static/site.css` |
| 4 | Meta tags | `Content-Type` meta | `charset` + `viewport` |
| 5 | Scripts | None | `figure-metadata.js`, `leaflet.js`, `map.js` |
| 6 | Body attributes | None | `class="page page-{type}"`, `data-page-type` |
| 7 | Page heading | No H1 from title | `<h1>{title}</h1>` + `<p class="life-dates">` for persons |
| 8 | Link classes | `wiki_link`, `wiki_link_ext` | Stripped; `red-link` added for missing pages |
| 9 | Heading IDs | `id="toc0"` + `<a name="...">` | GitHub-style slugs (`id="portrait"`), legacy aliases preserved as fallback anchors |
| 10 | Paragraphs | `<br />` for line breaks | `<p>` tags + `<br>` for hard breaks |
| 11 | External link spans | `<span style="...cursor:pointer...">` wrapper | Removed |
| 12 | Images | Plain `<img>` | `<figure class="image-with-metadata">` with `<figcaption>` metadata panel |
| 13 | Figure directives | N/A (raw HTML) | `:::figure` directives processed into structured figures |
| 14 | Quote escaping | `&quot;` | Literal `"` |
| 15 | Link extensions | `.html` | `.md` in source → `.html` in output |
| 16 | Fragment identifiers | `#Charles%20Baron` | `#charles-baron` (slugified), with legacy `#Charles%20Baron` alias preserved |

---

## B. Unexpected Divergences (issues found)

### B1. Literal backslash artifacts — 22 files

**Problem:** Markdown lines ending with a single `\` (intended as a hard line break) that are followed by a **blank line** are rendered as a **literal `\` character** in the output, instead of being treated as end-of-paragraph.

**Root cause:** During HTML→Markdown conversion, `<br />` tags became `\` at end of line. When the original had `<br /><br />` (two line breaks, often around images), the conversion produced `\` at EOL followed by a blank line. In CommonMark, `\` at the end of a paragraph (followed by a blank line) is a literal backslash, not a hard line break.

**Example** (`Alicia Boileau (1779-1851).html`):
```html
<!-- Renderer output (wrong): -->
</figure>\<p></p>

<!-- Original had: -->
<img src="..." /><br />
```

**Affected files (22):**
- Alicia Boileau (1779-1851).html
- Ann (d.1748).html
- Arthur Wilmot Elliott (1841-1862).html
- Barnard Barton (d.1715).html
- Bartons Farm, Thomas Close.html
- Bernard Barton of Carlisle (1728-1773).html
- Charles Arthur Boileau Elliott (1893-1917).html
- Charles Elliott (1776-1856).html
- Editors FAQ.html
- Emily Dougan (1806-1877).html
- High Head Chapel.html
- John Barton (d.1720).html
- John Barton of Ivegill (d.1747).html
- Maria Hack (1777-1844).html
- Mary Irving (1804-1890).html
- Rev. Charles Boileau Elliott (1803-1875).html
- St. Mary's Church, Tattingstone.html
- _Dougan 1826.html
- _John Barton Senior Journals.html
- _John Barton the Elder Correspondence.html
- _Maria Done Correspondence.html
- _Nicolson et al 1777.html

**Recommendation:** Fix the HTML→Markdown conversion to use `  ` (two trailing spaces, the CommonMark hard break) instead of `\` at end of line, or strip `\` at end of paragraph during rendering.

### B2. Empty `<p></p>` tags — 79 files

**Problem:** Blank lines in markdown source are rendered as empty `<p></p>` tags in the output, creating visual noise and invalid-ish HTML around figures.

**Example:**
```html
<p></p><figure class="image-with-metadata">...</figure>
```

**Affected files (79):** Includes Alicia Boileau (6 instances), Bernard Barton of Carlisle (8), Broadwater and Worthing Cemetery (6), and many others.

**Recommendation:** Post-process rendered HTML to remove empty `<p></p>` tags, or adjust the markdown→HTML pipeline to not emit paragraphs for blank lines adjacent to block elements.

### B3. External links lose `target="_blank"` — behavioral change

**Problem:** The original export opens all external links in a new window (`target="_blank" rel="nofollow"`). The renderer strips both attributes. Markdown links like `[text](http://...)` don't carry `target="_blank"`, and the renderer doesn't add it.

**Impact:** External links now open in the same window, changing user experience. The `rel="noopener noreferrer"` is only added to figure metadata source links (35 instances), not to regular external content links.

**Original:**
```html
<a class="wiki_link_ext" href="http://en.wikipedia.org/wiki/Huguenot" rel="nofollow" target="_blank">Huguenot</a>
```

**Renderer:**
```html
<a href="http://en.wikipedia.org/wiki/Huguenot">Huguenot</a>
```

**Recommendation:** Add `target="_blank" rel="noopener noreferrer"` to all external (http/https) links during rendering, matching the original behavior.

### B4. Filename encoding mismatch — 1 file

**Problem:** The original file `FranÃ)oise de Vignolles (1643-1700).html` has a mojibake filename (UTF-8 "Françoise" misencoded as Latin-1). The renderer output uses the correct `Françoise de Vignolles (1643-1700).html`.

**Impact:** The dist filename doesn't match the original export filename. This is actually a fix (the dist name is correct), but it means the file won't match if any tooling expects the original (broken) name.

**Recommendation:** No action needed for the renderer — the dist name is correct. The original file on disk should be renamed.

### B5. `red-link` class reveals 416 broken links — new feature, new information

**Problem:** The renderer adds `class="red-link"` to 416 links across 142 files that point to non-existent pages. The original HTML has no such marking — these links appear identical to working links.

**Impact:** This is a useful new feature (visual indication of broken links), but it also reveals that ~11% of internal links in the corpus are broken. The original site silently had these broken links.

**Samples of missing pages:**
- `Selina FitzHerbert (1806-1888).md` (from Agnes Wright)
- `Marguerite Norma Smith (1884-1979).md` (from Albert Edward Barton)
- `Louisa Jane Dumbell (1841-1879).md` (from Alfred Charles Elliott)
- `Maud Beeching (d.1946).md` (from Alfred Charles Elliott)

**Recommendation:** This is working as designed, but the 416 missing pages represent a content gap that may need attention.

### B6. 35 unresolved fragment identifiers

**Problem:** Links with fragment identifiers (e.g., `#212-216`, `#64`, `#Anchors and Headings`) don't resolve to any heading ID or anchor in the target page. The renderer logs these as diagnostics but the links still appear in output and will not scroll to the correct location.

**Samples:**
- `Bernard Barton of Carlisle.md` → `_Fitzgerald 1849.md#212-216`
- `Church Missionary House, Madras.md` → `_Memoirs of Emily Elliott.md#64`
- `Editors FAQ.md` → `Editors FAQ.md#Anchors and Headings` (self-referential, unresolved)
- `Fanny Barton (1841-1878).md` → `Fanny Barton (1841-1878).md#cite_note-1`

**Recommendation:** These are pre-existing issues in the markdown source (page-number fragments from the original wiki). The renderer's legacy alias system preserves some old anchors but not all fragment formats.

---

## C. Build Diagnostics Summary

From `renderer/render-report.json`:

| Diagnostic | Count |
|------------|-------|
| `missing-page` | 416 |
| `unresolved-fragment` | 35 |
| **Total** | **451** |
| Pages built | 373 |
| Failures | 0 |

---

## D. Conclusion

The renderer's HTML shell differences are entirely expected — it's a deliberate redesign using semantic HTML5, new CSS, and a markdown-based pipeline. However, the following **unexpected issues** should be addressed:

1. **Literal backslash artifacts** (22 files) — markdown conversion artifact from `<br />` → `\` at EOL followed by blank lines
2. **Empty `<p></p>` tags** (79 files) — blank lines rendered as empty paragraphs
3. **External link `target="_blank"` removal** — behavioral regression vs original
4. **Filename encoding** — original file has mojibake name; dist is correct
5. **416 broken internal links** — now visually marked with `red-link` class
6. **35 unresolved fragments** — pre-existing markdown issues
