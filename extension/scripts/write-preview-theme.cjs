'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { normalizeMode, renderCss } = require('../src/preview-theme');

const target = path.join(__dirname, '..', 'media', 'preview-theme.runtime.css');
fs.writeFileSync(target, renderCss(normalizeMode(process.argv[2])), 'utf8');
