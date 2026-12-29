# Markdown editor with live preview

## Objective

Add a standalone browser editor for the site's Markdown using ProseMirror. The first iteration provides rich-text editing with a live rendered preview, while keeping every change in memory.

The editor will be available as `renderer/dist/editor.html` after a build. It will not modify files in `markdown/`, call a repository API, or require a backend.

## Current architecture

- `renderer/` is a TypeScript static-site generator. `src/build.ts` reads `markdown/*.md` and writes HTML to `renderer/dist/`.
- `src/render/markdown.ts` uses `marked`, custom directive handling, URL transformation, heading IDs, and sanitization. It currently uses `jsdom`, so it cannot be bundled directly for a browser.
- The corpus uses more than basic Markdown: GFM tables, hard breaks, raw HTML, image metadata attributes, and `:::figure`, `:::location`, and `:::geojson` directives.
- `src/browser/map.ts` and `src/browser/figure-metadata.ts` provide progressive enhancement. Generated static scripts enhance a page once on load; a live preview needs to enhance newly rendered content as well.
- There is no existing browser application, bundler, authentication system, or server-side editing API.

## Scope

### In scope

- Load a Markdown file selected from the user's device, with a built-in sample for trying the editor.
- Edit the Markdown body in ProseMirror with familiar formatting commands and keyboard shortcuts.
- Update a sanitized HTML preview as the document changes.
- Preserve the site's existing Markdown constructs during parsing and serialization, or preserve unsupported constructs explicitly rather than dropping them.
- Reuse the existing rendering behavior for links, images, figures, maps, heading IDs, and sanitization.

### Out of scope for this iteration

- Image upload or image-file selection. Existing image references and metadata remain editable as Markdown/attributes.
- Authentication or user accounts.
- Persisting edits to the repository, including save buttons, filesystem writes, database storage, and repository API calls.
- Automatic loading of repository files from the server. The local file picker is the source-loading mechanism for this static, in-memory version.

## Proposed experience

The editor page has a compact toolbar and two panes:

- **Editor:** a ProseMirror document with headings, paragraphs, lists, block quotes, code, links, emphasis, tables, and the site's custom blocks.
- **Preview:** the rendered article, updated after edits without reloading the page.

A file input loads a local `.md` file. The page shows the current file name, an in-memory modified indicator, and any parse or render errors. On narrow screens, the panes become tabs. There is no save control; reloading or closing the page discards changes.

YAML front matter is preserved verbatim and parsed for preview metadata. The first iteration edits the Markdown body, not the front matter fields. This is an explicit assumption to confirm during plan review.

## Implementation decisions

- Browser bundles are built by `scripts/build-browser.ts` with esbuild and executed through `tsx`. The `pretest` script generates assets before tests, and `src/build.ts` invokes the same browser build before the static build.
- Progressive enhancement source lives in `src/browser/*.ts`. Generated `static/map.js`, `static/figure-metadata.js`, and `static/editor/` files are build outputs and are ignored by git.
- `src/render/markdown-core.ts` is the browser-safe rendering core. The existing `src/render/markdown.ts` remains the Node/`jsdom` wrapper.

## Implementation plan

### 1. Add the editor shell and browser build

Create a browser-only module under `renderer/editor/` for the page bootstrap, schema, Markdown adapter, and preview controller. Add editor-specific CSS while reusing `static/site.css` and `static/matcha.css` where practical.

Add a small browser bundle step using esbuild, executed through the existing `tsx` pipeline by `scripts/build-browser.ts`, rather than introducing a frontend framework. The build should:

1. Bundle the editor TypeScript and CSS into static editor assets.
2. Emit a standalone `editor.html` into the built site.
3. Include those assets in the existing static build and deployment flow.

Keep the editor HTML at the site root of `dist/` so relative preview URLs such as `files/...` and `static/...` resolve like they do on generated pages. If the final bundle layout requires a different URL, add an explicit preview URL resolver rather than relying on the editor page's location.

Add the ProseMirror core packages and the schema/list/Markdown helpers needed by the schema. Reuse the existing `marked` and `dompurify` dependencies for preview rendering. Keep `jsdom` and Node filesystem modules out of the browser bundle.

### 2. Define the ProseMirror schema and Markdown adapter

Use a ProseMirror schema based on the standard document, text, paragraph, heading, list, code, link, emphasis, and image definitions, extended for the site's syntax.

The Markdown adapter will contain explicit parsers and serializers for:

- GFM tables and hard line breaks.
- Existing inline raw HTML, including underline, superscript, subscript, and legacy anchors.
- Image titles and metadata attributes.
- `:::location` and `:::geojson` block directives and their attributes.
- `:::figure` blocks, including their Markdown caption content.

Use raw-block nodes for constructs that should not be edited as arbitrary rich text. Inline raw HTML and image metadata use an editable raw mark so their source remains visible and editable. Unsupported constructs must not disappear during a ProseMirror round trip. Figure directives should support nested Markdown editing if the parser can do so losslessly, with a raw-block fallback for constructs that cannot yet be represented safely.

Add fixture-based tests before connecting the UI. Tests should parse and serialize the representative fixture and verify that supported syntax survives editing and serialization. Exact byte-for-byte preservation is not required for normal Markdown formatting, but no supported construct may be silently lost.

### 3. Share the rendering pipeline with the preview

Refactor the current renderer into a browser-safe core with an injectable DOM adapter:

- The Node build continues to supply `jsdom` and its existing diagnostics/legacy-alias behavior.
- The editor supplies the browser `Document` and browser DOMPurify implementation.
- Node-only inspection and build helpers remain outside the browser entry point.

The preview should serialize the ProseMirror document back to Markdown and pass that Markdown through the shared renderer. It should not render ProseMirror's own HTML directly, because that would bypass the site's link rewriting, directive handling, heading IDs, and sanitization.

For a locally loaded file, use an unknown/empty corpus context and suppress missing-corpus diagnostics. If a corpus manifest is supplied later, the same context can enable the existing red-link and missing-media behavior.

Update the preview after ProseMirror transactions with a short debounce or animation-frame coalescing. Preserve editor selection and scroll position, and show a non-blocking error state if parsing or rendering fails.

### 4. Build the editing interactions

Add:

- A file picker and built-in sample document.
- Toolbar commands and keyboard shortcuts for common formatting.
- ProseMirror history, input rules, and sensible list/code-block behavior.
- A responsive split view and preview error/status area.
- An explicit in-memory modified state; no persistence side effects.

The file reader is the only new input mechanism. It reads text locally in the browser and does not upload the file.

### 5. Refresh preview enhancements

Refactor the progressive enhancement sources in `src/browser/` from one-time page load side effects into reusable enhancement functions that accept a root element.

After each preview render:

- Initialize figure disclosures within the preview root without duplicate listeners.
- Initialize Leaflet maps within the preview root.
- Destroy or detach old map instances before replacing preview content.
- Leave the existing static-page behavior intact by calling the same enhancers on page load.

### 6. Test and document

Add tests for:

- Schema parsing and Markdown serialization, including the representative fixture and custom directives.
- Browser/Node renderer parity for the shared preview pipeline.
- Sanitization of unsafe HTML and URLs.
- Preview updates after editor transactions and recovery from render errors.
- The built editor page and its assets being present in `dist/`.

Run the existing checks plus the new editor checks:

```sh
cd renderer
npm run typecheck
npm test
npm run build
```

Perform a browser smoke test covering local file loading, editing, live preview, figure disclosures, and map rendering. Update `renderer/README.md` with the editor URL, local-file workflow, and the fact that edits are not saved.

## Data flow

```text
Local .md file
  -> front matter preserved / body extracted
  -> Markdown parser
  -> ProseMirror EditorState
  -> edit transaction
  -> Markdown serializer
  -> shared sanitized renderer
  -> live preview + map/figure enhancers
```

## Acceptance criteria

- A user can open the built editor, load a Markdown file, edit the body, and see the preview update without a page reload.
- Common formatting and the existing custom directives survive the editor's parse/serialize cycle.
- Preview output follows the static renderer's sanitization and link behavior.
- Maps and figure disclosures work in the live preview without duplicate initialization.
- No image upload, authentication, save action, repository write, or backend request is introduced.
- Typecheck, tests, and the full static build pass, and the editor is included in the built site.

## Future extensions

Repository loading and saving, authentication, image upload, and front matter editing can be added later behind separate interfaces. The proposed Markdown adapter and shared renderer are intended to keep those extensions independent of the ProseMirror UI.
