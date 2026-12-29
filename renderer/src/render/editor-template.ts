export function renderEditorTemplate(): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Markdown editor | Barton History</title>
  <link rel="stylesheet" href="static/matcha.css">
  <link rel="stylesheet" href="static/leaflet.css">
  <link rel="stylesheet" href="static/site.css">
  <link rel="stylesheet" href="static/editor/editor.css">
</head>
<body class="editor-page">
  <header class="site-header">
    <a class="site-title" href="index.html">Barton History</a>
    <span>Markdown editor</span>
  </header>
  <main>
    <div class="editor-header">
      <h1>Markdown editor</h1>
      <label class="editor-file-label" for="editor-file">Load Markdown
        <input id="editor-file" type="file" accept=".md,text/markdown">
      </label>
    </div>
    <p id="editor-status" class="editor-status" role="status"></p>
    <p id="editor-error" class="editor-error" role="alert" hidden></p>
    <details id="editor-frontmatter-details">
      <summary>Front matter (read-only)</summary>
      <pre id="editor-frontmatter"></pre>
    </details>
    <div id="editor-toolbar" class="editor-toolbar" role="toolbar" aria-label="Formatting">
      <button type="button" data-command="strong">Strong</button>
      <button type="button" data-command="em">Emphasis</button>
      <button type="button" data-command="strike">Strike</button>
      <button type="button" data-command="code">Code</button>
      <button type="button" data-command="link">Link</button>
      <button type="button" data-command="heading-1">H1</button>
      <button type="button" data-command="heading-2">H2</button>
      <button type="button" data-command="bullet-list">Bullet list</button>
      <button type="button" data-command="ordered-list">Numbered list</button>
      <button type="button" data-command="blockquote">Quote</button>
      <button type="button" data-command="code-block">Code block</button>
      <button type="button" data-command="undo">Undo</button>
      <button type="button" data-command="redo">Redo</button>
    </div>
    <div class="editor-workspace">
      <section class="editor-pane" aria-labelledby="editor-edit-heading">
        <h2 id="editor-edit-heading">Edit</h2>
        <div id="editor-surface"></div>
      </section>
      <section class="editor-pane" aria-labelledby="editor-preview-heading">
        <h2 id="editor-preview-heading">Preview</h2>
        <article id="editor-preview" class="page-content"></article>
      </section>
    </div>
  </main>
  <footer class="site-footer"><p>Changes are kept in memory only.</p></footer>
  <script src="static/leaflet.js" defer></script>
  <script src="static/editor/editor.js" defer></script>
</body>
</html>
`;
}
