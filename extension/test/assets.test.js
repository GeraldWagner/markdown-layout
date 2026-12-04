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
  assert.match(css, /border-radius:\s*6px/);
  assert.match(css, /font-family:\s*var\(--markdown-font-family,\s*"IBM Plex Serif"/);
  assert.match(css, /--md-bg:\s*#f3f5f8/);
});

test('columns.css stacks columns below 720px', () => {
  const css = readFileSync(join(media, 'columns.css'), 'utf8');

  assert.match(css, /\.md-columns\s*\{/);
  assert.match(css, /@media \(max-width: 720px\)/);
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
