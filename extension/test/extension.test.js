'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const MarkdownIt = require('markdown-it');
const extension = require('../extension');

test('activate exposes extendMarkdownIt', () => {
  const plugin = extension.activate();
  const md = new MarkdownIt();

  assert.equal(typeof plugin.extendMarkdownIt, 'function');
  assert.equal(plugin.extendMarkdownIt(md), md);
});

test('manifest contributes styles and the preview script', () => {
  const pkg = require('../package.json');

  assert.deepEqual(pkg.contributes['markdown.previewStyles'], [
    './media/fonts.css',
    './media/design.css',
    './media/columns.css',
  ]);
  assert.deepEqual(pkg.contributes['markdown.previewScripts'], ['./media/preview.js']);
  assert.equal(pkg.contributes['markdown.markdownItPlugins'], true);
});
