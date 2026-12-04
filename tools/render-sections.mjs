import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const out = '/tmp/ml-preview/sections';
const require = createRequire(join(root, 'extension', 'package.json'));
const MarkdownIt = require('markdown-it');
const { extendMarkdownIt } = require(join(root, 'extension', 'lib', 'columns.js'));

const markdown = readFileSync(join(root, 'examples/03-markdown/index.md'), 'utf8');
const vscodeCss = readFileSync('/tmp/vscode-markdown.css', 'utf8');
const fontsCss = readFileSync(join(root, 'extension/media/fonts.css'), 'utf8').replace(
  /url\('\.\/fonts\//g,
  `url('file://${join(root, 'extension/media/fonts')}/`,
);
const designCss = readFileSync(join(root, 'extension/media/design.css'), 'utf8');
const columnsCss = readFileSync(join(root, 'extension/media/columns.css'), 'utf8');
const previewJs = readFileSync(join(root, 'extension/media/preview.js'), 'utf8');

const sections = [];
let current = { title: 'intro', lines: [] };
for (const line of markdown.split('\n')) {
  if (line.startsWith('## ')) {
    if (current.lines.some((l) => l.trim())) {
      sections.push(current);
    }
    current = { title: line.slice(3).trim(), lines: [line] };
  } else {
    current.lines.push(line);
  }
}
if (current.lines.some((l) => l.trim())) {
  sections.push(current);
}

function slugify(value) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const md = new MarkdownIt({ html: true, linkify: true, typographer: true });
extendMarkdownIt(md);

const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const widthsArg = process.argv.find((arg) => arg.startsWith('--widths='));
const widths = widthsArg ? widthsArg.split('=')[1].split(',').map(Number) : [1440, 1024, 768, 390];
const onlyArg = process.argv.find((arg) => arg.startsWith('--only='));
const only = onlyArg ? onlyArg.split('=')[1] : '';
const sectionFiles = [];

mkdirSync(out, { recursive: true });

const selected = only
  ? sections.filter((section) => slugify(section.title).includes(only))
  : sections;

for (const section of selected) {
  const slug = slugify(section.title) || 'section';
  const body = md.render(section.lines.join('\n'));
  const html = `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>${section.title}</title>
<base href="file://${join(root, 'examples/03-markdown')}/">
<style>${vscodeCss}</style>
<style>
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
</style>
<style>${fontsCss}</style>
<style>${designCss}</style>
<style>${columnsCss}</style>
</head>
<body class="vscode-body vscode-dark">
<div class="markdown-body">${body}</div>
<script>${previewJs}</script>
</body>
</html>`;

  const htmlPath = join(out, `${slug}.html`);
  writeFileSync(htmlPath, html);
  sectionFiles.push({ slug, htmlPath });

  for (const width of widths) {
    execFileSync(
      chrome,
      [
        '--headless',
        '--disable-gpu',
        '--hide-scrollbars',
        '--force-device-scale-factor=1',
        `--screenshot=${join(out, `${slug}-${width}.png`)}`,
        `--window-size=${width},2200`,
        `file://${htmlPath}`,
      ],
      { stdio: 'ignore' },
    );
  }
  console.log(`${slug}: ${widths.join(', ')}`);
}

console.log(`wrote ${sectionFiles.length * widths.length} screenshots to ${out}`);
