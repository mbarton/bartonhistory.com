import {
  baseKeymap,
  chainCommands,
  exitCode,
  setBlockType,
  toggleMark,
  wrapIn,
} from 'prosemirror-commands';
import { history, redo, undo } from 'prosemirror-history';
import { inputRules, textblockTypeInputRule, wrappingInputRule } from 'prosemirror-inputrules';
import { keymap } from 'prosemirror-keymap';
import { splitListItem, wrapInList } from 'prosemirror-schema-list';
import { EditorState, type Command } from 'prosemirror-state';
import type { Node as ProseMirrorNode } from 'prosemirror-model';
import { EditorView } from 'prosemirror-view';
import { splitEditorSource } from './frontmatter.js';
import { editorSchema, parseMarkdown, serializeMarkdown } from './markdown.js';
import { updatePreview } from './preview.js';
import './styles.css';

const sampleSource = `---
title: "Editor sample"
type: page
---

# Welcome to the editor

Edit this **Markdown** and watch the preview update. Use the toolbar or keyboard shortcuts for formatting.

- Local files stay in your browser
- No changes are saved to the repository
- Existing site directives are preserved

| Feature | Status |
| --- | --- |
| Live preview | Ready |
`;

function requiredElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Missing editor element: ${id}`);
  }
  return element as T;
}

const fileInput = requiredElement<HTMLInputElement>('editor-file');
const editorHost = requiredElement('editor-surface');
const previewHost = requiredElement('editor-preview');
const toolbar = requiredElement('editor-toolbar');
const statusHost = requiredElement('editor-status');
const errorHost = requiredElement('editor-error');
const frontMatterHost = requiredElement('editor-frontmatter');
const frontMatterDetails = requiredElement<HTMLDetailsElement>('editor-frontmatter-details');

const schema = editorSchema;
let currentFileName = 'Editor sample';
let modified = false;
let previewTimer: number | undefined;
let view: EditorView;

function createState(doc: ProseMirrorNode) {
  return EditorState.create({
    schema,
    doc,
    plugins: [
      history(),
      keymap({
        'Mod-z': undo,
        'Mod-y': redo,
        'Shift-Mod-z': redo,
        'Mod-b': toggleMark(schema.marks.strong!),
        'Mod-i': toggleMark(schema.marks.em!),
        'Mod-`': toggleMark(schema.marks.code!),
        Enter: chainCommands(exitCode, splitListItem(schema.nodes.list_item!)),
        'Mod-Enter': exitCode,
      }),
      keymap(baseKeymap),
      inputRules({
        rules: [
          textblockTypeInputRule(
            /^(#{1,6})\s$/,
            schema.nodes.heading!,
            (match) => ({ level: match[1]?.length ?? 1 }),
          ),
          wrappingInputRule(/^\s*([-+*])\s$/, schema.nodes.bullet_list!),
          wrappingInputRule(
            /^\s*(\d+)\.\s$/,
            schema.nodes.ordered_list!,
            (match) => ({ order: Number(match[1] ?? 1) }),
          ),
          wrappingInputRule(/^>\s$/, schema.nodes.blockquote!),
        ],
      }),
    ],
  });
}

function showError(error: Error | undefined): void {
  errorHost.textContent = error?.message ?? '';
  errorHost.hidden = !error;
}

function updateStatus(): void {
  statusHost.textContent = `${currentFileName} — ${modified ? 'modified in memory' : 'ready'}`;
}

function renderNow(): void {
  if (previewTimer !== undefined) {
    window.clearTimeout(previewTimer);
    previewTimer = undefined;
  }
  try {
    const markdown = serializeMarkdown(view.state.doc);
    showError(updatePreview(previewHost, markdown));
  } catch (error) {
    showError(error instanceof Error ? error : new Error(String(error)));
  }
}

function schedulePreview(): void {
  if (previewTimer !== undefined) {
    window.clearTimeout(previewTimer);
  }
  previewTimer = window.setTimeout(() => {
    previewTimer = undefined;
    renderNow();
  }, 120);
}

function loadSource(source: string, name: string): void {
  const parsed = splitEditorSource(source);
  currentFileName = name;
  modified = false;
  frontMatterHost.textContent = parsed.frontMatter || 'No front matter';
  frontMatterDetails.hidden = !parsed.frontMatter;
  try {
    view.updateState(createState(parseMarkdown(parsed.body)));
    showError(undefined);
    renderNow();
  } catch (error) {
    showError(error instanceof Error ? error : new Error(String(error)));
  }
  updateStatus();
}

const initial = splitEditorSource(sampleSource);
view = new EditorView(editorHost, {
  state: createState(parseMarkdown(initial.body)),
  dispatchTransaction(transaction) {
    const nextState = view.state.apply(transaction);
    view.updateState(nextState);
    if (transaction.docChanged) {
      modified = true;
      updateStatus();
      schedulePreview();
    }
  },
});

frontMatterHost.textContent = initial.frontMatter;
frontMatterDetails.hidden = !initial.frontMatter;
updateStatus();
renderNow();

fileInput.addEventListener('change', () => {
  const file = fileInput.files?.[0];
  if (!file) {
    return;
  }
  fileInput.value = '';
  file.text()
    .then((source) => loadSource(source, file.name))
    .catch((error: unknown) => showError(error instanceof Error ? error : new Error(String(error))));
});

function run(command: Command): void {
  if (command(view.state, view.dispatch, view)) {
    view.focus();
  }
}

toolbar.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }
  const button = event.target.closest<HTMLButtonElement>('button[data-command]');
  const command = button?.dataset.command;
  if (!command) {
    return;
  }
  switch (command) {
    case 'strong':
      run(toggleMark(schema.marks.strong!));
      break;
    case 'em':
      run(toggleMark(schema.marks.em!));
      break;
    case 'strike':
      run(toggleMark(schema.marks.strike!));
      break;
    case 'code':
      run(toggleMark(schema.marks.code!));
      break;
    case 'link': {
      const href = window.prompt('Link URL');
      if (href) {
        run(toggleMark(schema.marks.link!, { href }));
      }
      break;
    }
    case 'heading-1':
      run(setBlockType(schema.nodes.heading!, { level: 1 }));
      break;
    case 'heading-2':
      run(setBlockType(schema.nodes.heading!, { level: 2 }));
      break;
    case 'bullet-list':
      run(wrapInList(schema.nodes.bullet_list!));
      break;
    case 'ordered-list':
      run(wrapInList(schema.nodes.ordered_list!));
      break;
    case 'blockquote':
      run(wrapIn(schema.nodes.blockquote!));
      break;
    case 'code-block':
      run(setBlockType(schema.nodes.code_block!));
      break;
    case 'undo':
      run(undo);
      break;
    case 'redo':
      run(redo);
      break;
    default:
      break;
  }
});
