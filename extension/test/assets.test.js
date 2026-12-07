'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { existsSync, readFileSync } = require('node:fs');
const { join } = require('node:path');

const media = join(__dirname, '..', 'media');
const markdownAssets = join(__dirname, '..', '..', 'examples', '03-markdown', 'assets');

function readCss(name) {
  return readFileSync(join(media, name), 'utf8');
}

/** Contents of the first rule whose selector starts exactly as given. */
function rule(css, selector) {
  const start = css.indexOf(`${selector} {`);
  assert.notEqual(start, -1, `missing rule: ${selector}`);
  const open = css.indexOf('{', start);
  const close = css.indexOf('}', open);
  return css.slice(open + 1, close);
}

test('design.css keeps the reference light and dark palettes', () => {
  const css = readCss('design.css');
  const light = rule(css, 'body.vscode-light');
  const dark = rule(css, 'body.vscode-dark');

  assert.match(light, /--md-bg:\s*#f7f3e9/);
  assert.match(light, /--md-surface:\s*#ffffff/);
  assert.match(light, /--md-ink:\s*#16202c/);
  assert.match(light, /--md-muted:\s*#586474/);
  assert.match(light, /--md-line:\s*#e4dccb/);
  assert.match(light, /--md-line-strong:\s*#d2c8b5/);
  assert.match(light, /--md-accent:\s*#1d5ea8/);
  assert.match(light, /--md-accent-soft:\s*#e2ebf7/);
  // Inline code uses the green ext palette, not the blue accent.
  assert.match(light, /--md-inline-code-bg:\s*#f2f8f5/);
  assert.match(
    light,
    /--md-inline-code-border:\s*color-mix\(in srgb, #2f7552 15%, transparent\)/,
  );
  assert.match(light, /--md-inline-code-ink:\s*#2f7552/);
  // List markers use the reference palette's dormant orange.
  assert.match(light, /--md-list-marker:\s*#d98b6d/);
  assert.match(light, /--md-frontmatter-line:\s*#cbb7df/);
  assert.match(light, /--md-h1:\s*#1d5ea8/);
  // The header is the surface, not a darker band.
  assert.match(light, /--md-table-head-bg:\s*#ffffff/);

  // The dark palette must match the diagram SVGs, not a generic grey.
  assert.match(dark, /--md-bg:\s*#11151b/);
  assert.match(dark, /--md-surface:\s*#19202a/);
  assert.match(dark, /--md-ink:\s*#e3e8ef/);
  assert.match(dark, /--md-body:\s*#d8e0ea/);
  assert.match(dark, /--md-muted:\s*#98a4b3/);
  assert.match(dark, /--md-line:\s*#2e3845/);
  assert.match(dark, /--md-line-strong:\s*#3a4757/);
  assert.match(dark, /--md-accent:\s*#72a9ea/);
  assert.match(dark, /--md-accent-soft:\s*#1b2a3d/);
  // The dark chip uses the green ext palette, not a blue accent mix.
  assert.match(
    dark,
    /--md-inline-code-bg:\s*color-mix\(in srgb, #6fc499 5%, var\(--md-surface\)\)/,
  );
  assert.match(
    dark,
    /--md-inline-code-border:\s*color-mix\(in srgb, #9fd6b9 30%, transparent\)/,
  );
  assert.match(dark, /--md-inline-code-ink:\s*#9fd6b9/);
  assert.match(dark, /--md-list-marker:\s*#e2a55c/);
  assert.match(dark, /--md-table-head-bg:\s*#19202a/);

  assert.match(dark, /--md-h1:\s*#72a9ea/);
  assert.match(dark, /--md-h2:\s*#72a9ea/);
  assert.match(dark, /--md-h3:\s*#a9c3e0/);
  assert.match(dark, /--md-h4:\s*#98a4b3/);
});

test('design.css sets a wider measure and calmer type scale', () => {
  const css = readCss('design.css');
  const body = rule(css, '\n.vscode-body');
  const page = rule(css, '.markdown-body');

  assert.match(body, /--md-radius-card:\s*6px/);
  assert.match(body, /--md-radius-small:\s*3px/);
  assert.match(body, /--md-body-size:\s*17px/);
  assert.match(body, /line-height:\s*1\.7/);
  // Preview body, headings and tables use IBM Plex Sans. Only the Markdown
  // Preview loads this stylesheet, so the VS Code UI/chat font (JetBrains) is
  // never touched.
  assert.match(
    body,
    /--md-body-font:\s*"IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif/,
  );
  assert.doesNotMatch(body, /IBM Plex Serif/);
  assert.doesNotMatch(body, /--md-body-font:\s*var\(--vscode-font-family/);
  assert.match(body, /font-family:\s*var\(--md-body-font\)/);
  assert.match(
    body,
    /--md-sans-font:\s*"IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif/,
  );

  // Headings use IBM Plex Sans, never the preview body serif or the UI font.
  assert.match(
    css,
    /\.vscode-body h1,[\s\S]*?\.vscode-body h6\s*\{[^}]*font-family:\s*var\(--md-sans-font\)/s,
  );
  assert.doesNotMatch(
    css,
    /\.vscode-body h[1-6][^{]*\{[^}]*font-family:\s*var\(--vscode-font-family/s,
  );
  // Serif is bundled by fonts.css but no longer used by the preview.
  assert.doesNotMatch(css, /IBM Plex Serif/);

  assert.match(page, /max-width:\s*920px/);
  assert.match(page, /padding:\s*40px clamp\(20px, 4vw, 44px\) 80px/);
  assert.match(css, /\.vscode-body p\s*\{[^}]*max-width:\s*80ch/s);

  assert.match(css, /body\.vscode-body h1\s*\{[^}]*font-size:\s*clamp\(30px, 4vw, 42px\)/s);
  assert.match(css, /body\.vscode-body h1\s*\{[^}]*border-bottom:\s*1px solid var\(--md-line\)/s);
  assert.match(css, /body\.vscode-body h2\s*\{[^}]*font-size:\s*24px/s);
  assert.match(css, /body\.vscode-body h2\s*\{[^}]*border-bottom:\s*1px solid var\(--md-accent-soft\)/s);
  assert.match(css, /body\.vscode-body h3\s*\{[^}]*font-size:\s*18px/s);

  assert.doesNotMatch(css, /font-family:\s*var\(--markdown-font-family/);
});

test('inline code uses Plex Mono on the green ext chip', () => {
  const css = readCss('design.css');
  const code = rule(css, '.vscode-body code');
  const preCode = rule(css, '.vscode-body pre code');
  const mobile = css.slice(css.indexOf('@media (max-width: 720px)'));

  assert.match(code, /font-family:\s*"IBM Plex Mono", var\(--vscode-editor-font-family, ui-monospace\), monospace/);
  assert.match(code, /font-size:\s*0\.86em/);
  assert.match(code, /background:\s*var\(--md-inline-code-bg\)/);
  assert.match(code, /color:\s*var\(--md-inline-code-ink\)/);
  assert.match(code, /border:\s*1px solid var\(--md-inline-code-border\)/);
  assert.match(code, /padding:\s*0\.5px 4px 1\.5px/);
  assert.match(code, /margin:\s*0 3px 0 0/);
  assert.match(code, /border-radius:\s*var\(--md-radius-small\)/);
  assert.match(code, /white-space:\s*nowrap/);
  assert.doesNotMatch(code, /color:\s*var\(--md-ink\)/);

  // A chip at the start of a block is flush left (CSS cannot inspect
  // preceding text nodes); later chips keep the right-side separation plus a
  // 3px left margin.
  assert.match(
    css,
    /\.vscode-body :not\(pre\) > code:not\(:first-child\)\s*\{[^}]*margin-left:\s*3px/s,
  );

  // Code blocks keep the theme's syntax colours: pre code only resets the
  // inline chip surface and never sets the green ink or a text colour.
  assert.match(preCode, /background:\s*transparent/);
  assert.match(preCode, /border:\s*0/);
  assert.doesNotMatch(preCode, /color:/);
  assert.doesNotMatch(preCode, /--md-inline-code-ink/);
  assert.doesNotMatch(preCode, /--md-inline-code-bg/);

  // Ordered and unordered list markers (and nested lists) get the warm accent.
  assert.match(
    css,
    /body\.vscode-body li::marker\s*\{[^}]*color:\s*var\(--md-list-marker\)\s*!important/s,
  );
  assert.match(css, /body\.vscode-body li::marker\s*\{[^}]*font-weight:\s*600/s);

  // Long code inside a stacked table cell must wrap instead of forcing scroll.
  assert.match(
    mobile,
    /\.md-table-wrap table:not\(\.frontmatter\) td code\s*\{[^}]*white-space:\s*normal/s,
  );
  assert.match(
    mobile,
    /\.md-table-wrap table:not\(\.frontmatter\) td code\s*\{[^}]*overflow-wrap:\s*anywhere/s,
  );

  // Prose inline code wraps on narrow screens (pre code is not targeted).
  assert.match(
    mobile,
    /\.vscode-body p code,\s*\.vscode-body li code\s*\{[^}]*white-space:\s*normal/s,
  );
  assert.match(
    mobile,
    /\.vscode-body p code,\s*\.vscode-body li code\s*\{[^}]*overflow-wrap:\s*anywhere/s,
  );
});

test('design.css styles HTML building blocks and the frontmatter table', () => {
  const css = readCss('design.css');
  const details = rule(css, '.vscode-body details');
  const kbd = rule(css, '.vscode-body kbd');
  const mark = rule(css, '.vscode-body mark');
  const figure = rule(css, '.vscode-body figure');
  const figcaption = rule(css, '.vscode-body figcaption');
  const dl = rule(css, '.vscode-body dl');
  const aside = rule(css, '.vscode-body aside');
  const frontmatter = rule(css, '.vscode-body table.frontmatter');

  assert.match(details, /border-radius:\s*var\(--md-radius-card\)/);
  assert.match(details, /background:\s*var\(--md-surface\)/);
  assert.match(css, /\.vscode-body details summary\s*\{[^}]*font-weight:\s*600/s);
  assert.match(css, /\.vscode-body details summary::marker\s*\{[^}]*color:\s*var\(--md-accent\)/s);
  assert.match(kbd, /box-shadow:\s*inset 0 -1px 0 var\(--md-line\)/);
  assert.match(kbd, /font-family:\s*"IBM Plex Mono"/);
  // The final high-specificity keycap rule must beat One Dark Pro's kbd.
  assert.match(
    css,
    /body\.vscode-body\[data-vscode-theme-name\]\[class\] kbd\s*\{[^}]*background:[^}]*!important[^}]*color:\s*var\(--md-ink\)[^}]*!important/s,
  );
  assert.match(mark, /padding:\s*0 3px/);
  assert.match(figure, /border:\s*1px solid var\(--md-line\)/);
  assert.match(figcaption, /color:\s*var\(--md-muted\)/);
  assert.match(dl, /display:\s*grid/);
  assert.match(css, /\.vscode-body dt\s*\{[^}]*font-weight:\s*600/s);
  assert.match(aside, /border-left:\s*3px solid var\(--md-accent\)/);
  assert.match(frontmatter, /border:\s*1px solid var\(--md-frontmatter-line, var\(--md-line\)\)/);
  assert.match(frontmatter, /border-radius:\s*var\(--md-radius-card\)/);
  assert.match(css, /\.vscode-body table\.frontmatter th,\s*\.vscode-body table\.frontmatter td\s*\{[^}]*border-bottom:\s*1px solid var\(--md-frontmatter-line, var\(--md-line\)\)/s);
  assert.match(css, /\.vscode-body table\.frontmatter th\s*\{[^}]*color:\s*var\(--md-muted\)/s);
});

test('code blocks and blockquotes use quiet card surfaces', () => {
  const css = readCss('design.css');
  const pre = rule(css, '.vscode-body pre');
  const quote = rule(css, '.vscode-body blockquote');

  assert.match(pre, /background:\s*var\(--md-code-bg\)/);
  assert.match(pre, /border:\s*1px solid var\(--md-code-border\)/);
  assert.match(pre, /border-radius:\s*var\(--md-radius-card\)/);
  assert.match(pre, /overflow:\s*auto/);

  assert.match(quote, /border:\s*0/);
  assert.match(quote, /border-left:\s*2px solid var\(--md-accent\)/);
  assert.match(
    quote,
    /background:\s*color-mix\(in srgb, var\(--md-surface\) 92%, var\(--md-accent\) 8%\)/,
  );
  assert.match(quote, /border-radius:\s*var\(--md-radius-small\)/);
  assert.match(quote, /padding:\s*14px 18px/);
  assert.match(quote, /color:\s*var\(--md-body\)/);
  assert.doesNotMatch(quote, /border:\s*1px solid/);
});

test('tables are a card with horizontal scroll and no vertical lines', () => {
  const css = readCss('design.css');
  const table = rule(css, '.vscode-body table:not(.frontmatter)');
  const cell = rule(
    css,
    '.vscode-body table:not(.frontmatter) th,\n.vscode-body table:not(.frontmatter) td',
  );
  const head = rule(css, 'body.vscode-body table:not(.frontmatter) thead th');
  const wrap = rule(css, '.md-table-wrap');
  const scroll = rule(css, '.md-table-scroll');
  const cellCode = rule(css, '.vscode-body .md-table-wrap td code');
  const mobile = css.slice(css.indexOf('@media (max-width: 720px)'));

  assert.match(table, /width:\s*100%/);
  assert.match(table, /min-width:\s*720px/);
  assert.match(table, /border-collapse:\s*separate/);
  assert.match(table, /border-spacing:\s*0/);
  assert.match(table, /background:\s*transparent/);
  // Tables use the IBM Plex Sans stack, not the body serif or VS Code UI font.
  assert.match(table, /font-family:\s*var\(--md-sans-font\)/);
  assert.doesNotMatch(table, /font-family:\s*var\(--vscode-font-family/);
  assert.match(css, /--md-sans-font:[^;]*"IBM Plex Sans"/);
  assert.match(table, /font-size:\s*14px/);
  assert.match(table, /line-height:\s*1\.55/);

  assert.match(cell, /border:\s*0/);
  assert.match(cell, /border-bottom:\s*1px solid var\(--md-line-strong\)/);
  assert.match(cell, /padding:\s*10px 14px/);
  assert.match(cell, /vertical-align:\s*top/);
  assert.match(cell, /text-align:\s*left/);

  assert.match(head, /background:\s*var\(--md-table-head-bg\)/);
  assert.match(head, /color:\s*var\(--md-h3\)/);
  assert.match(head, /font-family:\s*var\(--md-sans-font\)/);
  assert.doesNotMatch(head, /font-family:\s*var\(--vscode-font-family/);
  assert.match(head, /font-size:\s*13px/);
  assert.match(head, /font-weight:\s*600/);
  assert.match(head, /letter-spacing:\s*(?:0|normal)/);
  assert.match(head, /text-transform:\s*none/);
  assert.match(head, /white-space:\s*nowrap/);
  // The header's bottom rule is the strong line, so the column labels stay
  // readable while the card outline stays quiet.
  assert.match(head, /border-bottom:\s*1px solid var\(--md-line-strong\)/);

  // Header background is the surface, not a separate band.
  const light = rule(css, 'body.vscode-light');
  const dark = rule(css, 'body.vscode-dark');
  const token = (block, name) => (block.match(new RegExp(`--${name}:\\s*([^;]+)`)) || [])[1]?.trim();
  assert.equal(token(light, 'md-table-head-bg'), token(light, 'md-surface'));
  assert.equal(token(dark, 'md-table-head-bg'), token(dark, 'md-surface'));

  // Table chips keep the green token and the ext border even when VS Code's
  // built-in code styles compete with ours.
  assert.match(cellCode, /background:\s*var\(--md-inline-code-bg\)/);
  assert.match(cellCode, /color:\s*var\(--md-inline-code-ink\)/);
  assert.match(cellCode, /border:\s*1px solid var\(--md-inline-code-border\)/);
  assert.match(cellCode, /padding:\s*0\.5px 4px 1\.5px/);
  assert.match(cellCode, /margin:\s*0 3px 0 0/);
  assert.match(cellCode, /white-space:\s*nowrap/);

  assert.match(wrap, /border:\s*1px solid var\(--md-line\)/);
  assert.match(wrap, /border-radius:\s*var\(--md-radius-card\)/);
  assert.match(wrap, /background:\s*var\(--md-surface\)/);
  assert.match(wrap, /overflow:\s*hidden/);
  assert.match(wrap, /margin:\s*1\.1em 0/);

  assert.match(scroll, /overflow-x:\s*auto/);

  assert.match(
    css,
    /\.vscode-body table:not\(\.frontmatter\) tbody td\s*\{[^}]*background:\s*var\(--md-surface\)/s,
  );
  assert.match(
    css,
    /\.vscode-body table:not\(\.frontmatter\) tbody td\s*\{[^}]*color:\s*var\(--md-body\)/s,
  );
  assert.match(
    css,
    /\.vscode-body table:not\(\.frontmatter\) tbody tr:last-child td\s*\{[^}]*border-bottom:\s*0/s,
  );
  assert.match(
    css,
    /\.md-table-wrap table:not\(\.frontmatter\)\s*\{[^}]*margin:\s*0/s,
  );

  // No vertical cell borders anywhere; the override layer may reset a
  // theme's border with an explicit zero.
  for (const match of css.matchAll(/border-right:\s*([^;]+);/g)) {
    assert.match(match[1].trim(), /^0(?:\s*!important)?$/, `unexpected border-right: ${match[1]}`);
  }

  // Mobile keeps the stacked block layout and data-label header. The cell
  // rule must carry the table selector so it can beat the desktop cell rule.
  assert.match(mobile, /\.md-table-scroll\s*\{[^}]*overflow:\s*visible/s);
  assert.match(
    mobile,
    /\.md-table-wrap table:not\(\.frontmatter\) td\s*\{[^}]*display:\s*block/s,
  );
  assert.match(
    mobile,
    /\.md-table-wrap table:not\(\.frontmatter\) thead\s*\{[^}]*display:\s*none/s,
  );
  assert.match(
    mobile,
    /\.md-table-wrap table:not\(\.frontmatter\) td\s*\{[^}]*border:\s*0/s,
  );
  assert.match(
    mobile,
    /\.md-table-wrap table:not\(\.frontmatter\) td\s*\{[^}]*padding:\s*6px 14px/s,
  );
  assert.match(mobile, /content:\s*attr\(data-label\)/);
});

test('hr is a hairline and figures get edit, zoom and lightbox hooks', () => {
  const css = readCss('design.css');
  const hr = rule(css, '.vscode-body hr');
  const figure = rule(css, '.md-figure');
  const image = rule(css, '.md-figure img');
  const diagramLink = rule(css, '.md-figure .md-diagram-link');
  const zoom = rule(css, '.md-figure .md-zoom-button');
  const lightbox = rule(css, '.md-lightbox');
  const lightboxImage = rule(css, '.md-lightbox img');
  const close = rule(css, '.md-lightbox-close');
  const edit = rule(css, '.md-lightbox-edit');

  assert.match(hr, /border:\s*0/);
  assert.match(hr, /height:\s*1px/);
  assert.match(hr, /background:\s*color-mix\(in srgb, var\(--md-line\) 80%, transparent\)/);
  assert.match(hr, /margin:\s*2\.4em 0/);

  assert.match(figure, /position:\s*relative/);
  assert.match(figure, /overflow-x:\s*auto/);
  assert.match(figure, /margin:\s*1\.25em 0/);
  assert.match(figure, /padding:\s*0/);
  assert.match(image, /min-width:\s*760px/);
  assert.match(image, /width:\s*100%/);
  // The image is an edit link now, not the lightbox trigger.
  assert.match(image, /cursor:\s*pointer/);
  assert.doesNotMatch(image, /cursor:\s*zoom-in/);
  assert.match(diagramLink, /display:\s*block/);
  assert.match(diagramLink, /text-decoration:\s*none/);

  assert.match(zoom, /position:\s*absolute/);
  assert.match(zoom, /top:\s*10px/);
  assert.match(zoom, /right:\s*10px/);
  assert.match(zoom, /background:\s*var\(--md-surface\)/);
  assert.match(zoom, /border:\s*1px solid var\(--md-line\)/);
  assert.match(zoom, /color:\s*var\(--md-accent\)/);
  assert.match(zoom, /cursor:\s*zoom-in/);
  assert.match(zoom, /opacity:\s*0\.82/);
  assert.match(css, /\.md-figure \.md-zoom-button:hover,[\s\S]*?opacity:\s*1/);

  assert.match(lightbox, /position:\s*fixed/);
  assert.match(lightbox, /inset:\s*0/);
  assert.match(lightbox, /z-index:\s*9999/);
  assert.match(lightbox, /display:\s*none/);
  assert.match(lightbox, /place-items:\s*center/);
  assert.match(lightbox, /padding:\s*24px/);
  assert.match(lightbox, /background:\s*rgba\(8, 12, 18, 0\.88\)/);
  assert.match(lightbox, /backdrop-filter:\s*blur\(6px\)/);
  assert.match(css, /\.md-lightbox\.is-open\s*\{[^}]*display:\s*grid/s);

  assert.match(lightboxImage, /max-width:\s*96vw/);
  assert.match(lightboxImage, /max-height:\s*88vh/);
  assert.match(lightboxImage, /border-radius:\s*8px/);
  assert.match(lightboxImage, /box-shadow:\s*0 24px 80px rgba\(0, 0, 0, 0\.5\)/);

  assert.match(close, /position:\s*absolute/);
  assert.match(close, /width:\s*36px/);
  assert.match(close, /height:\s*36px/);
  assert.match(close, /border-radius:\s*50%/);
  assert.match(close, /background:\s*var\(--md-surface\)/);
  assert.match(close, /border:\s*1px solid var\(--md-line\)/);
  assert.match(close, /color:\s*var\(--md-accent\)/);

  assert.match(edit, /position:\s*absolute/);
  assert.match(edit, /top:\s*16px/);
  assert.match(edit, /left:\s*16px/);
  assert.match(edit, /display:\s*inline-flex/);
  assert.match(edit, /border:\s*1px solid var\(--md-line\)/);
  assert.match(edit, /border-radius:\s*var\(--md-radius-small\)/);
  assert.match(edit, /background:\s*var\(--md-surface\)/);
  assert.match(edit, /color:\s*var\(--md-accent\)/);
  assert.match(edit, /text-decoration:\s*none/);
  assert.match(css, /\.md-lightbox-edit:hover\s*\{[^}]*border-color:\s*var\(--md-accent\)/s);
  assert.match(css, /\.md-lightbox-edit\[hidden\]\s*\{[^}]*display:\s*none/s);

  assert.match(css, /body\.md-lightbox-open\s*\{[^}]*overflow:\s*hidden/s);
});

test('package manifest loads the design styles and preview script only', () => {
  const pkg = require('../package.json');

  assert.deepEqual(pkg.contributes['markdown.previewStyles'], [
    './media/fonts.css',
    './media/design.css',
    './media/preview-theme.css',
    './media/preview-theme.runtime.css',
  ]);
  assert.deepEqual(pkg.contributes['markdown.previewScripts'], ['./media/preview.js']);
  assert.equal(pkg.contributes['markdown.markdownItPlugins'], undefined);
  assert.equal(pkg.main, './src/extension.js');
  assert.deepEqual(pkg.activationEvents, ['onStartupFinished']);
  assert.equal(pkg.version, '0.16.0');

  const previewTheme = pkg.contributes.configuration.properties['markdownLayout.previewTheme'];
  assert.deepEqual(previewTheme.enum, ['auto', 'light', 'dark']);
  assert.equal(previewTheme.default, 'auto');
  assert.match(previewTheme.markdownDescription, /Preview-only theme/);
});

test('fonts.css defines the bundled Plex faces', () => {
  const css = readCss('fonts.css');

  assert.match(css, /font-family: 'IBM Plex Sans'/);
  assert.match(css, /font-weight: 400 700/);
  assert.match(css, /font-family: 'IBM Plex Mono'/);
  assert.match(css, /font-family: 'IBM Plex Serif'/);
});

test('preview.js swaps drawio images for the light base and dark variant', () => {
  const js = readFileSync(join(media, 'preview.js'), 'utf8');

  assert.match(js, /\.drawio\.svg/);
  // Light is the base file; only the dark variant has a suffix.
  assert.match(js, /const DARK_SUFFIX = '-dark\.drawio\.svg'/);
  assert.doesNotMatch(js, /-light\.drawio\.svg/);
  assert.match(js, /function isDark\(\)/);
  assert.match(js, /function swapImages\(\)/);
  assert.match(js, /vscode-dark/);
  assert.match(js, /vscode-high-contrast-light/);

  // Both directions derive from the same base, even after a swap.
  assert.ok(js.includes('replace(/-dark(\\.drawio\\.svg)(?=$|[?#])/i, \'$1\')'));
  assert.match(js, /const useDark = dark && !missing;/);
  assert.match(js, /const href = variantHref\(baseHref, useDark\);/);
  assert.match(js, /const target = variantSource\(current, useDark\);/);
  assert.match(js, /if \(current && current !== target\)/);

  // A missing dark variant falls back to the base and is remembered per image
  // so the observer cannot retry it forever.
  assert.match(js, /image\.dataset\.mdDarkMissing = '1'/);
  assert.match(js, /image\.dataset\.mdAttempt = 'dark'/);
  assert.match(js, /image\.src = variantSource\(image\.getAttribute\('src'\) \|\| image\.src \|\| '', false\)/);
  assert.match(js, /addEventListener\('error'/);
  assert.ok(js.includes('const CONTENT_IMAGE_SELECTOR = `.markdown-body img[src$="${SOURCE_SUFFIX}"]`;'));
});

test('preview.js supports a preview-only forced theme', () => {
  const js = readFileSync(join(media, 'preview.js'), 'utf8');

  assert.match(js, /const FORCE_LIGHT_CLASS = 'md-force-light'/);
  assert.match(js, /const FORCE_DARK_CLASS = 'md-force-dark'/);
  assert.match(js, /getPropertyValue\('--md-preview-theme'\)/);
  assert.match(js, /function forcedTheme\(\)/);
  assert.match(js, /function effectiveDark\(\)/);
  assert.match(js, /function applyForcedTheme\(\)/);
  assert.match(js, /document\.body\.classList\.toggle\(FORCE_LIGHT_CLASS, wantLight\)/);
  assert.match(js, /document\.body\.classList\.toggle\(FORCE_DARK_CLASS, wantDark\)/);
  // auto follows the workbench; forced modes override only the image swap.
  assert.match(js, /return isDark\(\);/);
  assert.match(js, /const dark = effectiveDark\(\);/);
  assert.match(js, /applyForcedTheme\(\);/);
});

test('preview theme helper validates modes and renders the runtime CSS', () => {
  const { normalizeMode, renderCss, MODES } = require('../src/preview-theme');

  assert.deepEqual(MODES, ['auto', 'light', 'dark']);
  assert.equal(normalizeMode('light'), 'light');
  assert.equal(normalizeMode('dark'), 'dark');
  assert.equal(normalizeMode('auto'), 'auto');
  assert.equal(normalizeMode('nope'), 'auto');
  assert.equal(normalizeMode(undefined), 'auto');
  assert.match(renderCss('light'), /--md-preview-theme: light/);
  assert.match(renderCss('nope'), /--md-preview-theme: auto/);
});

test('extension host writes the selected preview theme and refreshes the preview', () => {
  const host = readFileSync(join(__dirname, '..', 'src', 'extension.js'), 'utf8');

  assert.match(host, /markdownLayout/);
  assert.match(host, /previewTheme/);
  assert.match(host, /preview-theme\.runtime\.css/);
  assert.match(host, /writeFileSync/);
  assert.match(host, /onDidChangeConfiguration/);
  assert.match(host, /markdown\.preview\.refresh/);
  assert.match(host, /normalizeMode/);
});

test('design.css forces the preview palette without touching code-card colors', () => {
  const css = readCss('design.css');
  const light = rule(css, 'body.vscode-body.md-force-light');
  const dark = rule(css, 'body.vscode-body.md-force-dark');

  assert.match(light, /--md-bg:\s*#f7f3e9/);
  assert.match(light, /--md-surface:\s*#ffffff/);
  assert.match(light, /--md-line:\s*#e4dccb/);
  assert.match(light, /--md-accent:\s*#1d5ea8/);
  assert.match(dark, /--md-bg:\s*#11151b/);
  assert.match(dark, /--md-surface:\s*#19202a/);
  assert.match(dark, /--md-line:\s*#2e3845/);
  assert.match(dark, /--md-accent:\s*#72a9ea/);

  // Code cards follow the forced preview too; the scoped token palettes keep
  // One Dark Pro readable in a forced light preview.
  assert.match(light, /--md-code-bg:\s*#ffffff/);
  assert.match(light, /--md-code-border:\s*#e4dccb/);
  assert.match(dark, /--md-code-bg:\s*#19202a/);
  assert.match(dark, /--md-code-border:\s*#2e3845/);
  assert.match(css, /body\.vscode-body\.md-force-light pre code \.hljs-keyword[\s\S]*?color:\s*#a626a4\s*!important/);
  assert.match(css, /body\.vscode-body\.md-force-dark pre code \.hljs-keyword[\s\S]*?color:\s*#c678dd\s*!important/);
  // Auto mode still leaves token colors to the installed theme.
  assert.doesNotMatch(css, /body\.vscode-light[^{]*\.hljs-/);
});

test('preview-theme.css is the auto fallback for the runtime file', () => {
  const css = readCss('preview-theme.css');

  assert.match(css, /:root\s*\{[^}]*--md-preview-theme:\s*auto/s);
});

test('preview.js updates image, link and lightbox edit in that order', () => {
  const js = readFileSync(join(media, 'preview.js'), 'utf8');
  const swap = js.slice(js.indexOf('function swapImages()'), js.indexOf('function update()'));

  const image = swap.indexOf('image.src = target');
  const current = swap.indexOf('image.dataset.mdCurrent = href');
  const link = swap.indexOf('updateDiagramLink(image, href)');
  const edit = swap.indexOf('updateLightboxEdit(image)');

  assert.ok(image !== -1 && link !== -1 && edit !== -1, 'missing swap target updates');
  assert.ok(image < current, 'the image source must switch before its targets are recorded');
  assert.ok(current < link, 'the link must follow the displayed image');
  assert.ok(link < edit, 'the lightbox edit link must follow the link');
  assert.match(swap, /image\.dataset\.mdBase = baseHref/);
  assert.match(swap, /link\.getAttribute\('href'\) \|\| link\.dataset\.href/);
});

test('preview.js builds a two-layer scrollable table card', () => {
  const js = readFileSync(join(media, 'preview.js'), 'utf8');

  assert.match(js, /className = 'md-table-wrap'/);
  assert.match(js, /className = 'md-table-scroll'/);
  assert.match(js, /wrapper\.appendChild\(scroll\)/);
  assert.match(js, /scroll\.appendChild\(table\)/);

  // Idempotent even though the table now sits inside .md-table-scroll.
  assert.match(js, /table\.closest\('\.md-table-wrap'\)/);

  // Mobile labels are still derived from the header cells.
  assert.match(js, /table\.querySelectorAll\('thead th'\)/);
  assert.match(js, /cell\.dataset\.label = headers\[index\] \|\| ''/);
});

test('preview.js wraps relative drawio images in an edit link', () => {
  const js = readFileSync(join(media, 'preview.js'), 'utf8');

  assert.match(js, /const EDIT_TITLE = 'In draw\.io bearbeiten'/);
  assert.match(js, /const EDIT_LABEL = '✎ Bearbeiten'/);
  assert.match(js, /function relativeDiagramHref\(value\)/);
  assert.match(js, /function diagramHref\(image\)/);
  assert.match(js, /const direct = relativeDiagramHref\(image && image\.dataset \? image\.dataset\.src : ''\)/);
  assert.match(js, /relativeDiagramHref\(link\.getAttribute\('href'\) \|\| link\.dataset\.href \|\| ''\)/);
  assert.match(js, /link\.className = 'md-diagram-link'/);
  assert.match(js, /link\.href = href/);
  assert.match(js, /link\.dataset\.href = href/);
  assert.match(js, /link\.title = EDIT_TITLE/);
  assert.match(js, /image\.parentNode\.insertBefore\(link, image\)/);
  assert.match(js, /link\.appendChild\(image\)/);
  assert.match(js, /clearImageActivation\(image\)/);
  // The lightbox edit link mirrors the image link and hides without a href.
  assert.match(js, /editLink\.removeAttribute\('href'\)/);
  assert.match(js, /editLink\.removeAttribute\('data-href'\)/);
  assert.match(js, /editLink\.hidden = true/);
  assert.match(js, /editLink\.hidden = false/);
});

test('preview.js creates one diagram lightbox with a zoom control and edit link', () => {
  const js = readFileSync(join(media, 'preview.js'), 'utf8');

  assert.match(js, /className = 'md-lightbox'/);
  assert.match(js, /className = 'md-lightbox-close'/);
  assert.match(js, /className = 'md-lightbox-edit'/);
  assert.match(js, /className = 'md-zoom-button'/);
  assert.match(js, /document\.body\.appendChild\(lightbox\)/);
  // Created once, but rebuilt if a full preview update detached the node.
  assert.match(js, /if \(lightbox && lightbox\.isConnected\)/);

  assert.match(js, /setAttribute\('role', 'dialog'\)/);
  assert.match(js, /setAttribute\('aria-modal', 'true'\)/);
  assert.match(js, /aria-label', 'Diagramm-Vollbild'/);
  assert.match(js, /aria-label', 'Schließen'/);
  assert.match(js, /aria-label', ZOOM_LABEL\)/);
  assert.match(js, /title', 'Vollbild'/);
  assert.match(js, /textContent = '⤢'/);

  // The lightbox owns an explicit edit link; it starts hidden and is filled
  // with the same relative .drawio.svg href as the image link on open.
  assert.match(js, /textContent = EDIT_LABEL/);
  assert.match(js, /const EDIT_LABEL = '✎ Bearbeiten'/);
  assert.match(js, /editLink\.hidden = true/);
  assert.match(js, /function updateLightboxEdit\(image\)/);
  assert.match(js, /const href = diagramHref\(image\)/);
  assert.match(js, /editLink\.href = href/);
  assert.match(js, /editLink\.dataset\.href = href/);
  assert.match(js, /editLink\.hidden = false/);
  assert.match(js, /window\.setTimeout\(closeLightbox, 120\)/);

  assert.match(js, /event\.key === 'Escape'/);
  assert.match(js, /event\.target === lightbox/);
  assert.match(js, /classList\.add\('is-open'\)/);
  assert.match(js, /classList\.remove\('is-open'\)/);
  assert.match(js, /classList\.add\('md-lightbox-open'\)/);
  assert.match(js, /classList\.remove\('md-lightbox-open'\)/);
  assert.match(js, /currentSrc \|\| image\.src/);
  assert.match(js, /enlarged\.alt = image\.alt/);
  assert.match(js, /closeButton\.focus\(\)/);
  assert.match(js, /trigger\.focus\(\)/);
});

test('preview.js keeps content updates and lightbox focus behavior', () => {
  const js = readFileSync(join(media, 'preview.js'), 'utf8');

  // Theme changes are observed on the body class only; the content observer
  // stays on childList/subtree.
  assert.match(js, /attributeFilter:\s*\['class'\]/);
  assert.match(js, /childList:\s*true,\s*subtree:\s*true/);

  // VS Code can replace rendered markdown without reloading the webview.
  assert.match(js, /addEventListener\('vscode\.markdown\.updateContent', schedule\)/);

  // The open dialog is modal: page content inert, Tab trapped, focus restored.
  assert.match(js, /markdown-body'\)/);
  assert.match(js, /\.inert = true/);
  assert.match(js, /\.inert = false/);
  assert.match(js, /setAttribute\('aria-hidden', 'true'\)/);
  assert.match(js, /removeAttribute\('aria-hidden'\)/);
  assert.match(js, /event\.key !== 'Tab'/);
  assert.match(js, /event\.shiftKey/);

  // The image click must no longer open the lightbox; the wrapping edit link
  // is the native path to the draw.io editor. Only the zoom button opens the
  // overlay.
  assert.doesNotMatch(js, /image\.addEventListener\('click'/);
  assert.doesNotMatch(js, /image\.addEventListener\('keydown'/);
  assert.match(js, /className = 'md-diagram-link'/);
  assert.match(js, /link\.href = href/);
  assert.match(js, /link\.dataset\.href = href/);
  assert.match(js, /link\.title = EDIT_TITLE/);
  assert.match(js, /image\.parentNode\.insertBefore\(link, image\)/);
  assert.match(js, /link\.appendChild\(image\)/);
  assert.match(
    js,
    /button\.addEventListener\('click',\s*\(event\)\s*=>\s*\{[\s\S]*?event\.preventDefault\(\);[\s\S]*?event\.stopPropagation\(\);[\s\S]*?openLightbox\(image, button\);/,
  );

  // A content replacement while open refreshes the enlarged image instead of
  // closing the dialog.
  assert.match(js, /let lastImage = null/);
  assert.match(js, /lastImage = image/);
  assert.match(js, /refreshLightboxImage\(\)/);
  assert.match(js, /lastImage\.currentSrc \|\| lastImage\.src/);
  assert.match(js, /enlarged\.alt = lastImage\.alt/);
});

test('preview.js scopes image hooks to the markdown body', () => {
  const js = readFileSync(join(media, 'preview.js'), 'utf8');

  // The lightbox image lives outside .markdown-body, so scoping the selector
  // prevents it from ever being wrapped or getting edit hooks.
  assert.ok(js.includes('.markdown-body img[src$="'));
  assert.ok(!js.includes('querySelectorAll(`img[src$='));

  // The image is a link target, not a button. Only relative data-src paths may
  // be wrapped; remote and absolute sources stay untouched.
  assert.match(js, /image\.closest\('a'\)/);
  assert.match(js, /const href = relativeDiagramHref\(image\.dataset\.src\)/);
  assert.match(js, /source\.startsWith\('\/'\)/);
  assert.match(js, /source\.startsWith\('\/\/'\)/);
  assert.match(js, /\/\^\[a-z\]\[a-z0-9\+\.-\]\*:\/i/);
  assert.match(js, /if \(!\/\\\.drawio\\\.svg\$\/i\.test\(source\)\)/);
  assert.match(js, /function clearImageActivation\(image\)/);
  assert.match(js, /image\.removeAttribute\(attribute\)/);
  assert.match(js, /'role', 'tabindex', 'aria-label'/);
  assert.doesNotMatch(js, /setAttribute\('tabindex', '0'\)/);
  assert.doesNotMatch(js, /setAttribute\('role', 'button'\)/);
});

test('markdown diagrams ship a light base and a dark variant', () => {
  for (const name of ['landscape', 'harness', 'ingestion']) {
    const lightFile = readFileSync(join(markdownAssets, `${name}.drawio.svg`), 'utf8');
    const darkFile = readFileSync(join(markdownAssets, `${name}-dark.drawio.svg`), 'utf8');

    assert.ok(
      lightFile.includes('fill="#ffffff"'),
      `${name} base should carry the opaque light background`,
    );
    assert.match(
      lightFile,
      /fill="#ffffff" stroke="#ccd3dc" stroke-width="2"/,
      `${name} base should carry the light card border`,
    );
    assert.ok(
      lightFile.includes('background=&quot;#ffffff&quot;'),
      `${name} base should carry the light page background`,
    );
    assert.ok(!lightFile.includes('fill-opacity'), `${name} base should be fully opaque`);
    assert.ok(
      !lightFile.includes('prefers-color-scheme'),
      `${name} base should be static, not adaptive`,
    );

    assert.ok(
      darkFile.includes('fill="#19202a"'),
      `${name}-dark should carry the opaque dark background`,
    );
    assert.match(
      darkFile,
      /fill="#19202a" stroke="#2e3845" stroke-width="2"/,
      `${name}-dark should carry the dark card border`,
    );
    assert.ok(
      darkFile.includes('background=&quot;#19202a&quot;'),
      `${name}-dark should carry the dark page background`,
    );
    assert.ok(!darkFile.includes('fill-opacity'), `${name}-dark should be fully opaque`);
    assert.ok(
      !darkFile.includes('prefers-color-scheme'),
      `${name}-dark should be static, not adaptive`,
    );

    assert.equal(
      existsSync(join(markdownAssets, `${name}-light.drawio.svg`)),
      false,
      `03 should not ship ${name}-light.drawio.svg`,
    );
  }
});

test('preview.js cannot re-trigger its own mutation observer', () => {
  const js = readFileSync(join(media, 'preview.js'), 'utf8');

  // The figure class must not be written when it is already present.
  assert.match(js, /!paragraph\.classList\.contains\('md-figure'\)/);
  assert.match(js, /if \(!image\.classList\.contains\('md-zoomable'\)\)/);
  // Wrapping inserts an anchor, which triggers the childList observer once.
  // The next update sees closest('a') and leaves the image alone.
  assert.match(js, /let link = image\.closest\('a'\)/);
  assert.match(js, /if \(!link\)/);
  // The class observer is scoped to <body> and class changes only; the
  // content observer stays childList/subtree. Neither observes src/href, so
  // the swap cannot re-trigger itself.
  assert.match(js, /attributes:\s*true,\s*attributeFilter:\s*\['class'\]/);
  assert.doesNotMatch(js, /attributeFilter:\s*\['class'\][\s\S]*?subtree/);
  assert.match(js, /childList:\s*true,\s*subtree:\s*true/);
  assert.match(js, /requestAnimationFrame/);
});

test('design.css ends with a theme override layer for theme-provided preview styles', () => {
  const css = readCss('design.css');
  const layer = css.indexOf('Theme override layer.');
  const lightbox = css.indexOf('body.md-lightbox-open');

  assert.notEqual(layer, -1, 'missing the final theme override layer');
  assert.ok(layer > lightbox, 'the override layer must be the final section');

  // The body selector gets one extra class-level token so it outranks
  // .vscode-dark[data-vscode-theme-name="One Dark Pro"].vscode-body.
  const body = rule(css, 'body.vscode-body[data-vscode-theme-name][class]');
  assert.match(body, /background:\s*var\(--md-bg\)\s*!important/);
  assert.match(body, /color:\s*var\(--md-body\)\s*!important/);
  assert.match(body, /font-family:\s*var\(--md-body-font\)\s*!important/);
  assert.match(body, /font-size:\s*var\(--md-body-size\)\s*!important/);
  assert.match(body, /line-height:\s*1\.7\s*!important/);
  assert.match(body, /padding-top:\s*0\s*!important/);

  // Prose rhythm and links survive the theme's github-markdown rules.
  assert.match(
    css,
    /body\.vscode-body\[data-vscode-theme-name\]\[class\] p\s*\{[^}]*margin:\s*0 0 1\.1em\s*!important/s,
  );
  assert.match(
    css,
    /body\.vscode-body\[data-vscode-theme-name\]\[class\] p\s*\{[^}]*max-width:\s*80ch/s,
  );
  assert.match(
    css,
    /body\.vscode-body\[data-vscode-theme-name\]\[class\] ul,[\s\S]*?\[class\] ol\s*\{[^}]*padding-left:\s*1\.5em\s*!important/s,
  );
  assert.match(
    css,
    /body\.vscode-body\[data-vscode-theme-name\]\[class\] li::marker\s*\{[^}]*color:\s*var\(--md-list-marker\)\s*!important/s,
  );
  assert.match(
    css,
    /body\.vscode-body\[data-vscode-theme-name\]\[class\] a\s*\{[^}]*color:\s*var\(--md-accent\)\s*!important/s,
  );

  // Headings keep their H1/H2 underlines and explicit type scale.
  assert.match(
    css,
    /body\.vscode-body\[data-vscode-theme-name\]\[class\] h1\s*\{[^}]*border-bottom:\s*1px solid var\(--md-line\)\s*!important/s,
  );
  assert.match(
    css,
    /body\.vscode-body\[data-vscode-theme-name\]\[class\] h2\s*\{[^}]*border-bottom:\s*1px solid var\(--md-accent-soft\)\s*!important/s,
  );

  // Inline code stays a Plex Mono green chip, but pre code tokens are never
  // touched.
  assert.match(
    css,
    /\[data-vscode-theme-name\]\[class\] :not\(pre\) > code\s*\{[^}]*font-family:\s*"IBM Plex Mono"/s,
  );
  assert.match(
    css,
    /\[data-vscode-theme-name\]\[class\] :not\(pre\) > code\s*\{[^}]*color:\s*var\(--md-inline-code-ink\)\s*!important/s,
  );
  // Inline chips get the same subtle breathing room in the override layer.
  assert.match(
    css,
    /\[data-vscode-theme-name\]\[class\] :not\(pre\) > code\s*\{[^}]*padding:\s*0\.5px 4px 1\.5px\s*!important/s,
  );
  assert.match(
    css,
    /\[data-vscode-theme-name\]\[class\] :not\(pre\) > code\s*\{[^}]*margin:\s*0 3px 0 0\s*!important/s,
  );
  assert.match(
    css,
    /\[data-vscode-theme-name\]\[class\] :not\(pre\) > code:not\(:first-child\)\s*\{[^}]*margin-left:\s*3px\s*!important/s,
  );
  assert.match(
    css,
    /\[data-vscode-theme-name\]\[class\] \.md-table-wrap td code\s*\{[^}]*background:\s*var\(--md-inline-code-bg\)\s*!important/s,
  );
  assert.match(
    css,
    /\[data-vscode-theme-name\]\[class\] \.md-table-wrap td code\s*\{[^}]*color:\s*var\(--md-inline-code-ink\)\s*!important/s,
  );
  assert.match(
    css,
    /\[data-vscode-theme-name\]\[class\] \.md-table-wrap td code\s*\{[^}]*padding:\s*0\.5px 4px 1\.5px\s*!important/s,
  );
  assert.match(
    css,
    /\[data-vscode-theme-name\]\[class\] \.md-table-wrap td code\s*\{[^}]*margin:\s*0 3px 0 0\s*!important/s,
  );
  // The override layer only styles inline chips; code-block token colours
  // stay with the installed theme (One Dark Pro) in auto mode.
  assert.doesNotMatch(css, /\[data-vscode-theme-name\][^{]*pre code[^{]*\{[^}]*color:/s);
  // Forced preview modes may own token colours; no other selector may.
  for (const match of css.matchAll(/([^{}]*\.hljs-[^{}]*)\{/g)) {
    assert.match(match[1], /md-force-(?:light|dark)/, `unscoped .hljs override: ${match[1].trim()}`);
  }

  // Table rules beat One Dark Pro's !important cell border.
  assert.match(
    css,
    /body\.vscode-body\[data-vscode-theme-name\] \.md-table-wrap table:not\(\.frontmatter\) th,\s*body\.vscode-body\[data-vscode-theme-name\] \.md-table-wrap table:not\(\.frontmatter\) td\s*\{[^}]*border-top:\s*0\s*!important[^}]*border-left:\s*0\s*!important[^}]*border-right:\s*0\s*!important[^}]*border-bottom:\s*1px solid var\(--md-line-strong\)\s*!important[^}]*padding:\s*10px 14px\s*!important/s,
  );
  assert.match(
    css,
    /body\.vscode-body\[data-vscode-theme-name\] \.md-table-wrap table:not\(\.frontmatter\) thead th\s*\{[^}]*background:\s*var\(--md-table-head-bg\)\s*!important[^}]*color:\s*var\(--md-h3\)\s*!important[^}]*font-size:\s*13px\s*!important[^}]*font-weight:\s*600\s*!important/s,
  );
  assert.match(
    css,
    /tbody tr:last-child td\s*\{[^}]*border-bottom:\s*0\s*!important/s,
  );

  // Theme link rules must not underline the diagram/edit link, and the
  // edit/zoom cursor split survives the theme layer.
  assert.match(
    css,
    /\[data-vscode-theme-name\]\[class\] \.md-figure img\s*\{[^}]*cursor:\s*pointer\s*!important/s,
  );
  assert.match(
    css,
    /\[data-vscode-theme-name\]\[class\] \.md-figure \.md-diagram-link,\s*body\.vscode-body\[data-vscode-theme-name\]\[class\] \.md-lightbox-edit\s*\{[^}]*text-decoration:\s*none\s*!important/s,
  );
  assert.match(
    css,
    /\[data-vscode-theme-name\]\[class\] \.md-figure \.md-zoom-button\s*\{[^}]*cursor:\s*zoom-in\s*!important/s,
  );

  // Mobile keeps the stacked layout after the desktop display:table reset.
  assert.match(
    css,
    /@media \(max-width: 720px\) \{[\s\S]*?\.md-table-wrap table:not\(\.frontmatter\)\s*\{[^}]*display:\s*block\s*!important[^}]*min-width:\s*0\s*!important/s,
  );
});

test('verify-preview.mjs can exercise the real One Dark Pro preview styles', () => {
  const script = readFileSync(join(__dirname, '..', '..', 'tools', 'verify-preview.mjs'), 'utf8');

  assert.match(script, /--color-theme=<name>/);
  assert.match(script, /arg\.startsWith\('--color-theme='\)/);
  assert.match(script, /--preview-theme=auto\|light\|dark/);
  assert.match(script, /arg\.startsWith\('--preview-theme='\)/);
  assert.match(script, /function previewIsDark\(\)/);
  assert.match(script, /const themeName = options\.colorTheme\s*\|\|/);
  assert.match(script, /zhuangtongfa\.material-theme-3\.20\.7/);
  assert.match(script, /cpSync\(source, target, \{ recursive: true \}\)/);
  assert.match(script, /data-vscode-theme-name/);
  assert.match(script, /preview body reports One Dark Pro/);
});
