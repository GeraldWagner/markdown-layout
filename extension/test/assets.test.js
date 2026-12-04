'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const media = join(__dirname, '..', 'media');

test('design.css contains the refinement tokens and heading hierarchy', () => {
  const css = readFileSync(join(media, 'design.css'), 'utf8');

  assert.match(css, /--md-accent-soft:\s*#e2ebf7/);
  assert.match(css, /--md-accent:\s*#1d5ea8/);
  assert.match(css, /--md-code-bg:/);
  assert.match(css, /--md-inline-code-bg:/);
  assert.match(css, /--md-table-head-bg:/);
  assert.match(css, /--md-h1:/);
  assert.match(css, /--md-h2:/);
  assert.match(css, /\.vscode-body h2\s*\{/);
  assert.match(css, /\.vscode-body pre\s*\{/);
  assert.match(css, /border-radius:\s*var\(--md-radius-card\)/);
  assert.match(css, /--md-body-font:\s*"IBM Plex Serif"/);
  assert.match(css, /font-family:\s*var\(--md-body-font\)/);
  assert.doesNotMatch(css, /font-family:\s*var\(--markdown-font-family/);
  assert.match(css, /--md-bg:\s*#f3f5f8/);
});

test('tables use the wrapper card instead of per-cell corner radii', () => {
  const css = readFileSync(join(media, 'design.css'), 'utf8');

  assert.match(css, /\.md-table-wrap\s*\{[^}]*border:\s*1px solid var\(--md-line\)/s);
  assert.match(css, /\.md-table-wrap\s*\{[^}]*border-radius:\s*var\(--md-radius-card\)/s);
  assert.match(css, /\.md-table-wrap\s*\{[^}]*background:\s*var\(--md-surface\)/s);
  assert.doesNotMatch(css, /thead th:first-child/);
  assert.doesNotMatch(css, /tbody tr:last-child td:first-child/);
});

test('columns.css stacks columns below 860px', () => {
  const css = readFileSync(join(media, 'columns.css'), 'utf8');

  assert.match(css, /\.md-columns\s*\{/);
  assert.match(css, /@media \(max-width: 860px\)/);
  assert.match(css, /grid-template-columns:\s*1fr !important/);
});

test('fonts.css defines the bundled Plex faces', () => {
  const css = readFileSync(join(media, 'fonts.css'), 'utf8');

  assert.match(css, /font-family: 'IBM Plex Sans'/);
  assert.match(css, /font-weight: 400 700/);
  assert.match(css, /font-family: 'IBM Plex Mono'/);
  assert.match(css, /font-family: 'IBM Plex Serif'/);
});

test('preview.js swaps drawio images for dark mode', () => {
  const js = readFileSync(join(media, 'preview.js'), 'utf8');

  assert.match(js, /\.drawio\.svg/);
  assert.match(js, /-dark\.drawio\.svg/);
  assert.match(js, /vscode-dark/);
});

test('preview.js cannot re-trigger its own mutation observer', () => {
  const js = readFileSync(join(media, 'preview.js'), 'utf8');

  // The figure class must not be written when it is already present.
  assert.match(js, /!paragraph\.classList\.contains\('md-figure'\)/);
  // Content and theme observers are separate; the content observer must not
  // watch class attributes (that caused a frozen preview webview).
  assert.doesNotMatch(js, /attributes:\s*true,\s*subtree:\s*true/);
  assert.match(js, /childList:\s*true,\s*subtree:\s*true/);
  assert.match(js, /attributeFilter:\s*\['class'\]/);
  assert.match(js, /requestAnimationFrame/);
});
