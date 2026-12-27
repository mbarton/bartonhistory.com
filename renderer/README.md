# Barton History renderer

The renderer builds the Markdown corpus into a static site in `renderer/dist/`.

## Build and test

From the repository root:

```sh
cd renderer
npm ci
npm run typecheck
npm test
npm run build
```

The full build writes the site to `renderer/dist/` and the private diagnostics report to `renderer/render-report.json`.

## Preview

Serve the repository root so the site is available at the same subfolder path used in production:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000/renderer/dist/>.

## Deployment

Pull request checks run when `renderer/`, `markdown/`, or `files/` changes, and when either renderer workflow changes. They install dependencies, typecheck, run the tests, and complete a full build.

Pushing to `main` runs the **Deploy static content to Pages** workflow. It builds the renderer and includes `renderer/dist/` in the existing GitHub Pages deployment without changing the legacy root pages or DNS:

```sh
git push origin main
```

The renderer is then available at <https://mbarton.github.io/bartonhistory.com/renderer/>. The workflow can also be run manually from the GitHub Actions tab.
