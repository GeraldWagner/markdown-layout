'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const media = join(__dirname, '..', 'media');

test('design.css contains the refinement tokens and rules', () => {
  const css = readFileSync(join(media, 'design.css'), 'utf8');

  assert.match(css, /--md-accent-soft:\s*#e2ebf7/);
  assert.match(css, /\.vscode-body pre\s*\{/);
  assert.match(css, /border-radius:\s*10px/);
  assert.doesNotMatch(css, /font-family/);
  assert.doesNotMatch(css, /--md-bg/);
});

test('columns.css stacks columns below 720px', () => {
  const css = readFileSync(join(media, 'columns.css'), 'utf8');

  assert.match(css, /\.md-columns\s*\{/);
  assert.match(css, /@media \(max-width: 720px\)/);
  assert.match(css, /grid-template-columns:\s*1fr !important/);
});
