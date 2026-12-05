'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vscode = require('vscode');
const { normalizeMode, renderCss } = require('./preview-theme');

const CONFIG_SECTION = 'markdownLayout';
const CONFIG_KEY = 'previewTheme';
const CONFIG_PATH = `${CONFIG_SECTION}.${CONFIG_KEY}`;
const RUNTIME_FILE = 'preview-theme.runtime.css';

function configuredMode() {
  return normalizeMode(
    vscode.workspace.getConfiguration(CONFIG_SECTION).get(CONFIG_KEY, 'auto'),
  );
}

function runtimePath(context) {
  return path.join(context.extensionUri.fsPath, 'media', RUNTIME_FILE);
}

function writeRuntimeTheme(context, mode) {
  try {
    fs.writeFileSync(runtimePath(context), renderCss(mode), 'utf8');
    return true;
  } catch (error) {
    console.warn(`markdown-layout: could not write ${RUNTIME_FILE}: ${error.message}`);
    return false;
  }
}

function activate(context) {
  let last = configuredMode();
  writeRuntimeTheme(context, last);

  const onChange = vscode.workspace.onDidChangeConfiguration((event) => {
    if (!event.affectsConfiguration(CONFIG_PATH)) {
      return;
    }

    const mode = configuredMode();
    if (mode === last) {
      return;
    }
    last = mode;

    if (!writeRuntimeTheme(context, mode)) {
      return;
    }

    // The preview stylesheet is already loaded. Re-render the preview so the
    // new runtime CSS value is read without requiring a window reload.
    vscode.commands.executeCommand('markdown.preview.refresh').then(undefined, () => {});
  });

  context.subscriptions.push(onChange);
}

function deactivate() {}

module.exports = { activate, deactivate };
