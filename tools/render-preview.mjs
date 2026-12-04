import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const require = createRequire(join(root, 'extension', 'package.json'));
const MarkdownIt = require('markdown-it');
const { extendMarkdownIt } = require(join(root, 'extension', 'lib', 'columns.js'));

const markdownPath = join(root, 'examples/03-markdown/index.md');
const outputPath = process.argv[2] || '/tmp/ml-preview/03-preview.html';
const vscodeCssPath = process.argv[3] || '/tmp/vscode-markdown.css';

const markdown = readFileSync(markdownPath, 'utf8');
const designCss = readFileSync(join(root, 'extension/media/design.css'), 'utf8');
const columnsCss = readFileSync(join(root, 'extension/media/columns.css'), 'utf8');

let vscodeCss;
if (existsSync(vscodeCssPath)) {
  vscodeCss = readFileSync(vscodeCssPath, 'utf8');
} else {
  const response = await fetch(
    'https://raw.githubusercontent.com/microsoft/vscode/main/extensions/markdown-language-features/media/markdown.css',
  );
  if (!response.ok) {
    throw new Error(`Could not download VS Code markdown.css: ${response.status}`);
  }
  vscodeCss = await response.text();
  writeFileSync(vscodeCssPath, vscodeCss);
}

const md = new MarkdownIt({ html: true, linkify: true, typographer: true });
extendMarkdownIt(md);
const body = md.render(markdown);

const html = `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>Markdown Layout Preview</title>
<base href="file://${join(root, 'examples/03-markdown')}/">
<style>${vscodeCss}</style>
<style>${designCss}</style>
<style>${columnsCss}</style>
<style>
  body.vscode-body { max-width: 1120px; margin: 0 auto; padding: 40px 32px 72px; }
</style>
</head>
<body class="vscode-body vscode-light">
<div class="markdown-body">${body}</div>
</body>
</html>`;

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, html);
console.log(`wrote ${outputPath}`);
