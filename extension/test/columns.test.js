'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const MarkdownIt = require('markdown-it');
const { extendMarkdownIt } = require('../lib/columns');

function render(source) {
  const md = new MarkdownIt({ html: true });
  extendMarkdownIt(md);
  return md.render(source);
}

const twoColumns = [
  '::: columns',
  '::: column',
  'Links',
  ':::',
  '::: column',
  'Rechts',
  ':::',
  ':::',
  '',
].join('\n');

test('two equal columns by default', () => {
  const html = render(twoColumns);

  assert.match(html, /class="md-columns"/);
  assert.match(html, /grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.equal((html.match(/class="md-column"/g) || []).length, 2);
});

test('numeric count creates equal columns', () => {
  const html = render([
    '::: columns 3',
    '::: column',
    'A',
    ':::',
    '::: column',
    'B',
    ':::',
    '::: column',
    'C',
    ':::',
    ':::',
  ].join('\n'));

  assert.match(html, /grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/);
  assert.equal((html.match(/class="md-column"/g) || []).length, 3);
});

test('ratio creates weighted columns', () => {
  const html = render([
    '::: columns 1-2',
    '::: column',
    'A',
    ':::',
    '::: column',
    'B',
    ':::',
    ':::',
  ].join('\n'));

  assert.match(html, /grid-template-columns: 1fr 2fr/);
});

test('three-part ratio', () => {
  const html = render([
    '::: columns 2-1-1',
    '::: column',
    'A',
    ':::',
    '::: column',
    'B',
    ':::',
    '::: column',
    'C',
    ':::',
    ':::',
  ].join('\n'));

  assert.match(html, /grid-template-columns: 2fr 1fr 1fr/);
});

test('invalid arguments fall back to two equal columns', () => {
  for (const arg of ['', '0', '1', 'abc', '-2']) {
    const html = render([
      `::: columns ${arg}`,
      '::: column',
      'A',
      ':::',
      '::: column',
      'B',
      ':::',
      ':::',
    ].join('\n'));

    assert.match(
      html,
      /grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/,
      `argument: ${JSON.stringify(arg)}`,
    );
  }
});

test('ratio parts are capped at six', () => {
  const html = render([
    '::: columns 1-2-3-4-5-6-7',
    '::: column',
    'A',
    ':::',
    ':::',
  ].join('\n'));

  assert.match(html, /grid-template-columns: 1fr 2fr 3fr 4fr 5fr 6fr/);
});

test('markdown inside columns is rendered', () => {
  const html = render([
    '::: columns',
    '::: column',
    '- a',
    '- b',
    ':::',
    '::: column',
    '```js',
    'const x = 1;',
    '```',
    ':::',
    ':::',
  ].join('\n'));

  assert.match(html, /<ul>/);
  assert.match(html, /<pre><code class="language-js">/);
});

test('a column outside columns does not throw', () => {
  const html = render(['::: column', 'A', ':::'].join('\n'));

  assert.match(html, /class="md-column"/);
});

test('an unclosed columns block is closed at the end', () => {
  const html = render(['::: columns', '::: column', 'A', ':::'].join('\n'));

  assert.match(html, /class="md-columns"/);
  assert.match(html, /<div class="md-column">/);
});

test('a fence containing ::: does not close the container', () => {
  const html = render([
    '::: columns',
    '::: column',
    '```',
    ':::',
    '```',
    ':::',
    '::: column',
    'B',
    ':::',
    ':::',
  ].join('\n'));

  assert.match(html, /<pre><code>:::\n<\/code><\/pre>/);
  assert.equal((html.match(/class="md-column"/g) || []).length, 2);
});

test('renderer keeps attributes added by other plugins', () => {
  const md = new MarkdownIt({ html: true });

  md.core.ruler.push('test_source_map', (state) => {
    for (const token of state.tokens) {
      if (token.nesting === 1 && token.type.startsWith('md_')) {
        token.attrJoin('class', 'code-line');
      }
    }
  });

  extendMarkdownIt(md);
  const html = md.render(twoColumns);

  assert.match(html, /class="md-columns code-line"/);
});
