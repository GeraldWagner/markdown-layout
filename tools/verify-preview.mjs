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
 *
 * Options:
 *   --theme=light|dark   VS Code theme to test (default: light)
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
  existsSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');

const options = parseArgs(process.argv.slice(2));
const file = resolve(options.file || join(root, 'examples/03-markdown/index.md'));
const themeName = options.theme === 'dark' ? 'Default Dark Modern' : 'Default Light Modern';
const themeClass = options.theme === 'dark' ? 'vscode-dark' : 'vscode-light';
const outDir = resolve(options.out || '/tmp/ml-preview/real');
const code = findCode();

mkdirSync(outDir, { recursive: true });

const profile = mkdtempSync(join(tmpdir(), 'ml-vscode-'));
const userData = join(profile, 'user-data');
const extensions = join(profile, 'extensions');
const harness = join(root, 'tools/preview-harness');
const vscodeLog = join(profile, 'vscode.log');
const harnessLog = join(profile, 'harness.log');

let child;
let cdp;

async function main() {
  try {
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
    else if (arg.startsWith('--file=')) parsed.file = arg.slice(7);
    else if (arg.startsWith('--out=')) parsed.out = arg.slice(6);
    else if (arg.startsWith('--vsix=')) parsed.vsix = arg.slice(7);
    else if (arg.startsWith('--port=')) parsed.port = arg.slice(7);
    else throw new Error(`Unknown argument: ${arg}`);
  }
  if (!['light', 'dark'].includes(parsed.theme)) {
    throw new Error(`--theme must be "light" or "dark", got "${parsed.theme}"`);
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
  execFileSync(
    code,
    ['--user-data-dir', userData, '--extensions-dir', extensions, '--install-extension', vsix, '--force'],
    { stdio: options.verbose ? 'inherit' : 'pipe', timeout: 120000 },
  );
}

function writeSettings() {
  mkdirSync(join(userData, 'User'), { recursive: true });
  writeFileSync(
    join(userData, 'User', 'settings.json'),
    `${JSON.stringify(
      {
        'workbench.colorTheme': themeName,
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

async function collectAndCheck(client, sessionId) {
  const expression = `(() => {
    const host = document.querySelector('iframe');
    const d = host.contentDocument;
    const win = d.defaultView;
    const q = (selector) => d.querySelector(selector);
    const css = (element) => element ? win.getComputedStyle(element) : null;
    const rect = (element) => {
      if (!element) return null;
      const r = element.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    };
    const table = q('.md-table-wrap');
    const plainTable = q('.md-table-wrap table:not(.frontmatter)');
    const columns = q('.md-columns');
    const image = q('img[src*=".drawio.svg"]');
    const loadedFonts = [...d.fonts]
      .filter((font) => font.status === 'loaded')
      .map((font) => font.family);
    return {
      bodyClass: d.body.className,
      bodyFont: css(d.body).fontFamily,
      bodySize: css(d.body).fontSize,
      bodyBackground: css(d.body).backgroundColor,
      h1Font: css(q('h1')).fontFamily,
      h2Color: css(q('h2')).color,
      h2Font: css(q('h2')).fontFamily,
      codeFont: css(q('pre code')).fontFamily,
      tableCount: d.querySelectorAll('.md-table-wrap').length,
      tableWrap: table ? {
        rect: rect(table),
        borderWidth: css(table).borderTopWidth,
        borderColor: css(table).borderTopColor,
        radius: css(table).borderRadius,
        background: css(table).backgroundColor,
        overflowX: css(table).overflowX,
      } : null,
      table: plainTable ? {
        radius: css(plainTable).borderRadius,
        borderCollapse: css(plainTable).borderCollapse,
        margin: css(plainTable).margin,
      } : null,
      columns: columns ? {
        rect: rect(columns),
        display: css(columns).display,
        template: css(columns).gridTemplateColumns,
      } : null,
      image: image ? {
        src: image.currentSrc || image.src,
        loaded: image.complete && image.naturalWidth > 0,
      } : null,
      loadedFonts,
    };
  })()`;

  const styles = await client.evaluate(sessionId, expression, 8000);
  const dark = options.theme === 'dark';
  const checks = [];
  const check = (name, ok, actual, expected) => checks.push({ name, ok, actual, expected });

  check('theme class', styles.bodyClass.includes(themeClass), styles.bodyClass, themeClass);
  check('page background', styles.bodyBackground === (dark ? 'rgb(30, 30, 30)' : 'rgb(243, 245, 248)'),
    styles.bodyBackground, dark ? 'rgb(30, 30, 30)' : 'rgb(243, 245, 248)');
  check('body uses IBM Plex Serif', /IBM Plex Serif/.test(styles.bodyFont), styles.bodyFont, 'IBM Plex Serif');
  check('body font size', styles.bodySize === '16px', styles.bodySize, '16px');
  check('serif font file loaded', styles.loadedFonts.includes('IBM Plex Serif'),
    styles.loadedFonts.join(', '), 'IBM Plex Serif loaded');
  check('sans font file loaded', styles.loadedFonts.includes('IBM Plex Sans'),
    styles.loadedFonts.join(', '), 'IBM Plex Sans loaded');
  check('headlines use IBM Plex Sans', /IBM Plex Sans/.test(styles.h2Font), styles.h2Font, 'IBM Plex Sans');
  check('H2 accent color', styles.h2Color === (dark ? 'rgb(114, 169, 234)' : 'rgb(29, 94, 168)'),
    styles.h2Color, dark ? 'rgb(114, 169, 234)' : 'rgb(29, 94, 168)');
  check('code keeps editor font', /Menlo|Monaco|Courier|monospace/i.test(styles.codeFont), styles.codeFont, 'editor/monospace font');
  check('tables wrapped as cards', styles.tableCount > 0, styles.tableCount, '> 0');
  check('table card radius', styles.tableWrap?.radius === '12px', styles.tableWrap?.radius, '12px');
  check('table card border', styles.tableWrap?.borderWidth === '1px', styles.tableWrap?.borderWidth, '1px');
  check('table card has a surface',
    Boolean(styles.tableWrap?.background) && !String(styles.tableWrap?.background).includes('rgba(0, 0, 0, 0)'),
    styles.tableWrap?.background, 'opaque surface');
  check('table itself has no radius', styles.table?.radius === '0px', styles.table?.radius, '0px');
  check('table scroll container', styles.tableWrap?.overflowX === 'auto', styles.tableWrap?.overflowX, 'auto');
  check('columns are a grid', styles.columns?.display === 'grid', styles.columns?.display, 'grid');
  check('columns have two tracks', (styles.columns?.template || '').trim().split(/\s+/).length >= 2,
    styles.columns?.template, 'two grid tracks');
  check('diagram loaded', Boolean(styles.image?.loaded), styles.image, 'image decoded');
  check('dark diagram swapped', dark
    ? Boolean(styles.image?.src.includes('-dark.drawio.svg'))
    : !String(styles.image?.src || '').includes('-dark.drawio.svg'),
  styles.image?.src, dark ? '*-dark.drawio.svg' : '*.drawio.svg');

  return {
    generatedAt: new Date().toISOString(),
    theme: options.theme,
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

    const state = await client.evaluate(
      sessionId,
      `(() => {
        const d = document.querySelector('iframe').contentDocument;
        const win = d.defaultView;
        const columns = d.querySelector('.md-columns');
        const figure = d.querySelector('.md-figure');
        const table = d.querySelector('.md-table-wrap');
        return {
          viewport: win.innerWidth,
          columnsTemplate: columns ? win.getComputedStyle(columns).gridTemplateColumns : null,
          tableClientWidth: table ? table.clientWidth : null,
          tableScrollWidth: table ? table.scrollWidth : null,
          tableOverflowX: table ? win.getComputedStyle(table).overflowX : null,
          figureScrollWidth: figure ? figure.scrollWidth : null,
          figureClientWidth: figure ? figure.clientWidth : null,
        };
      })()`,
      5000,
    );

    const tracks = (state.columnsTemplate || '').trim().split(/\s+/).filter(Boolean);
    const expectedTracks = state.viewport <= 860 ? 1 : 2;
    report.checks.push({
      name: `columns layout at ${state.viewport}px viewport`,
      ok: tracks.length === expectedTracks,
      actual: state.columnsTemplate,
      expected: `${expectedTracks} grid track(s)`,
    });

    if (state.viewport <= 720) {
      report.checks.push({
        name: `table uses the mobile stack at ${state.viewport}px viewport`,
        ok: state.tableOverflowX === 'visible',
        actual: state.tableOverflowX,
        expected: 'visible (mobile stack)',
      });
    } else {
      report.checks.push({
        name: `table card keeps overflow auto at ${state.viewport}px viewport`,
        ok: state.tableOverflowX === 'auto',
        actual: state.tableOverflowX,
        expected: 'auto',
      });
    }

    const path = join(outDir, `preview-${options.theme}-${width}.png`);
    await capturePage(client, path);
    report.responsive.push({ width, ...state, screenshot: path });
  }

  await client.send('Emulation.clearDeviceMetricsOverride');
  await delay(300);
}

async function captureScreenshots(client, sessionId, report) {
  const topPath = join(outDir, `preview-${options.theme}.png`);
  await client.send('Page.bringToFront');
  await delay(300);
  await capturePage(client, topPath);
  report.screenshots.preview = topPath;

  const scrolled = await client.evaluate(
    sessionId,
    `(() => {
      const d = document.querySelector('iframe').contentDocument;
      const table = d.querySelector('.md-table-wrap');
      if (!table) return false;
      table.scrollIntoView({ block: 'center' });
      return true;
    })()`,
    4000,
  );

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
  console.log(`\nReal VS Code preview (${report.theme}, ${report.mode})`);
  for (const check of report.checks) {
    const mark = check.ok ? 'PASS' : 'FAIL';
    console.log(`  ${mark}  ${check.name}${check.ok ? '' : ` — got ${JSON.stringify(check.actual)}, expected ${JSON.stringify(check.expected)}`}`);
  }
  console.log(`\n${pass}/${report.checks.length} checks passed`);
  console.log(`screenshot: ${report.screenshots.preview}`);
  if (report.screenshots.table) console.log(`table:      ${report.screenshots.table}`);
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
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms)),
  ]);
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, async () => {
    await stopCode();
    process.exit(130);
  });
}

main();
