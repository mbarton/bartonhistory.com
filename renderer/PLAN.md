# Barton History renderer — implementation plan

**Status:** Proposed; review before implementation.

## 1. Current state and constraints

- `markdown/` contains 374 Markdown files: 373 corresponding legacy site pages plus `CONVERSION-REVIEW.md`, which appears to be an internal report.
- Every Markdown file has `title` and `type` front matter. Person pages may also have `birth_year`, `death_year`, and `portrait`.
- Internal links commonly use percent-encoded, root-relative-looking filenames such as `Living%20connections.md`; fragments and legacy casing must continue to work.
- The content is not clean, generic Markdown. It includes GFM tables, backslash line breaks, raw `<u>`, `<sup>`, and `<a name>` elements, external images, and legacy embeds that were converted to links.
- `markdown/CONVERSION-REVIEW.md` already records 396 broken internal links/missing files, so missing targets cannot be a fatal build error in the first version.
- `files/` contains 299 files (about 105 MiB), mostly images but also a PDF and two extensionless cached images. The largest file is about 16.8 MiB.
- The repository currently deploys the entire repository, including legacy root HTML, through GitHub Pages (`.github/workflows/static.yml`).

## 2. Goals

1. Add a self-contained TypeScript project in `renderer/`.
2. Render the Markdown and front matter on disk into complete HTML pages.
3. Use Hono for the HTTP service, with a Node entry point for local use.
4. Sanitize rendered content with DOMPurify.
5. Style semantic HTML with a locally served, pinned copy of `matcha.css` plus a small site-specific stylesheet.
6. Preserve existing page URLs and pass local media through as static assets without transformation.
7. **Render image metadata attributes** (`{credit="…" license="…" source="…"}`) below each image, displaying credit, license, and source link.
8. Produce the same deployable artifact for Node and Cloudflare Workers, keeping platform-specific code at the edges.
9. Make the full-corpus build observable through tests and diagnostics before changing production deployment.

## 3. Non-goals for the first version

- No Markdown content cleanup or repair of legacy links/embeds.
- No deletion or overwrite of the existing root HTML files.
- No image resizing, optimization, remote image fetching, or media migration to R2.
- No search, comments, authentication, editing, or dynamic collections.
- No production deployment, DNS change, or GitHub Pages cutover as part of implementation.
- **No interactive map rendering (Leaflet, tile layers, GeoJSON overlays).** Map directives (`:::location`, `:::geojson`) render as static "map coming soon" placeholders; actual map implementation is follow-up work.

## 4. Recommended architecture

Use **build-time rendering for both local serving and Cloudflare Workers**:

```text
markdown/*.md ─┐
files/* ───────┼─> Node build/render pipeline ─> renderer/dist/
renderer/public/* ─┘                                  │
                                                      ├─> Hono + Node asset adapter (local)
                                                      └─> Hono + Workers Assets adapter
```

The Node build reads the source from disk, renders and sanitizes every included page, copies public assets, and writes a complete site to `renderer/dist/`. The Hono application serves that artifact through a small asset-store interface:

- **Node:** read files from `renderer/dist/` and serve them with `@hono/node-server` on loopback for development.
- **Cloudflare Workers:** fetch the same files through the Workers Assets binding.
- **Shared:** routing, method handling, security headers, not-found responses, and cache policy live in the platform-neutral Hono app.

This is preferable to rendering on each Worker request because Workers has no Node filesystem, and the proposed server-side DOMPurify setup uses `jsdom`, which should remain in the Node build rather than the Worker bundle. It also means the exact HTML tested locally is the HTML deployed.

**Review point:** if on-request Markdown rendering in Node is a firm requirement, the Node adapter can later gain a development-only render-from-source path; the production Workers path should still use pre-rendered output.

## 5. Proposed project layout

```text
renderer/
  PLAN.md
  package.json
  package-lock.json
  tsconfig.json
  wrangler.jsonc
  src/
    app.ts                 # Shared Hono application
    node.ts                # Node HTTP entry point
    worker.ts              # Cloudflare Workers entry point
    build.ts               # Node-only full-site build
    assets.ts              # Asset-store interface and shared types
    node-assets.ts         # Filesystem asset adapter
    worker-assets.ts       # Workers Assets adapter
    render/
      frontmatter.ts
      markdown.ts
      links.ts
      directives.ts         # Custom block directives (:::location, :::geojson)
      image-metadata.ts     # Image {credit, license, source} attribute parsing
      sanitize.ts
      template.ts
      site-build.ts
  public/
    static/
      matcha.css           # Pinned/vendored, with its license
      site.css             # Barton History layout and content overrides
  test/
    fixtures/
    render.test.ts
    links.test.ts
    sanitize.test.ts
    app.test.ts
    build.test.ts
  dist/                    # Generated and gitignored
```

Keep filesystem access, `jsdom`, and build-only dependencies out of `app.ts` and `worker.ts` so platform boundaries remain explicit.

## 6. Libraries and tooling

| Purpose | Recommendation |
|---|---|
| Runtime | Node.js 22 LTS, TypeScript, ESM; pin versions through `package-lock.json` |
| HTTP | Hono and `@hono/node-server` |
| Front matter | `gray-matter`, with explicit runtime validation and TypeScript types |
| Markdown | `marked` with GFM enabled; small renderer extensions for heading IDs, links, custom block directives (`:::location`, `:::geojson`), and image metadata attributes (`{credit, license, source}`) |
| Heading slugs | `github-slugger`, supplemented by legacy-anchor aliases where needed |
| Sanitization | DOMPurify with `jsdom`, isolated to the Node build |
| Tests | Vitest, including Hono `app.request()` tests and temporary-directory build fixtures |
| Checks | `tsc --noEmit`, Vitest, and a full production build |
| Workers | Wrangler and Workers Static Assets; no Worker-specific rendering framework |

`marked` is the most direct fit here: it handles the required GFM constructs, permits the legacy inline HTML that must be preserved, and has a small API for customizing headings, links, and images.

## 7. Rendering pipeline

1. **Discover and validate source files**
   - Read top-level `markdown/*.md` using an explicit sorted manifest.
   - Render the 373 legacy content pages by default; exclude `CONVERSION-REVIEW.md` and `convert.py` through configuration rather than an undocumented special case.
   - Validate required `title`/`type`, known optional fields, safe output names, and duplicate destinations.
   - Fail the build for malformed front matter, path traversal, or output collisions.

2. **Parse Markdown**
   - Separate front matter with `gray-matter`.
   - Render GFM with raw HTML enabled so existing underline, superscript, and anchor content is not discarded prematurely.
   - Preserve backslash hard breaks and tables.
   - Add deterministic heading IDs without removing explicit legacy anchors.
   - Parse custom block directives (`:::location`, `:::geojson`) and replace them with placeholder elements (see section 9).
   - Parse image metadata attributes (`{credit="…" license="…" source="…"}`) and wrap images in `<figure>` elements with `<figcaption>` (see section 8).

3. **Transform URLs in the parsed document**
   - Rewrite internal page links ending in `.md` to the corresponding root-level `.html` URL.
   - Preserve percent encoding, query strings, and fragments; do not decode and re-encode names unnecessarily.
   - Rewrite local `../files/...` and equivalent source-relative media paths to `/files/...`.
   - Leave external HTTP(S), `mailto:`, existing `.html`, and fragment-only links intact.
   - Reject unsafe URL schemes and paths escaping the site root.
   - **Render "red links":** when an internal `.md` link target does not exist in the source manifest, render the link with a `red-link` CSS class so it is visually distinguishable (similar to Wikipedia red links). The link text is preserved; only the styling changes. Missing targets continue to be recorded as diagnostics, not fatal errors.
   - Record missing page/media targets and unresolved fragments as diagnostics, not fatal errors initially.

4. **Preserve anchor compatibility**
   - Convert allowed legacy `<a name="...">` anchors to elements with both `id` and `name` where appropriate.
   - Compare generated heading IDs with fragments used by the corpus and existing legacy HTML.
   - Emit minimal alias anchors for known legacy IDs/casing when the normal slug differs.
   - Add a corpus test that reports any remaining unresolved internal fragment.

5. **Sanitize**
   - Sanitize the rendered body fragment with DOMPurify before placing it in the trusted page template.
   - Allow normal Markdown output plus the required legacy formatting: links, images, lists, tables, `<u>`, `<sup>`, `<sub>`, and named anchors.
   - Allow `<figure>`, `<figcaption>`, and `<div class="map-placeholder">` elements with their associated classes and `data-directive` attributes for image metadata and map placeholders.
   - Remove scripts, event handlers, unsafe URL schemes, `object`, `embed`, `iframe`, forms, and unsafe inline styles.
   - Escape all front-matter values used by the template; do not treat front matter as trusted HTML.
   - Add `noopener`/`noreferrer` when external links open in a new tab.

6. **Apply the HTML template**
   - Emit UTF-8 HTML with viewport metadata, a descriptive `<title>`, canonical site navigation, semantic `header`/`nav`/`main`/`article` elements, and a simple footer.
   - Load `/static/matcha.css` before `/static/site.css`.
   - Use `title` for the document title and visible page heading, avoiding a duplicate heading on the home page.
   - Expose `type` as a page class/data attribute. Initially show a compact life-dates line for person pages when years exist.
   - Do **not** automatically inject `portrait` in the first pass: many person bodies already display the same image, so doing so would duplicate it. Keep it available in the parsed page model for a later index/card feature.
   - Map directives (`:::location`, `:::geojson`) have already been replaced with placeholder elements during parsing; no further action needed at template time.

7. **Write the site**
   - Write each page as `renderer/dist/<original-basename>.html`, preserving current filenames and the legacy `.html` URL scheme; `/` serves `index.html`.
   - Copy `renderer/public/` into `dist/`.
   - Copy `files/` unchanged to `dist/files/` so images, the existing PDF, and extensionless cached assets keep working.
   - Leave external image URLs unchanged and include them in the diagnostic report.
   - Print a concise summary: pages written, assets copied, warnings by category, and failures. Optionally write the full report to `dist/render-report.json` for inspection, but do not deploy that report publicly.

## 8. Image metadata attributes (hard requirement)

Images in the Markdown corpus carry inline metadata attributes in markdown-it-attr style:

```markdown
![alt text](../files/image.jpg "title"){credit="Author Name" license="CC BY-SA 2.0" source="https://example.com/photo"}
```

The renderer **must** parse these attributes and render them below the image as a caption/credit block:

- **`credit`**: the person or organization credited for the image. Rendered as text.
- **`license`**: the license identifier (e.g., `CC BY-SA 2.0`, `TODO`). Rendered as text. `TODO` values are rendered as-is (they indicate unresolved licensing).
- **`source`**: a URL to the original source. Rendered as a clickable link with `noopener`/`noreferrer`.

Rendered output structure:

```html
<figure class="image-with-metadata">
  <img src="/files/image.jpg" alt="alt text" title="title" />
  <figcaption class="image-metadata">
    <span class="credit">Credit: Author Name</span>
    <span class="license">License: CC BY-SA 2.0</span>
    <a href="https://example.com/photo" class="source" rel="noopener noreferrer">Source</a>
  </figcaption>
</figure>
```

Only render the `<figcaption>` when at least one of `credit`, `license`, or `source` is present. Attributes may appear in any order and any subset may be present. The `{...}` attribute block immediately follows the image reference with no whitespace.

## 9. Map directive placeholders

The Markdown corpus contains custom block directives for maps that were converted from legacy embeds:

```
:::location lat=54.893450 lon=-2.937414
:::geojson src="../files/geo-json/<msid>.geojson" lat=54.568081 lon=-2.622986 z=10 [pin="Pin name"]
```

For the first version, these directives **must** be parsed and replaced with a static placeholder:

```html
<div class="map-placeholder" data-directive="location">
  <span class="map-placeholder-text">Map coming soon</span>
</div>
```

- `:::location` directives render a placeholder with `data-directive="location"`.
- `:::geojson` directives render a placeholder with `data-directive="geojson"`.
- The placeholder should be visually distinct (e.g., dashed border, muted background) but not intrusive.
- Actual map rendering (Leaflet.js with Esri World Imagery, GeoJSON layer loading) is follow-up work and is explicitly out of scope for the first version.
- The directive attributes (`lat`, `lon`, `z`, `src`, `pin`) are parsed and stored in data attributes for future use but not displayed.

## 10. Styling and static assets

- Vendor a pinned `matcha.css` and its license instead of relying on a third-party CDN at runtime.
- Add only the overrides needed for the site shell, readable long-form articles, responsive images, wide tables, navigation, person metadata, red links (`.red-link` class for internal links to non-existent pages), image metadata captions (`.image-metadata`), and map placeholders (`.map-placeholder`).
- Use semantic HTML so Matcha provides most of the default typography and controls.
- Ensure images scale down on small screens without changing their source files.
- Serve correct MIME types for HTML, CSS, images, PDFs, and extensionless assets; use conservative caching until filenames can be fingerprinted.
- Audit the copied media against current Workers Assets file-size/count limits during implementation. The 16.8 MiB largest file is expected to fit current per-file limits, but this must be verified rather than assumed. Any required R2 migration is follow-up work.

## 11. Hono service behavior

- Support `GET` and `HEAD`; return 405 for unsupported methods.
- Map `/` to `/index.html` and resolve other URLs to generated pages or static assets.
- Normalize percent-encoded paths safely and prevent traversal outside the asset root.
- Return a styled, simple 404 page for missing content; do not silently fall back to `index.html`.
- Add baseline headers such as `X-Content-Type-Options: nosniff` and a restrictive CSP compatible with the sanitized content and locally hosted CSS.
- Keep the shared app independent of Node APIs so the same request tests run against both asset adapters.

## 12. Verification strategy

### Unit and fixture tests

- Front matter parsing, optional person fields, malformed input, and escaping.
- GFM tables, hard breaks, raw underline/superscript, and heading IDs.
- `.md` to `.html` rewriting with spaces, punctuation, Unicode, query strings, and fragments.
- Red link rendering: internal `.md` links to non-existent pages receive the `red-link` CSS class; existing pages do not.
- Local media path rewriting and external URL preservation.
- Image metadata attributes: parsing of `{credit, license, source}` in all orders and subsets; `<figure>`/`<figcaption>` rendering; `TODO` license values; `noopener`/`noreferrer` on source links.
- Map directive placeholders: `:::location` and `:::geojson` directives render as `.map-placeholder` divs with correct `data-directive` attributes; directive attributes are stored but not displayed.
- DOMPurify attacks and regressions: scripts, event attributes, `javascript:`, unsafe embeds, allowed legacy anchors/formatting, and allowed figure/figcaption/map-placeholder elements.
- Home/page/person rendering and duplicate-heading/portrait behavior.
- Hono `GET`, `HEAD`, 404, 405, MIME types, traversal attempts, and security headers.

### Full-corpus checks

- Build all included real Markdown files, not only fixtures.
- Assert the expected page count and that every legacy content page has an output.
- Crawl generated HTML for internal page, media, and fragment targets; compare warning counts with the known conversion report and review new categories.
- Smoke-test representative home, person, place, long memoir, table, Unicode filename, and image-heavy pages against their legacy equivalents.
- Run the Node service and Workers preview locally and request the same representative URLs from both.

### Required commands

```sh
cd renderer
npm ci
npm run typecheck
npm test
npm run build
npm run dev          # loopback Node preview
npm run preview:worker  # local Wrangler preview; no public tunnel
```

## 13. Implementation phases

1. **Scaffold and prove the pipeline**
   - Create the package, TypeScript configuration, test runner, fixtures, and shared types.
   - Implement front matter, Markdown, sanitization, and the base template.
   - Implement image metadata attribute parsing and `<figure>`/`<figcaption>` rendering.
   - Implement custom block directive parsing and map placeholder rendering.
   - Exit criterion: representative fixtures render safely and all tests/typechecks pass.

2. **Add corpus-compatible links and assets**
   - Implement URL rewriting, legacy anchor aliases, static copying, and diagnostics.
   - Run the full corpus and triage differences from the known conversion issues.
   - Exit criterion: all 373 intended pages build; no new unresolved-link category is unexplained.

3. **Add the Hono Node service**
   - Implement the shared app, filesystem adapter, Node entry point, 404/405 behavior, and headers.
   - Exit criterion: the generated site works end to end on loopback and adapter tests pass.

4. **Apply Matcha and the site shell**
   - Vendor Matcha, add the small override stylesheet, and refine semantic navigation/metadata.
   - Check representative pages at mobile and desktop widths.
   - Exit criterion: readable responsive pages without changes to Markdown content.

5. **Add the Cloudflare target**
   - Add the Workers asset adapter, Worker entry point, Wrangler configuration, and local preview script.
   - Verify asset limits, MIME types, cache behavior, and parity with Node.
   - Exit criterion: the same `dist/` artifact passes the representative smoke suite in both runtimes.

6. **Add CI and document release**
   - Run install, typecheck, tests, and full build on changes to `renderer/`, `markdown/`, `files/`, or `static/`.
   - Document build/preview/deployment commands and required Cloudflare configuration without committing credentials.
   - Leave the existing GitHub Pages workflow and production DNS unchanged pending a separate cutover decision.

## 14. Decisions requested in review

1. **Rendering model:** approve build-time rendering for both Node and Workers, rather than rendering Markdown on every request.
2. **URLs:** preserve existing root-level `.html` filenames for the first release; clean URLs can be added later with redirects.
3. **Internal report:** exclude `markdown/CONVERSION-REVIEW.md` from the public site by default.
4. **Known content issues:** allow the initial build to warn about existing broken links/missing media instead of blocking on them; render internal links to non-existent pages with a `red-link` CSS class.
5. **Image metadata:** confirm that `license="TODO"` values are rendered as-is (indicating unresolved licensing) rather than hidden or replaced.
6. **Map placeholders:** confirm that `:::location` and `:::geojson` directives render as static "Map coming soon" placeholders in the first version, with actual map rendering deferred to follow-up work.
7. **Release:** implement and locally verify Cloudflare support first, but do not deploy or replace GitHub Pages until a separate cutover review.

## 15. Definition of done

The implementation is ready for release review when the real corpus builds deterministically, all tests and typechecks pass, legacy page/media URLs work in both Node and Workers previews, sanitization tests pass, image metadata attributes render correctly below images, map directives render as placeholders, remaining content warnings are documented, and no production deployment or legacy content deletion has occurred.
