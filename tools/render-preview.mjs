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
const args = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
const outputPath = args[0] || '/tmp/ml-preview/03-preview.html';
const vscodeCssPath = args[1] || '/tmp/vscode-markdown.css';
const dark = process.argv.includes('--dark');

const markdown = readFileSync(markdownPath, 'utf8');
const fontsCss = readFileSync(join(root, 'extension/media/fonts.css'), 'utf8').replace(
  /url\('\.\/fonts\//g,
  `url('file://${join(root, 'extension/media/fonts')}/`,
);
const designCss = readFileSync(join(root, 'extension/media/design.css'), 'utf8');
const columnsCss = readFileSync(join(root, 'extension/media/columns.css'), 'utf8');
const previewJs = readFileSync(join(root, 'extension/media/preview.js'), 'utf8');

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

const vscodeVars = dark
  ? `<style>
body.vscode-dark {
  --vscode-editor-foreground: #d4d4d4;
  --vscode-editor-background: #1e1e1e;
  --vscode-textCodeBlock-background: #1e1e1e;
  --vscode-widget-border: #3c3c3c;
  --vscode-textLink-foreground: #3794ff;
  --vscode-descriptionForeground: #9d9d9d;
  --vscode-contrastBorder: #6fc3df;
  background: #1e1e1e;
}
</style>`
  : '';
const bodyClass = dark ? 'vscode-body vscode-dark' : 'vscode-body vscode-light';

const html = `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>Markdown Layout Preview</title>
<base href="file://${join(root, 'examples/03-markdown')}/">
<style>${vscodeCss}</style>
${vscodeVars}
<style>${fontsCss}</style>
<style>${designCss}</style>
<style>${columnsCss}</style>
<style>
  body.vscode-body { max-width: 1120px; margin: 0 auto; padding: 40px 32px 72px; }
</style>
</head>
<body class="${bodyClass}">
<div class="markdown-body">${body}</div>
<script>${previewJs}</script>
</body>
</html>`;

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, html);
console.log(`wrote ${outputPath}`);
