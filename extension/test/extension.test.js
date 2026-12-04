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
