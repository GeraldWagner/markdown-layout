import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const sourcePath = '/Users/g-rald/Public/Drop Box/Agent Hub Zielbild - LangChain-Basis.html';
const source = readFileSync(sourcePath, 'utf8');

const styleBlocks = [...source.matchAll(/<style>([\s\S]*?)<\/style>/gi)].map((match) => match[1]);

const fontCss = `
@font-face {
  font-family: 'IBM Plex Sans';
  font-style: normal;
  font-weight: 400 700;
  font-display: swap;
  src: url('../fonts/ibm-plex-sans.woff2') format('woff2');
}

@font-face {
  font-family: 'IBM Plex Mono';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url('../fonts/ibm-plex-mono-400.woff2') format('woff2');
}

@font-face {
  font-family: 'IBM Plex Mono';
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: url('../fonts/ibm-plex-mono-500.woff2') format('woff2');
}
`;

const css = `${fontCss}\n${styleBlocks.join('\n\n')}`;

let html = source.replace(/<style>[\s\S]*?<\/style>/gi, '');
html = html.replace(/<link rel="preconnect"[^>]*>\s*/gi, '');
html = html.replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>\s*/gi, '');
const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
const title = titleMatch ? titleMatch[1].trim() : 'Agent Hub Zielbild';
html = html.replace(/<title>[\s\S]*?<\/title>/i, '');
html = html.replace(
  /<head>/i,
  `<head>\n<title>${title}</title>\n<link rel="stylesheet" href="styles.css">`,
);

const examples = join(root, 'examples');
const originalDir = join(examples, '01-original-html');
const drawioDir = join(examples, '02-html-drawio-svg');

mkdirSync(originalDir, { recursive: true });
mkdirSync(drawioDir, { recursive: true });
mkdirSync(join(drawioDir, 'assets'), { recursive: true });

writeFileSync(join(originalDir, 'index.html'), html);
writeFileSync(join(originalDir, 'styles.css'), css);

const pictures = [
  ['landscape', 'Zielarchitektur des Agent-Harness'],
  ['harness', 'Harness-Schleife mit parallelen Tool-Calls'],
  ['ingestion', 'Ingestion-Pipeline und Abfragepfad'],
].map(
  ([name, alt]) => `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/${name}-dark.drawio.svg">
  <img src="assets/${name}-light.drawio.svg" alt="${alt}">
</picture>`,
);

let pictureIndex = 0;
const drawioHtml = html.replace(/<svg[\s\S]*?<\/svg>/gi, () => {
  const replacement = pictures[pictureIndex];
  pictureIndex += 1;
  return replacement || '';
});

writeFileSync(join(drawioDir, 'index.html'), drawioHtml);
writeFileSync(
  join(drawioDir, 'styles.css'),
  `${css}\n\n/* Referenzierte SVGs statt Inline-SVG */\n.panel img {\n  display: block;\n  width: 100%;\n  min-width: 900px;\n  height: auto;\n}\n`,
);

console.log(`wrote ${join(originalDir, 'index.html')}`);
console.log(`wrote ${join(drawioDir, 'index.html')} with ${pictureIndex} picture references`);
