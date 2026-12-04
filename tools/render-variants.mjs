import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const out = join(root, 'examples/03-markdown/variants');
const require = createRequire(join(root, 'extension', 'package.json'));
const MarkdownIt = require('markdown-it');
const { extendMarkdownIt } = require(join(root, 'extension', 'lib', 'columns.js'));

const markdown = readFileSync(join(root, 'examples/03-markdown/index.md'), 'utf8');
const vscodeCss = readFileSync('/tmp/vscode-markdown.css', 'utf8');
const fontsCss = readFileSync(join(root, 'extension/media/fonts.css'), 'utf8').replace(
  /url\('\.\/fonts\//g,
  `url('../fonts/`,
);
const designCss = readFileSync(join(root, 'extension/media/design.css'), 'utf8');
const columnsCss = readFileSync(join(root, 'extension/media/columns.css'), 'utf8');
const previewJs = readFileSync(join(root, 'extension/media/preview.js'), 'utf8');

const variants = {
  teal: {
    title: 'A — Cool Teal (Default)',
    note: 'Kühler Teal-Akzent, frische Flächen, H2 in Petrol.',
    css: `
.vscode-body h1 { border-bottom: 2px solid var(--md-accent-soft); padding-bottom: .2em; }
.vscode-body h2 { border-bottom: 1px solid var(--md-accent-soft); }
`,
  },
  editorial: {
    title: 'B — Editorial Blue',
    note: 'H1 fast schwarz, H2 blau, H3 blaugrau. Ruhig und klar.',
    css: `
body.vscode-light {
  --md-body: #24313f;
  --md-surface: #ffffff;
  --md-tint: #f7f9fc;
  --md-cell-bg: #f8fafc;
  --md-muted: #586474;
  --md-line: #ccd3dc;
  --md-accent: #1d5ea8;
  --md-accent-soft: #e2ebf7;
  --md-code-bg: #f7f9fc;
  --md-code-border: #dbe3ec;
  --md-h1: #0f1b26;
  --md-h2: #1d5ea8;
  --md-h3: #35506b;
  --md-h4: #586474;
}
body.vscode-dark {
  --md-body: #d7dee7;
  --md-surface: #19202a;
  --md-tint: #141b24;
  --md-cell-bg: #121922;
  --md-muted: #98a4b3;
  --md-line: #2e3845;
  --md-accent: #72a9ea;
  --md-accent-soft: #1b2a3d;
  --md-code-bg: #141b24;
  --md-code-border: #2a3442;
  --md-h1: #f2f5f9;
  --md-h2: #8bbcf0;
  --md-h3: #b7cde6;
  --md-h4: #98a4b3;
}
.vscode-body h1 { border-bottom: 2px solid var(--md-accent-soft); padding-bottom: .2em; }
.vscode-body h2 { border-bottom: 1px solid var(--md-accent-soft); }
`,
  },
  warm: {
    title: 'C — Warm Terracotta',
    note: 'Wärmerer Akzent, cremige Flächen, H2 in Terrakotta.',
    css: `
body.vscode-light {
  --md-body: #2a211c;
  --md-surface: #fffdfb;
  --md-tint: #faf6f2;
  --md-cell-bg: #fdf9f5;
  --md-muted: #7a6a5f;
  --md-line: #e2d8cf;
  --md-accent: #b5652a;
  --md-accent-soft: #f6e8db;
  --md-code-bg: #fffaf5;
  --md-code-border: #e8d9cb;
  --md-h1: #1c1714;
  --md-h2: #9a4f1f;
  --md-h3: #7a5a45;
  --md-h4: #8a7a6d;
}
body.vscode-dark {
  --md-body: #e8ded6;
  --md-surface: #1b1612;
  --md-tint: #17130f;
  --md-cell-bg: #171210;
  --md-muted: #b3a395;
  --md-line: #3a3028;
  --md-accent: #e8a06a;
  --md-accent-soft: #3a2718;
  --md-code-bg: #1a1310;
  --md-code-border: #3a2c22;
  --md-h1: #f5efe9;
  --md-h2: #e8a06a;
  --md-h3: #c9a98f;
  --md-h4: #b3a395;
}
.vscode-body h1 { border-bottom: 2px solid var(--md-accent-soft); padding-bottom: .2em; }
.vscode-body h2 { border-bottom: 1px solid var(--md-accent-soft); }
`,
  },
};

mkdirSync(out, { recursive: true });

const md = new MarkdownIt({ html: true, linkify: true, typographer: true });
extendMarkdownIt(md);
const body = md.render(markdown);

function renderHtml(variantCss, dark) {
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

  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>Markdown Layout Variant</title>
<base href="../">
<style>${vscodeCss}</style>
${vscodeVars}
<style>${fontsCss}</style>
<style>${designCss}</style>
<style>${columnsCss}</style>
<style>${variantCss}</style>
<style>
  body.vscode-body { max-width: 1120px; margin: 0 auto; padding: 40px 32px 72px; }
</style>
</head>
<body class="${bodyClass}">
<div class="markdown-body">${body}</div>
<script>${previewJs}</script>
</body>
</html>`;
}

for (const [name, variant] of Object.entries(variants)) {
  for (const mode of ['light', 'dark']) {
    const html = renderHtml(variant.css, mode === 'dark');
    writeFileSync(join(out, `variant-${name}-${mode}.html`), html);
  }
}

const rows = ['light', 'dark']
  .map(
    (mode) => `<h2>${mode === 'light' ? 'Light' : 'Dark'}</h2>
<div class="row">
${Object.entries(variants)
  .map(
    ([name, variant]) => `<figure>
  <figcaption><b>${variant.title}</b><span>${variant.note}</span></figcaption>
  <iframe src="variant-${name}-${mode}.html" loading="lazy"></iframe>
</figure>`,
  )
  .join('\n')}
</div>`,
  )
  .join('\n');

const compare = `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><title>Markdown Layout — Varianten</title>
<style>
  body { margin: 0; padding: 24px; background: #0f1115; color: #e8edf3; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
  h1 { font-size: 20px; margin: 0 0 8px; }
  p.lede { margin: 0 0 24px; color: #9aa6b2; font-size: 14px; }
  h2 { font-size: 14px; text-transform: uppercase; letter-spacing: .08em; color: #9aa6b2; margin: 28px 0 10px; }
  .row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
  figure { margin: 0; background: #171b21; border: 1px solid #2a313a; border-radius: 10px; overflow: hidden; }
  figcaption { display: grid; gap: 3px; padding: 10px 12px; font-size: 12px; }
  figcaption span { color: #9aa6b2; }
  iframe { display: block; width: 100%; height: 920px; border: 0; background: #fff; }
  @media (max-width: 900px) { .row { grid-template-columns: 1fr; } }
</style></head>
<body>
<h1>Markdown Layout — Varianten</h1>
<p class="lede">Drei Richtungen, jeweils Light und Dark. Die Iframes sind live gerendert.</p>
${rows}
</body></html>`;

writeFileSync(join(out, 'compare.html'), compare);
console.log(`wrote ${Object.keys(variants).length * 2} variants and ${join(out, 'compare.html')}`);
