#!/usr/bin/env node
/**
 * Verify the *real* VS Code Markdown preview, not a static approximation.
 *
 * It starts a separate VS Code instance with a throw-away profile, opens
 * examples/03-markdown/index.md via a tiny test extension, then talks to the
 * preview webview through the DevTools protocol. Because the webview is a
 * normal Chrome target, the script can read computed styles and take a
 * screenshot of the actual workbench window.
 *
 * Usage:
 *   node tools/verify-preview.mjs --theme=light
 *   node tools/verify-preview.mjs --theme=dark
 *   node tools/verify-preview.mjs --theme=light --vsix=markdown-layout-0.3.0.vsix
 *   node tools/verify-preview.mjs --theme=dark --color-theme="One Dark Pro"
 *
 * Options:
 *   --theme=light|dark   VS Code theme kind to test (default: light)
 *   --preview-theme=auto|light|dark
 *                        Preview-only override written to
 *                        markdownLayout.previewTheme (default: auto)
 *   --color-theme=<name> Workbench colour theme to select (default: the
 *                        matching Default Dark/Light Modern). When the name
 *                        contains "One Dark Pro", the installed theme
 *                        extension is copied into the throw-away profile and
 *                        its preview styles are therefore loaded too.
 *   --file=<path>        Markdown file (default: examples/03-markdown/index.md)
 *   --out=<dir>          Screenshot/report directory (default: /tmp/ml-preview/real)
 *   --vsix=<path>        Install this VSIX into the throw-away profile instead
 *                        of loading extension/ as an unpacked dev extension
 *   --port=<n>           DevTools port (default: random free port)
 *   --no-responsive      Skip the narrow-width checks
 *   --keep               Leave the test VS Code window open
 *   --verbose            Print protocol/launch details
 */

import { execFileSync, spawn } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:net';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateRawSync } from 'node:zlib';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');

const options = parseArgs(process.argv.slice(2));
const file = resolve(options.file || join(root, 'examples/03-markdown/index.md'));
const themeName = options.colorTheme
  || (options.theme === 'dark' ? 'Default Dark Modern' : 'Default Light Modern');
const themeClass = options.theme === 'dark' ? 'vscode-dark' : 'vscode-light';
const usesOneDarkPro = /\bOne Dark Pro\b/i.test(themeName);

/** The effective preview theme: forced setting first, workbench otherwise. */
function previewIsDark() {
  if (options.previewTheme === 'light') return false;
  if (options.previewTheme === 'dark') return true;
  return options.theme === 'dark';
}

const outDir = resolve(options.out || '/tmp/ml-preview/real');
const code = findCode();

mkdirSync(outDir, { recursive: true });

const profile = mkdtempSync(join(tmpdir(), 'ml-vscode-'));
const userData = join(profile, 'user-data');
const extensions = join(profile, 'extensions');
const harness = join(root, 'tools/preview-harness');
const vscodeLog = join(profile, 'vscode.log');
const harnessLog = join(profile, 'harness.log');

const ONE_DARK_PRO_ID = 'zhuangtongfa.material-theme-3.20.7';

let child;
let cdp;

async function main() {
  try {
  if (usesOneDarkPro) {
    installOneDarkProTheme();
  }

  if (options.vsix) {
    installVsix(resolve(options.vsix));
  }

  writeSettings();
  const requestedPort = options.port ? Number(options.port) : await freePort();
  log(`starting ${code} (requested port ${requestedPort})`);
  startCode(requestedPort);

  const port = await waitForDevToolsPort(requestedPort);
  log(`DevTools port ${port}`);
  const targets = await waitForTargets(port);
  const page = targets.find((target) => target.type === 'page' && /Preview|index\.md/i.test(target.title || ''))
    || targets.find((target) => target.type === 'page');
  if (!page) {
    throw new Error(`No workbench page target found:\n${targets.map((t) => `${t.type} ${t.title}`).join('\n')}`);
  }

  cdp = await Cdp.connect(page.webSocketDebuggerUrl);
  const sessionId = await attachToPreview(cdp);
  await waitForPreview(cdp, sessionId);

  const report = await collectAndCheck(cdp, sessionId);
  await captureScreenshots(cdp, sessionId, report);
  await checkLightbox(cdp, sessionId, report);
  await checkResponsive(cdp, sessionId, report);

  const reportPath = join(outDir, `report-${options.theme}.json`);
  writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);

  printReport(report, reportPath);
  if (report.checks.some((check) => !check.ok)) {
    process.exitCode = 1;
  }
  } catch (error) {
    console.error(`\nverify-preview failed: ${error.message}\n`);
    if (existsSync(vscodeLog)) {
      console.error(`VS Code log: ${vscodeLog}`);
      console.error(tail(vscodeLog, 30));
    }
    if (existsSync(harnessLog)) {
      console.error(`Harness log: ${harnessLog}`);
      console.error(tail(harnessLog, 30));
    }
    process.exitCode = 1;
  } finally {
    if (cdp) {
      cdp.close();
    }
    if (options.keep) {
      console.log(`\nkept test instance open (profile: ${profile})`);
    } else {
      await stopCode();
      rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
    }
  }
}

function parseArgs(argv) {
  const parsed = { theme: 'light' };
  for (const arg of argv) {
    if (arg === '--keep') parsed.keep = true;
    else if (arg === '--verbose') parsed.verbose = true;
    else if (arg === '--no-responsive') parsed.noResponsive = true;
    else if (arg.startsWith('--theme=')) parsed.theme = arg.slice(8);
    else if (arg.startsWith('--preview-theme=')) parsed.previewTheme = arg.slice(16);
    else if (arg.startsWith('--color-theme=')) parsed.colorTheme = arg.slice(14);
    else if (arg.startsWith('--file=')) parsed.file = arg.slice(7);
    else if (arg.startsWith('--out=')) parsed.out = arg.slice(6);
    else if (arg.startsWith('--vsix=')) parsed.vsix = arg.slice(7);
    else if (arg.startsWith('--port=')) parsed.port = arg.slice(7);
    else throw new Error(`Unknown argument: ${arg}`);
  }
  if (!['light', 'dark'].includes(parsed.theme)) {
    throw new Error(`--theme must be "light" or "dark", got "${parsed.theme}"`);
  }
  if (parsed.previewTheme && !['auto', 'light', 'dark'].includes(parsed.previewTheme)) {
    throw new Error(`--preview-theme must be "auto", "light" or "dark", got "${parsed.previewTheme}"`);
  }
  return parsed;
}

function findCode() {
  if (process.env.VSCODE_BIN) return process.env.VSCODE_BIN;
  const mac = '/Applications/Visual Studio Code.app/Contents/MacOS/Code';
  if (existsSync(mac)) return mac;
  const linux = '/usr/share/code/code';
  if (existsSync(linux)) return linux;
  return 'code';
}

function installVsix(vsix) {
  if (!existsSync(vsix)) throw new Error(`VSIX not found: ${vsix}`);
  mkdirSync(extensions, { recursive: true });
  log(`installing ${vsix}`);

  // Never call the Code CLI here: `--install-extension` timed out and left
  // the throw-away profile half-written. A VSIX is just a ZIP, so unpack it
  // and place the payload where VS Code scans for extensions.
  const temp = mkdtempSync(join(tmpdir(), 'ml-vsix-'));
  try {
    extractZip(vsix, temp);
    const payload = join(temp, 'extension');
    const manifestPath = join(payload, 'package.json');
    if (!existsSync(manifestPath)) {
      throw new Error(`VSIX has no extension/package.json: ${vsix}`);
    }
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    const { publisher, name, version } = manifest;
    if (!publisher || !name || !version) {
      throw new Error(`VSIX package.json is missing publisher/name/version: ${vsix}`);
    }

    const target = join(extensions, `${publisher}.${name}-${version}`);
    rmSync(target, { recursive: true, force: true });
    cpSync(payload, target, { recursive: true });

    const vsixManifest = join(temp, 'extension.vsixmanifest');
    if (existsSync(vsixManifest)) {
      cpSync(vsixManifest, join(target, '.vsixmanifest'));
    }
    log(`installed ${publisher}.${name}@${version} into ${target}`);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

/**
 * One Dark Pro contributes its own markdown.previewStyles. Copy the installed
 * theme extension into the throw-away profile so the preview is tested with
 * exactly the stylesheet combination that broke the user's real window.
 */
function installOneDarkProTheme() {
  const source = join(homedir(), '.vscode', 'extensions', ONE_DARK_PRO_ID);
  if (!existsSync(source)) {
    throw new Error(
      `One Dark Pro theme not found at ${source}. Install ${ONE_DARK_PRO_ID} or pick another --color-theme.`,
    );
  }
  const target = join(extensions, ONE_DARK_PRO_ID);
  mkdirSync(extensions, { recursive: true });
  rmSync(target, { recursive: true, force: true });
  cpSync(source, target, { recursive: true });
  log(`copied One Dark Pro theme to ${target}`);
}

/**
 * Minimal ZIP reader (stored + deflate) so the verifier needs no `unzip`
 * binary and, more importantly, never invokes the VS Code CLI.
 */
function extractZip(zipPath, destDir) {
  const buffer = readFileSync(zipPath);
  const eocd = findEndOfCentralDirectory(buffer);
  if (eocd < 0) throw new Error(`Not a ZIP archive: ${zipPath}`);

  const entryCount = buffer.readUInt16LE(eocd + 10);
  const root = resolve(destDir);
  let offset = buffer.readUInt32LE(eocd + 16);

  for (let index = 0; index < entryCount; index += 1) {
    if (buffer.readUInt32LE(offset) !== 0x02014b50) {
      throw new Error(`Corrupt ZIP central directory: ${zipPath}`);
    }
    const method = buffer.readUInt16LE(offset + 10);
    const compressedSize = buffer.readUInt32LE(offset + 20);
    const fileNameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    const localOffset = buffer.readUInt32LE(offset + 42);
    const fileName = buffer.toString('utf8', offset + 46, offset + 46 + fileNameLength);
    offset += 46 + fileNameLength + extraLength + commentLength;

    if (fileName.endsWith('/')) continue;

    const localNameLength = buffer.readUInt16LE(localOffset + 26);
    const localExtraLength = buffer.readUInt16LE(localOffset + 28);
    const dataStart = localOffset + 30 + localNameLength + localExtraLength;
    const compressed = buffer.subarray(dataStart, dataStart + compressedSize);
    const contents = method === 0
      ? compressed
      : method === 8
        ? inflateRawSync(compressed)
        : null;
    if (!contents) {
      throw new Error(`Unsupported ZIP compression method ${method} for ${fileName}`);
    }

    const target = resolve(root, fileName);
    if (target !== root && !target.startsWith(`${root}${sep}`)) {
      throw new Error(`Unsafe ZIP entry: ${fileName}`);
    }
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, contents);
  }
}

function findEndOfCentralDirectory(buffer) {
  const signature = 0x06054b50;
  const minimum = Math.max(0, buffer.length - 22 - 0xffff);
  for (let offset = buffer.length - 22; offset >= minimum; offset -= 1) {
    if (buffer.readUInt32LE(offset) === signature) return offset;
  }
  return -1;
}

function writeSettings() {
  mkdirSync(join(userData, 'User'), { recursive: true });
  writeFileSync(
    join(userData, 'User', 'settings.json'),
    `${JSON.stringify(
      {
        'workbench.colorTheme': themeName,
        'markdownLayout.previewTheme': options.previewTheme || 'auto',
        'workbench.startupEditor': 'none',
        'workbench.tips.enabled': false,
        'workbench.secondarySideBar.defaultVisibility': 'hidden',
        'chat.commandCenter.enabled': false,
        'window.commandCenter': false,
        'window.restoreWindows': 'none',
        'editor.minimap.enabled': false,
        'security.workspace.trust.enabled': false,
        'git.openRepositoryInParentFolders': 'never',
      },
      null,
      2,
    )}\n`,
  );
}

function startCode(port) {
  const args = [
    '--user-data-dir', userData,
    '--extensions-dir', extensions,
    '--remote-debugging-port', String(port),
    '--new-window',
    '--skip-welcome',
    '--disable-workspace-trust',
    '--disable-background-timer-throttling',
    '--disable-backgrounding-occluded-windows',
    '--disable-renderer-backgrounding',
    '--disable-features=CalculateNativeWinOcclusion',
    dirname(file),
  ];

  if (options.vsix) {
    args.unshift('--extensionDevelopmentPath', harness);
  } else {
    args.unshift('--extensionDevelopmentPath', join(root, 'extension'), '--extensionDevelopmentPath', harness);
  }

  const logFd = openLog(vscodeLog);
  child = spawn(code, args, {
    detached: true,
    stdio: ['ignore', logFd, logFd],
    env: {
      ...process.env,
      ML_THEME: themeName,
      ML_PREVIEW_FILE: file,
      ML_HARNESS_LOG: harnessLog,
    },
  });
  child.unref();
}

function openLog(path) {
  return openSync(path, 'a');
}

async function stopCode() {
  if (!child || !child.pid) return;
  try {
    process.kill(-child.pid, 'SIGTERM');
  } catch {
    try {
      child.kill('SIGTERM');
    } catch {
      // Already gone.
    }
  }
  // Give Electron a moment to release profile files before removing them.
  await delay(800);

  // A VS Code main process can outlive the launcher PID. Kill only processes
  // tied to this run's throw-away profile, never the user's normal window.
  try {
    execFileSync('pkill', ['-f', profile], { stdio: 'ignore' });
  } catch {
    // No matching process left.
  }
  await delay(200);
}

async function freePort() {
  return new Promise((resolvePort) => {
    const server = createServer();
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolvePort(port));
    });
  });
}

async function waitForDevToolsPort(fallbackPort) {
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    if (existsSync(vscodeLog)) {
      const match = readFileSync(vscodeLog, 'utf8').match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)/);
      if (match) return Number(match[1]);
    }
    if (child && child.exitCode !== null) {
      throw new Error(`VS Code exited with code ${child.exitCode}`);
    }
    await delay(200);
  }
  return fallbackPort;
}

async function waitForTargets(port) {
  const endpoint = `http://127.0.0.1:${port}/json/list`;
  const deadline = Date.now() + 45000;
  let lastError;
  while (Date.now() < deadline) {
    if (child && child.exitCode !== null) {
      throw new Error(`VS Code exited with code ${child.exitCode}`);
    }
    try {
      const response = await fetch(endpoint);
      if (response.ok) {
        const targets = await response.json();
        if (targets.length) return targets;
      }
    } catch (error) {
      lastError = error;
    }
    await delay(300);
  }
  throw new Error(`DevTools endpoint did not appear: ${lastError?.message || 'timeout'}`);
}

async function attachToPreview(client) {
  const sessions = [];
  client.on('Target.attachedToTarget', (params) => {
    const info = params.targetInfo;
    if (options.verbose) log(`attached ${params.sessionId} ${info.type} ${info.url}`);
    if (info.type === 'iframe') sessions.push(params.sessionId);
  });
  await client.send('Target.setAutoAttach', {
    autoAttach: true,
    waitForDebuggerOnStart: false,
    flatten: true,
  });

  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    if (sessions.length) return sessions[0];
    await delay(200);
  }
  throw new Error('Preview webview target did not appear. Is the harness extension loaded?');
}

async function waitForPreview(client, sessionId) {
  const expression = `(() => {
    const host = document.querySelector('iframe');
    const d = host && host.contentDocument;
    if (!d || !d.body) return { ready: false, reason: 'no preview document' };
    const heading = d.querySelector('h1');
    const table = d.querySelector('.md-table-wrap');
    const image = d.querySelector('img[src*=".drawio.svg"]');
    const imageReady = !image || (image.complete && image.naturalWidth > 0);
    const fontsReady = d.fonts.status === 'loaded';
    return {
      ready: Boolean(heading && d.body.innerText.includes('Agent Hub Zielbild') && table && imageReady && fontsReady),
      reason: !heading ? 'no heading'
        : !table ? 'waiting for preview script'
        : !fontsReady ? 'waiting for fonts'
        : !imageReady ? 'waiting for diagram'
        : 'ready',
      bodyClass: d.body.className,
      fontsStatus: d.fonts.status,
    };
  })()`;

  const deadline = Date.now() + 40000;
  let timeouts = 0;
  let last;
  while (Date.now() < deadline) {
    try {
      last = await client.evaluate(sessionId, expression, 2500);
      timeouts = 0;
      if (last && last.ready) return;
    } catch (error) {
      if (/timed out/i.test(error.message)) {
        timeouts += 1;
        if (timeouts >= 4) {
          throw new Error(
            'The preview renderer is not answering. A preview script is probably blocking the webview (MutationObserver loop).',
          );
        }
      } else {
        throw error;
      }
    }
    await delay(300);
  }
  throw new Error(`Preview did not become ready: ${JSON.stringify(last)}`);
}

/**
 * Run a snippet inside the preview iframe's content document.
 *
 * The snippet receives `d` (preview document) and `win` (its window) and must
 * return a serialisable value. Keeping the iframe traversal in one place makes
 * the checks below short and avoids repeating a stale `contentDocument` lookup.
 */
async function evalInPreview(client, sessionId, body, timeout = 5000) {
  const expression = `(() => {
    const host = document.querySelector('iframe');
    const d = host && host.contentDocument;
    if (!d || !d.body) throw new Error('preview contentDocument is not available');
    const win = d.defaultView;
${body}
  })()`;
  return client.evaluate(sessionId, expression, timeout);
}

function colorChannels(value) {
  const text = String(value || '');
  const rgb = text.match(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)/);
  if (rgb) return `${rgb[1]},${rgb[2]},${rgb[3]}`;
  const srgb = text.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
  if (srgb) {
    return srgb.slice(1, 4).map((channel) => Math.round(Number(channel) * 255)).join(',');
  }
  return null;
}

function isOpaque(value) {
  return Boolean(value) && value !== 'transparent' && !/rgba\(\s*0,\s*0,\s*0,\s*0\s*\)/.test(value);
}

/** A tinted chip whose green channel leads: opaque, and clearly green. */
function isGreenTint(value) {
  if (!isOpaque(value)) return false;
  const channels = colorChannels(value);
  if (!channels) return false;
  const [red, green, blue] = channels.split(',').map(Number);
  return green > red + 8 && green > blue + 8;
}

function near(actual, expected, tolerance = 0.1) {
  const number = Number.parseFloat(actual);
  return Number.isFinite(number) && Math.abs(number - expected) <= tolerance;
}

function channelsNear(actual, expected, tolerance = 2) {
  if (!actual || !expected) return false;
  const a = actual.split(',').map(Number);
  const e = expected.split(',').map(Number);
  return a.length === 3 && e.length === 3 && a.every((value, index) => Math.abs(value - e[index]) <= tolerance);
}

function isRelativeDiagramHref(value) {
  if (typeof value !== 'string' || !value) return false;
  if (value.startsWith('/') || value.startsWith('//')) return false;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return false;
  return /\.drawio\.svg$/i.test(value);
}

async function collectAndCheck(client, sessionId) {
  const styles = await evalInPreview(
    client,
    sessionId,
    `
    const q = (selector) => d.querySelector(selector);
    const css = (element) => (element ? win.getComputedStyle(element) : null);
    const rect = (element) => {
      if (!element) return null;
      const r = element.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    };
    const table = q('.md-table-wrap');
    const scroll = q('.md-table-scroll');
    const plainTable = q('.md-table-wrap table:not(.frontmatter)');
    const bodyCell = q('.md-table-wrap table:not(.frontmatter) tbody td');
    const headCell = q('.md-table-wrap table:not(.frontmatter) thead th');
    const tableCode = q('.md-table-wrap table:not(.frontmatter) td code');
    const lastCell = q('.md-table-wrap table:not(.frontmatter) tbody tr:last-child td');
    const image = q('.markdown-body img[src*=".drawio.svg"]');
    const diagramLink = image ? image.closest('a.md-diagram-link') : null;
    const zoomButton = q('.md-figure .md-zoom-button');
    const paragraph = q('.markdown-body p');
    const inlineCode = q('.markdown-body p code') || q('.markdown-body code:not(pre code)');
    const inlineCodeFirstChild = q('.markdown-body :not(pre) > code:first-child');
    const listItem = q('.markdown-body li');
    let listMarkerColor = null;
    if (listItem) {
      try {
        listMarkerColor = getComputedStyle(listItem, '::marker').color;
      } catch {
        listMarkerColor = null;
      }
    }
    const listMarkerToken = getComputedStyle(d.body).getPropertyValue('--md-list-marker').trim();
    const pre = q('.markdown-body pre');
    const quote = q('.markdown-body blockquote');
    const hr = q('.markdown-body hr');
    const page = q('.markdown-body');
    const loadedFonts = [...d.fonts]
      .filter((font) => font.status === 'loaded')
      .map((font) => font.family);
    return {
      bodyClass: d.body.className,
      previewTheme: d.body.dataset.mdPreviewTheme || null,
      themeName: d.body.getAttribute('data-vscode-theme-name'),
      bodyFont: css(d.body).fontFamily,
      bodySize: css(d.body).fontSize,
      bodyLineHeight: css(d.body).lineHeight,
      bodyColor: css(d.body).color,
      bodyBackground: css(d.body).backgroundColor,
      listMarkerColor,
      listMarkerToken,
      page: page ? { maxWidth: css(page).maxWidth } : null,
      paragraph: paragraph ? { maxWidth: css(paragraph).maxWidth } : null,
      h1Font: css(q('h1'))?.fontFamily ?? null,
      h2Font: css(q('h2'))?.fontFamily ?? null,
      h2Color: css(q('h2'))?.color ?? null,
      inlineCode: inlineCode ? {
        fontFamily: css(inlineCode).fontFamily,
        fontSize: css(inlineCode).fontSize,
        background: css(inlineCode).backgroundColor,
        color: css(inlineCode).color,
        borderTopWidth: css(inlineCode).borderTopWidth,
        borderTopStyle: css(inlineCode).borderTopStyle,
        borderTopColor: css(inlineCode).borderTopColor,
        padding: css(inlineCode).padding,
        margin: css(inlineCode).margin,
      } : null,
      inlineCodeFirstChild: inlineCodeFirstChild ? {
        padding: css(inlineCodeFirstChild).padding,
        margin: css(inlineCodeFirstChild).margin,
      } : null,
      pre: pre ? {
        background: css(pre).backgroundColor,
        borderTopWidth: css(pre).borderTopWidth,
        borderTopStyle: css(pre).borderTopStyle,
        borderTopColor: css(pre).borderTopColor,
        radius: css(pre).borderRadius,
      } : null,
      quote: quote ? {
        borderTopWidth: css(quote).borderTopWidth,
        borderLeftWidth: css(quote).borderLeftWidth,
        borderLeftStyle: css(quote).borderLeftStyle,
        borderLeftColor: css(quote).borderLeftColor,
        background: css(quote).backgroundColor,
      } : null,
      hr: hr ? {
        height: css(hr).height,
        borderTopWidth: css(hr).borderTopWidth,
      } : null,
      tableCount: d.querySelectorAll('.md-table-wrap').length,
      tableWrap: table ? {
        rect: rect(table),
        borderTopWidth: css(table).borderTopWidth,
        borderTopStyle: css(table).borderTopStyle,
        borderTopColor: css(table).borderTopColor,
        radius: css(table).borderRadius,
        background: css(table).backgroundColor,
        overflow: css(table).overflow,
      } : null,
      tableScroll: scroll ? {
        overflowX: css(scroll).overflowX,
        overflowY: css(scroll).overflowY,
      } : null,
      table: plainTable ? {
        display: css(plainTable).display,
        minWidth: css(plainTable).minWidth,
        radius: css(plainTable).borderRadius,
        fontFamily: css(plainTable).fontFamily,
        fontSize: css(plainTable).fontSize,
      } : null,
      tableNesting: plainTable ? {
        inScroll: Boolean(plainTable.closest('.md-table-scroll')),
        scrollParentIsWrap: Boolean(
          plainTable.closest('.md-table-scroll')?.parentElement?.classList.contains('md-table-wrap'),
        ),
      } : null,
      tableCell: bodyCell ? {
        borderRightWidth: css(bodyCell).borderRightWidth,
        borderBottomWidth: css(bodyCell).borderBottomWidth,
      } : null,
      tableHead: headCell ? {
        textTransform: css(headCell).textTransform,
        letterSpacing: css(headCell).letterSpacing,
        whiteSpace: css(headCell).whiteSpace,
        fontSize: css(headCell).fontSize,
        fontWeight: css(headCell).fontWeight,
        fontFamily: css(headCell).fontFamily,
        color: css(headCell).color,
        background: css(headCell).backgroundColor,
      } : null,
      tableCode: tableCode ? {
        fontFamily: css(tableCode).fontFamily,
        background: css(tableCode).backgroundColor,
        color: css(tableCode).color,
        borderTopWidth: css(tableCode).borderTopWidth,
        borderTopStyle: css(tableCode).borderTopStyle,
        borderTopColor: css(tableCode).borderTopColor,
      } : null,
      tableLastRow: lastCell ? { borderBottomWidth: css(lastCell).borderBottomWidth } : null,
      image: image ? {
        src: image.currentSrc || image.src,
        loaded: image.complete && image.naturalWidth > 0,
        minWidth: css(image).minWidth,
        cursor: css(image).cursor,
        inDiagramLink: Boolean(diagramLink),
        linkHref: diagramLink ? diagramLink.getAttribute('href') : null,
        linkDataHref: diagramLink ? diagramLink.getAttribute('data-href') : null,
        linkTitle: diagramLink ? diagramLink.getAttribute('title') : null,
        role: image.getAttribute('role'),
        tabindex: image.getAttribute('tabindex'),
      } : null,
      zoomButton: zoomButton ? {
        text: zoomButton.textContent,
        cursor: css(zoomButton).cursor,
      } : null,
      loadedFonts,
    };
    `,
    8000,
  );

  const workbenchDark = options.theme === 'dark';
  const forcedTheme = options.previewTheme === 'light' || options.previewTheme === 'dark'
    ? options.previewTheme
    : 'auto';
  const dark = previewIsDark();
  const expected = {
    bg: dark ? 'rgb(17, 21, 27)' : 'rgb(247, 243, 233)',
    surface: dark ? 'rgb(25, 32, 42)' : 'rgb(255, 255, 255)',
    // Forced preview modes own the code-card surface and token palette too.
    codeBg: dark ? 'rgb(25, 32, 42)' : 'rgb(255, 255, 255)',
    line: dark ? 'rgb(46, 56, 69)' : 'rgb(228, 220, 203)',
    accent: dark ? 'rgb(114, 169, 234)' : 'rgb(29, 94, 168)',
    accentSoft: dark ? 'rgb(27, 42, 61)' : 'rgb(226, 235, 247)',
    muted: dark ? 'rgb(152, 164, 179)' : 'rgb(88, 100, 116)',
    h3: dark ? 'rgb(169, 195, 224)' : 'rgb(61, 90, 120)',
    // The header is no longer a band; it uses the surface token.
    tableHeadBg: dark ? 'rgb(25, 32, 42)' : 'rgb(255, 255, 255)',
    // Inline code uses the green ext palette in both themes.
    inlineCodeBg: dark ? '29,40,48' : '242,248,245',
    inlineCodeInk: dark ? '159,214,185' : '47,117,82',
    inlineCodeBorder: dark ? '159,214,185' : '47,117,82',
    // List markers use the reference palette's dormant orange.
    listMarker: dark ? 'rgb(226, 165, 92)' : 'rgb(217, 139, 109)',
    listMarkerToken: dark ? '#e2a55c' : '#d98b6d',
  };
  const checks = [];
  const check = (name, ok, actual, expectedValue) => checks.push({ name, ok, actual, expected: expectedValue });

  check('theme class', styles.bodyClass.includes(themeClass), styles.bodyClass, themeClass);
  check('preview theme mode', styles.previewTheme === forcedTheme,
    styles.previewTheme, forcedTheme);
  const forcedClass = forcedTheme === 'light' ? 'md-force-light'
    : forcedTheme === 'dark' ? 'md-force-dark' : null;
  check(
    forcedClass ? `preview carries the ${forcedClass} class` : 'preview stays in auto theme mode',
    forcedClass ? styles.bodyClass.includes(forcedClass) : !/md-force-/.test(styles.bodyClass),
    styles.bodyClass,
    forcedClass || 'no md-force-* class',
  );
  if (usesOneDarkPro) {
    check(
      'preview body reports One Dark Pro',
      /\bOne Dark Pro\b/i.test(styles.themeName || ''),
      styles.themeName,
      'data-vscode-theme-name containing "One Dark Pro"',
    );
  }
  check('page background', styles.bodyBackground === expected.bg, styles.bodyBackground, expected.bg);
  check('body uses IBM Plex Sans',
    /IBM Plex Sans/.test(styles.bodyFont),
    styles.bodyFont, '"IBM Plex Sans", sans-serif stack');
  check('body font size', styles.bodySize === '17px', styles.bodySize, '17px');
  check('body line height', near(styles.bodyLineHeight, 17 * 1.7), styles.bodyLineHeight, '28.9px (1.7 x 17px)');
  check('.markdown-body max width', styles.page?.maxWidth === '920px', styles.page?.maxWidth, '920px');
  check('p max width', Boolean(styles.paragraph) && styles.paragraph.maxWidth !== 'none'
    && Number.parseFloat(styles.paragraph.maxWidth) > 0, styles.paragraph?.maxWidth, '80ch (not none)');
  check('headlines use IBM Plex Sans',
    /IBM Plex Sans/.test(styles.h2Font || '') && !/IBM Plex Serif/.test(styles.h2Font || ''),
    styles.h2Font, '"IBM Plex Sans", sans-serif stack');
  check('H2 accent color', styles.h2Color === expected.accent, styles.h2Color, expected.accent);

  check('inline code uses IBM Plex Mono', /IBM Plex Mono/.test(styles.inlineCode?.fontFamily || ''),
    styles.inlineCode?.fontFamily, 'IBM Plex Mono');
  check('inline code size is 0.86em', near(styles.inlineCode?.fontSize, 17 * 0.86),
    styles.inlineCode?.fontSize, '14.62px (0.86em of 17px)');
  check('inline code uses the green ext chip tint',
    channelsNear(colorChannels(styles.inlineCode?.background), expected.inlineCodeBg),
    styles.inlineCode?.background,
    `rgb(${expected.inlineCodeBg})`);
  check('inline code ink is green',
    channelsNear(colorChannels(styles.inlineCode?.color), expected.inlineCodeInk)
      && isGreenTint(styles.inlineCode?.color),
    styles.inlineCode?.color,
    `rgb(${expected.inlineCodeInk}) with green leading`);
  check('inline code has a 1px green border',
    styles.inlineCode?.borderTopWidth === '1px'
      && styles.inlineCode?.borderTopStyle === 'solid'
      && channelsNear(colorChannels(styles.inlineCode?.borderTopColor), expected.inlineCodeBorder)
      && isGreenTint(styles.inlineCode?.borderTopColor),
    `${styles.inlineCode?.borderTopWidth} ${styles.inlineCode?.borderTopStyle} ${styles.inlineCode?.borderTopColor}`,
    `1px solid rgb(${expected.inlineCodeBorder})`);
  check('inline code has 0.5px 4px 1.5px padding',
    styles.inlineCode?.padding === '0.5px 4px 1.5px',
    styles.inlineCode?.padding, '0.5px 4px 1.5px');
  check('inline code keeps a 3px right margin', styles.inlineCode?.margin.startsWith('0px 3px'),
    styles.inlineCode?.margin, '0px 3px 0px 3px for a mid-sentence chip');
  check('inline code adds a 3px left margin only after preceding content',
    styles.inlineCode?.margin === '0px 3px'
      || styles.inlineCode?.margin === '0px 3px 0px 3px',
    styles.inlineCode?.margin, '0px 3px (or 0px 3px 0px 3px)');
  check('inline code at block start has no left margin',
    styles.inlineCodeFirstChild?.margin === '0px 3px 0px 0px',
    styles.inlineCodeFirstChild?.margin, '0px 3px 0px 0px');
  check('inline code at block start uses the same padding',
    styles.inlineCodeFirstChild?.padding === '0.5px 4px 1.5px',
    styles.inlineCodeFirstChild?.padding, '0.5px 4px 1.5px');

  // Chromium exposes ::marker here; if it does not, fall back to the token.
  const markerRendered = Boolean(styles.listMarkerColor)
    && styles.listMarkerColor !== styles.bodyColor;
  const markerMatches = markerRendered
    && colorChannels(styles.listMarkerColor) === colorChannels(expected.listMarker);
  const markerTokenMatches = String(styles.listMarkerToken || '').toLowerCase()
    === expected.listMarkerToken;
  check('list markers use the warm orange accent', markerMatches || markerTokenMatches,
    markerRendered ? styles.listMarkerColor : styles.listMarkerToken,
    markerRendered ? expected.listMarker : expected.listMarkerToken);

  check('code block follows the preview theme surface',
    styles.pre?.background === expected.codeBg,
    styles.pre?.background, expected.codeBg);
  check('code block has a line border',
    styles.pre?.borderTopWidth === '1px'
      && styles.pre?.borderTopStyle === 'solid'
      && styles.pre?.borderTopColor === expected.line,
    `${styles.pre?.borderTopWidth} ${styles.pre?.borderTopStyle} ${styles.pre?.borderTopColor}`,
    `1px solid ${expected.line}`);
  check('code block radius 6px', styles.pre?.radius === '6px', styles.pre?.radius, '6px');

  check('blockquote has no full border', styles.quote?.borderTopWidth === '0px',
    styles.quote?.borderTopWidth, '0px');
  check('blockquote has a 2px accent left border',
    styles.quote?.borderLeftWidth === '2px'
      && styles.quote?.borderLeftStyle === 'solid'
      && colorChannels(styles.quote?.borderLeftColor) === colorChannels(expected.accent),
    `${styles.quote?.borderLeftWidth} ${styles.quote?.borderLeftStyle} ${styles.quote?.borderLeftColor}`,
    `2px solid ${expected.accent}`);
  check('blockquote has a non-transparent background', isOpaque(styles.quote?.background),
    styles.quote?.background, 'opaque accent/surface tint');

  check('hr is a 1px hairline', styles.hr?.height === '1px', styles.hr?.height, '1px');
  check('hr has no border', styles.hr?.borderTopWidth === '0px', styles.hr?.borderTopWidth, '0px');

  check('tables wrapped as cards', styles.tableCount > 0, styles.tableCount, '> 0');
  check('table card radius 6px', styles.tableWrap?.radius === '6px', styles.tableWrap?.radius, '6px');
  check('table card border 1px',
    styles.tableWrap?.borderTopWidth === '1px'
      && styles.tableWrap?.borderTopStyle === 'solid'
      && styles.tableWrap?.borderTopColor === expected.line,
    `${styles.tableWrap?.borderTopWidth} ${styles.tableWrap?.borderTopStyle} ${styles.tableWrap?.borderTopColor}`,
    `1px solid ${expected.line}`);
  check('table card overflow hidden', styles.tableWrap?.overflow === 'hidden',
    styles.tableWrap?.overflow, 'hidden');
  check('table card has a surface', styles.tableWrap?.background === expected.surface,
    styles.tableWrap?.background, expected.surface);
  check('table scroll container overflow-x auto', styles.tableScroll?.overflowX === 'auto',
    styles.tableScroll?.overflowX, 'auto');
  check('table nested in scroll inside the card',
    Boolean(styles.tableNesting?.inScroll && styles.tableNesting?.scrollParentIsWrap),
    styles.tableNesting,
    'table.closest(.md-table-scroll) with .md-table-wrap as its parent');

  check('table uses the desktop table layout', styles.table?.display === 'table',
    styles.table?.display, 'table');
  check('table min width 720px', styles.table?.minWidth === '720px', styles.table?.minWidth, '720px');
  check('table itself has no radius', styles.table?.radius === '0px', styles.table?.radius, '0px');
  check('table cells have no vertical border', styles.tableCell?.borderRightWidth === '0px',
    styles.tableCell?.borderRightWidth, '0px');
  check('table uses IBM Plex Sans',
    /IBM Plex Sans/.test(styles.table?.fontFamily || ''),
    styles.table?.fontFamily, '"IBM Plex Sans", sans-serif stack');
  check('table font size 14px', styles.table?.fontSize === '14px', styles.table?.fontSize, '14px');

  check('table header is sentence case', styles.tableHead?.textTransform === 'none',
    styles.tableHead?.textTransform, 'none');
  check('table header has no letter spacing',
    styles.tableHead?.letterSpacing === 'normal' || styles.tableHead?.letterSpacing === '0px',
    styles.tableHead?.letterSpacing, 'normal or 0px');
  check('table header does not wrap', styles.tableHead?.whiteSpace === 'nowrap',
    styles.tableHead?.whiteSpace, 'nowrap');
  check('table header font size 13px', styles.tableHead?.fontSize === '13px',
    styles.tableHead?.fontSize, '13px');
  check('table header weight 600', styles.tableHead?.fontWeight === '600',
    styles.tableHead?.fontWeight, '600');
  check('table header uses IBM Plex Sans',
    /IBM Plex Sans/.test(styles.tableHead?.fontFamily || ''),
    styles.tableHead?.fontFamily, '"IBM Plex Sans", sans-serif stack');
  check('table header h3 color', styles.tableHead?.color === expected.h3,
    styles.tableHead?.color, expected.h3);
  check('table header background is the surface', styles.tableHead?.background === expected.tableHeadBg,
    styles.tableHead?.background, expected.tableHeadBg);
  check('table code chip uses the green ext chip tint',
    channelsNear(colorChannels(styles.tableCode?.background), expected.inlineCodeBg),
    styles.tableCode?.background,
    `rgb(${expected.inlineCodeBg})`);
  check('table code chip ink is green',
    channelsNear(colorChannels(styles.tableCode?.color), expected.inlineCodeInk)
      && isGreenTint(styles.tableCode?.color),
    styles.tableCode?.color,
    `rgb(${expected.inlineCodeInk}) with green leading`);
  check('table code chip has a 1px green border',
    styles.tableCode?.borderTopWidth === '1px'
      && styles.tableCode?.borderTopStyle === 'solid'
      && channelsNear(colorChannels(styles.tableCode?.borderTopColor), expected.inlineCodeBorder)
      && isGreenTint(styles.tableCode?.borderTopColor),
    `${styles.tableCode?.borderTopWidth} ${styles.tableCode?.borderTopStyle} ${styles.tableCode?.borderTopColor}`,
    `1px solid rgb(${expected.inlineCodeBorder})`);
  check('table last row has no bottom border', styles.tableLastRow?.borderBottomWidth === '0px',
    styles.tableLastRow?.borderBottomWidth, '0px');

  check('diagram loaded', Boolean(styles.image?.loaded), styles.image, 'image decoded');
  check('diagram min width 760px', styles.image?.minWidth === '760px', styles.image?.minWidth, '760px');
  check('diagram image cursor is edit pointer', styles.image?.cursor === 'pointer', styles.image?.cursor, 'pointer');
  check('diagram image sits inside an edit link', Boolean(styles.image?.inDiagramLink), styles.image?.linkHref, 'a.md-diagram-link');
  check('diagram edit link uses a relative .drawio.svg href', isRelativeDiagramHref(styles.image?.linkHref),
    styles.image?.linkHref, 'relative *.drawio.svg');
  check('diagram edit link keeps the same relative data-href', styles.image?.linkDataHref === styles.image?.linkHref,
    styles.image?.linkDataHref, styles.image?.linkHref);
  check('diagram edit link is titled for draw.io', /draw\.io bearbeiten/i.test(styles.image?.linkTitle || ''),
    styles.image?.linkTitle, 'In draw.io bearbeiten');
  check('diagram image is not a second lightbox button',
    !styles.image?.role && !styles.image?.tabindex, { role: styles.image?.role, tabindex: styles.image?.tabindex },
    'no role/tabindex (the edit link is focusable)');
  check('zoom button stays the lightbox trigger',
    styles.zoomButton?.text === '⤢' && styles.zoomButton?.cursor === 'zoom-in', styles.zoomButton, '⤢ with zoom-in cursor');
  // Two deliberate files: the light base is .drawio.svg, the dark variant is
  // -dark.drawio.svg. The same check runs in the light and dark passes.
  const diagramSrc = (styles.image?.src || '').split('?')[0];
  const diagramIsDarkVariant = /-dark\.drawio\.svg$/.test(diagramSrc);
  check(
    dark
      ? 'diagram uses the dark -dark.drawio.svg variant'
      : 'diagram uses the light base .drawio.svg',
    dark
      ? diagramIsDarkVariant
      : /\.drawio\.svg$/.test(diagramSrc) && !diagramIsDarkVariant,
    diagramSrc,
    dark ? '*-dark.drawio.svg' : '*.drawio.svg without -dark',
  );
  const expectedDiagramHref = dark ? /-dark\.drawio\.svg$/ : /(?<!-dark)\.drawio\.svg$/;
  check(
    'diagram edit link points at the displayed variant',
    expectedDiagramHref.test(String(styles.image?.linkHref || '')),
    styles.image?.linkHref,
    dark ? 'relative *-dark.drawio.svg' : 'relative *.drawio.svg',
  );
  check(
    'diagram edit link data-href mirrors the displayed variant',
    styles.image?.linkDataHref === styles.image?.linkHref,
    styles.image?.linkDataHref,
    styles.image?.linkHref,
  );

  // The <img> hides the SVG internals, so inspect both generated files:
  // light base #ffffff/#ccd3dc, dark #19202a/#2e3845, both static.
  for (const name of ['landscape', 'harness', 'ingestion']) {
    const lightFile = join(root, `examples/03-markdown/assets/${name}.drawio.svg`);
    const darkFile = join(root, `examples/03-markdown/assets/${name}-dark.drawio.svg`);
    const lightSource = existsSync(lightFile) ? readFileSync(lightFile, 'utf8') : '';
    const darkSource = existsSync(darkFile) ? readFileSync(darkFile, 'utf8') : '';

    const lightCard = lightSource.includes('fill="#ffffff"')
      && /fill="#ffffff" stroke="#ccd3dc" stroke-width="2"/.test(lightSource)
      && lightSource.includes('background=&quot;#ffffff&quot;')
      && !lightSource.includes('prefers-color-scheme')
      && !lightSource.includes('fill-opacity');
    check(`diagram ${name} has an opaque light base card`, lightCard,
      lightSource ? lightCard : 'missing file',
      '#ffffff card with #ccd3dc border, white page background, no variants');

    const darkCard = darkSource.includes('fill="#19202a"')
      && /fill="#19202a" stroke="#2e3845" stroke-width="2"/.test(darkSource)
      && darkSource.includes('background=&quot;#19202a&quot;')
      && !darkSource.includes('prefers-color-scheme')
      && !darkSource.includes('fill-opacity');
    check(`diagram ${name} has an opaque dark variant card`, darkCard,
      darkSource ? darkCard : 'missing file',
      '#19202a card with #2e3845 border, dark page background, no variants');
  }

  return {
    generatedAt: new Date().toISOString(),
    theme: options.theme,
    previewTheme: options.previewTheme || 'auto',
    colorTheme: themeName,
    file,
    mode: options.vsix ? 'vsix' : 'dev',
    checks,
    styles,
    screenshots: {},
  };
}

async function checkResponsive(client, sessionId, report) {
  if (options.noResponsive) return;

  report.responsive = [];
  for (const width of [900, 640]) {
    await client.send('Emulation.setDeviceMetricsOverride', {
      width,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await delay(500);

    const state = await evalInPreview(
      client,
      sessionId,
      `
      const figure = d.querySelector('.md-figure');
      const scroll = d.querySelector('.md-table-scroll');
      const table = d.querySelector('.md-table-wrap table:not(.frontmatter)');
      const head = table ? table.querySelector('thead') : null;
      const firstHeader = head ? head.querySelector('th') : null;
      const cell = table ? table.querySelector('tbody td') : null;
      const before = cell ? win.getComputedStyle(cell, '::before') : null;
      return {
        viewport: win.innerWidth,
        tableDisplay: table ? win.getComputedStyle(table).display : null,
        tableHeadDisplay: head ? win.getComputedStyle(head).display : null,
        tableOverflowX: scroll ? win.getComputedStyle(scroll).overflowX : null,
        tableMinWidth: table ? win.getComputedStyle(table).minWidth : null,
        tableCellLabel: before ? before.content : null,
        firstHeader: firstHeader ? firstHeader.textContent.trim() : null,
        tableClientWidth: scroll ? scroll.clientWidth : null,
        tableScrollWidth: scroll ? scroll.scrollWidth : null,
        figureScrollWidth: figure ? figure.scrollWidth : null,
        figureClientWidth: figure ? figure.clientWidth : null,
      };
      `,
      5000,
    );

    const mobile = state.viewport <= 720;

    if (mobile) {
      // CSS resolves attr() inside quotes, so strip them before comparing.
      const label = String(state.tableCellLabel ?? '').replace(/^["']|["']$/g, '');
      const expectedLabel = String(state.firstHeader ?? '').trim();

      report.checks.push({
        name: `table uses the mobile block layout at ${state.viewport}px viewport`,
        ok: state.tableDisplay === 'block',
        actual: state.tableDisplay,
        expected: 'block',
      });
      report.checks.push({
        name: `table header is hidden at ${state.viewport}px viewport`,
        ok: state.tableHeadDisplay === 'none',
        actual: state.tableHeadDisplay,
        expected: 'none',
      });
      report.checks.push({
        name: `table scroll container is visible at ${state.viewport}px viewport`,
        ok: state.tableOverflowX === 'visible',
        actual: state.tableOverflowX,
        expected: 'visible',
      });
      report.checks.push({
        name: `table cells render the first header as data label at ${state.viewport}px viewport`,
        ok: Boolean(expectedLabel) && label === expectedLabel,
        actual: { rendered: state.tableCellLabel, header: state.firstHeader },
        expected: `::before content equals "${expectedLabel}"`,
      });
    } else {
      report.checks.push({
        name: `table keeps the desktop table layout at ${state.viewport}px viewport`,
        ok: state.tableDisplay === 'table',
        actual: state.tableDisplay,
        expected: 'table',
      });
      report.checks.push({
        name: `table header stays a header group at ${state.viewport}px viewport`,
        ok: state.tableHeadDisplay === 'table-header-group',
        actual: state.tableHeadDisplay,
        expected: 'table-header-group',
      });
      report.checks.push({
        name: `table scroll container scrolls horizontally at ${state.viewport}px viewport`,
        ok: state.tableOverflowX === 'auto',
        actual: state.tableOverflowX,
        expected: 'auto',
      });
      report.checks.push({
        name: `table reports its desktop min width at ${state.viewport}px viewport`,
        ok: state.tableMinWidth === '720px',
        actual: state.tableMinWidth,
        expected: '720px',
      });
    }

    const path = join(outDir, `preview-${options.theme}-${width}.png`);
    await capturePage(client, path);
    report.responsive.push({ width, mobile, ...state, screenshot: path });
  }

  await client.send('Emulation.clearDeviceMetricsOverride');
  await delay(300);
}

async function checkLightbox(client, sessionId, report) {
  try {
    const openLightbox = () => evalInPreview(
      client,
      sessionId,
      `
      const button = d.querySelector('.md-figure .md-zoom-button');
      if (!button) return { ok: false, reason: 'no .md-zoom-button' };
      button.click();
      return { ok: Boolean(d.querySelector('.md-lightbox.is-open')) };
      `,
      4000,
    );

    // 1. Open and screenshot the real overlay before any close path runs.
    const trigger = await openLightbox();
    report.checks.push({
      name: 'lightbox trigger',
      ok: Boolean(trigger?.ok),
      actual: trigger,
      expected: '.md-zoom-button opens the lightbox',
    });
    if (!trigger?.ok) return;

    await delay(250);
    const opened = await evalInPreview(
      client,
      sessionId,
      `
      const box = d.querySelector('.md-lightbox.is-open');
      const image = box ? box.querySelector('img') : null;
      const edit = box ? box.querySelector('.md-lightbox-edit') : null;
      const diagramLink = d.querySelector('.markdown-body a.md-diagram-link');
      return {
        open: Boolean(box),
        src: image ? (image.currentSrc || image.src || '') : null,
        bodyLocked: d.body.classList.contains('md-lightbox-open'),
        edit: edit ? {
          hidden: edit.hidden,
          display: win.getComputedStyle(edit).display,
          href: edit.getAttribute('href'),
          dataHref: edit.getAttribute('data-href'),
          text: edit.textContent,
        } : null,
        diagramHref: diagramLink ? diagramLink.getAttribute('href') : null,
      };
      `,
      4000,
    );

    report.checks.push({
      name: 'lightbox shows the diagram',
      ok: opened.open && /\.drawio\.svg/.test(opened.src || ''),
      actual: opened,
      expected: '.md-lightbox.is-open with img src containing .drawio.svg',
    });
    report.checks.push({
      name: 'lightbox image follows the displayed variant',
      ok: previewIsDark()
        ? /-dark\.drawio\.svg/.test(opened.src || '')
        : /(?<!-dark)\.drawio\.svg/.test(opened.src || ''),
      actual: opened.src,
      expected: previewIsDark() ? '*-dark.drawio.svg' : '*.drawio.svg without -dark',
    });
    report.checks.push({
      name: 'lightbox has a visible Bearbeiten edit link',
      ok: Boolean(opened.edit) && !opened.edit.hidden && opened.edit.display !== 'none'
        && /Bearbeiten/.test(opened.edit.text || ''),
      actual: opened.edit,
      expected: 'visible .md-lightbox-edit labelled "✎ Bearbeiten"',
    });
    report.checks.push({
      name: 'lightbox edit link mirrors the relative diagram href',
      ok: Boolean(opened.edit) && isRelativeDiagramHref(opened.edit.href)
        && opened.edit.href === opened.diagramHref,
      actual: { edit: opened.edit?.href, diagram: opened.diagramHref },
      expected: 'same relative *.drawio.svg href as a.md-diagram-link',
    });
    report.checks.push({
      name: 'lightbox edit link follows the displayed variant',
      ok: Boolean(opened.edit) && (previewIsDark()
        ? /-dark\.drawio\.svg$/.test(opened.edit.href || '')
        : /(?<!-dark)\.drawio\.svg$/.test(opened.edit.href || '')),
      actual: opened.edit?.href,
      expected: previewIsDark() ? '*-dark.drawio.svg' : '*.drawio.svg without -dark',
    });

    await client.send('Page.bringToFront');
    await delay(150);
    const lightboxPath = join(outDir, `preview-${options.theme}-lightbox.png`);
    await capturePage(client, lightboxPath);
    report.screenshots.lightbox = lightboxPath;

    // 2. Close via the close button; the trigger must get focus back.
    const byCloseButton = await evalInPreview(
      client,
      sessionId,
      `
      const box = d.querySelector('.md-lightbox.is-open');
      const closeButton = box ? box.querySelector('.md-lightbox-close') : null;
      if (closeButton) closeButton.click();
      const trigger = d.querySelector('.md-figure .md-zoom-button');
      return {
        open: Boolean(d.querySelector('.md-lightbox.is-open')),
        bodyLocked: d.body.classList.contains('md-lightbox-open'),
        focusReturned: Boolean(trigger) && d.activeElement === trigger,
        activeElement: d.activeElement ? d.activeElement.className : null,
      };
      `,
      4000,
    );

    report.checks.push({
      name: 'lightbox closes via the close button',
      ok: !byCloseButton.open && !byCloseButton.bodyLocked,
      actual: byCloseButton,
      expected: 'is-open removed and body unlocked',
    });
    report.checks.push({
      name: 'focus returns to the zoom trigger after close',
      ok: Boolean(byCloseButton.focusReturned),
      actual: byCloseButton.activeElement,
      expected: '.md-zoom-button',
    });

    // 3. Escape closes a reopened dialog.
    const reopenedForEscape = await openLightbox();
    const byEscape = await evalInPreview(
      client,
      sessionId,
      `
      d.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      return {
        open: Boolean(d.querySelector('.md-lightbox.is-open')),
        bodyLocked: d.body.classList.contains('md-lightbox-open'),
      };
      `,
      4000,
    );

    report.checks.push({
      name: 'lightbox closes via Escape',
      ok: Boolean(reopenedForEscape?.ok) && !byEscape.open && !byEscape.bodyLocked,
      actual: { reopened: reopenedForEscape, afterEscape: byEscape },
      expected: 'reopened, then is-open removed and body unlocked',
    });

    // 4. A backdrop click closes a reopened dialog.
    const reopenedForBackdrop = await openLightbox();
    const byBackdrop = await evalInPreview(
      client,
      sessionId,
      `
      const box = d.querySelector('.md-lightbox.is-open');
      if (box) box.click();
      return {
        open: Boolean(d.querySelector('.md-lightbox.is-open')),
        bodyLocked: d.body.classList.contains('md-lightbox-open'),
      };
      `,
      4000,
    );

    report.checks.push({
      name: 'lightbox closes via backdrop click',
      ok: Boolean(reopenedForBackdrop?.ok) && !byBackdrop.open && !byBackdrop.bodyLocked,
      actual: { reopened: reopenedForBackdrop, afterBackdrop: byBackdrop },
      expected: 'reopened, then is-open removed and body unlocked',
    });
  } catch (error) {
    report.checks.push({
      name: 'lightbox interaction',
      ok: false,
      actual: error.message,
      expected: 'no error',
    });
  } finally {
    // Never leave an overlay above the following screenshots.
    await ensureLightboxClosed(client, sessionId);
  }
}

async function ensureLightboxClosed(client, sessionId) {
  try {
    await evalInPreview(
      client,
      sessionId,
      `
      if (d.querySelector('.md-lightbox.is-open')) {
        const closeButton = d.querySelector('.md-lightbox-close');
        if (closeButton) closeButton.click();
        if (d.querySelector('.md-lightbox.is-open')) {
          d.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        }
      }
      return Boolean(d.querySelector('.md-lightbox.is-open'));
      `,
      3000,
    );
    await delay(150);
  } catch {
    // A disappearing preview during teardown must not mask the check result.
  }
}

async function captureScreenshots(client, sessionId, report) {
  await ensureLightboxClosed(client, sessionId);

  const topPath = join(outDir, `preview-${options.theme}.png`);
  await client.send('Page.bringToFront');
  await delay(300);
  await capturePage(client, topPath);
  report.screenshots.preview = topPath;

  const diagramScrolled = await evalInPreview(
    client,
    sessionId,
    `
    const figure = d.querySelector('.md-figure');
    if (!figure) return false;
    figure.scrollIntoView({ block: 'start' });
    return true;
    `,
    4000,
  ).catch(() => false);

  if (diagramScrolled) {
    await delay(400);
    const diagramPath = join(outDir, `preview-${options.theme}-diagram.png`);
    await capturePage(client, diagramPath);
    report.screenshots.diagram = diagramPath;
  }

  const scrolled = await evalInPreview(
    client,
    sessionId,
    `
    const table = d.querySelector('.md-table-wrap');
    if (!table) return false;
    table.scrollIntoView({ block: 'center' });
    return true;
    `,
    4000,
  ).catch(() => false);

  if (scrolled) {
    await delay(400);
    const tablePath = join(outDir, `preview-${options.theme}-table.png`);
    await capturePage(client, tablePath);
    report.screenshots.table = tablePath;
  }
}

async function capturePage(client, path) {
  const shot = await client.send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(path, Buffer.from(shot.data, 'base64'));
}

function printReport(report, reportPath) {
  const pass = report.checks.filter((check) => check.ok).length;
  console.log(`\nReal VS Code preview (${report.theme}, ${report.previewTheme && report.previewTheme !== 'auto' ? `preview ${report.previewTheme}, ` : ''}${report.colorTheme || 'default'}, ${report.mode})`);
  for (const check of report.checks) {
    const mark = check.ok ? 'PASS' : 'FAIL';
    console.log(`  ${mark}  ${check.name} — actual ${JSON.stringify(check.actual)}, expected ${JSON.stringify(check.expected)}`);
  }
  console.log(`\n${pass}/${report.checks.length} checks passed`);
  console.log(`screenshot: ${report.screenshots.preview}`);
  if (report.screenshots.diagram) console.log(`diagram:    ${report.screenshots.diagram}`);
  if (report.screenshots.table) console.log(`table:      ${report.screenshots.table}`);
  if (report.screenshots.lightbox) console.log(`lightbox:   ${report.screenshots.lightbox}`);
  for (const entry of report.responsive || []) {
    console.log(`responsive: ${entry.width}px → ${entry.screenshot}`);
  }
  console.log(`report:     ${reportPath}`);
  if (pass !== report.checks.length) {
    console.log('\nstyle snapshot:');
    console.log(JSON.stringify(report.styles, null, 2));
  }
}

function log(message) {
  if (options.verbose) console.log(`[verify-preview] ${message}`);
}

function delay(ms) {
  return new Promise((resolveDelay) => setTimeout(resolveDelay, ms));
}

function tail(path, lines) {
  return readFileSync(path, 'utf8').split('\n').slice(-lines).join('\n');
}

class Cdp {
  constructor(socket) {
    this.socket = socket;
    this.nextId = 0;
    this.pending = new Map();
    this.listeners = new Map();
    socket.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      if (message.id && this.pending.has(message.id)) {
        const { resolve: resolvePending, reject } = this.pending.get(message.id);
        this.pending.delete(message.id);
        if (message.error) reject(new Error(message.error.message || JSON.stringify(message.error)));
        else resolvePending(message.result);
        return;
      }
      if (message.method) {
        for (const listener of this.listeners.get(message.method) || []) {
          listener(message.params, message.sessionId);
        }
      }
    });
  }

  static async connect(url) {
    const socket = new WebSocket(url);
    await new Promise((resolveOpen, reject) => {
      socket.addEventListener('open', resolveOpen, { once: true });
      socket.addEventListener('error', () => reject(new Error(`Could not connect to ${url}`)), { once: true });
    });
    return new Cdp(socket);
  }

  on(event, listener) {
    const listeners = this.listeners.get(event) || [];
    listeners.push(listener);
    this.listeners.set(event, listeners);
  }

  send(method, params = {}, sessionId) {
    const id = ++this.nextId;
    return new Promise((resolveSend, reject) => {
      this.pending.set(id, { resolve: resolveSend, reject });
      this.socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  }

  async evaluate(sessionId, expression, timeout = 5000) {
    const result = await withTimeout(
      this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sessionId),
      timeout,
      'evaluate',
    );
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    }
    return result.result.value;
  }

  close() {
    try {
      this.socket.close();
    } catch {
      // Already closed.
    }
  }
}

function withTimeout(promise, ms, label) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, async () => {
    await stopCode();
    process.exit(130);
  });
}

main();
