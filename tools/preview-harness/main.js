'use strict';

const fs = require('node:fs');
const vscode = require('vscode');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function logPath() {
  return process.env.ML_HARNESS_LOG || '/tmp/ml-preview-harness.log';
}

function log(...parts) {
  try {
    fs.appendFileSync(logPath(), `${new Date().toISOString()} ${parts.join(' ')}\n`);
  } catch {
    // Logging must never break the harness.
  }
}

async function activate() {
  const file = process.env.ML_PREVIEW_FILE;
  const theme = process.env.ML_THEME;

  log('activated', file || '(no file)', theme || '(no theme)');

  if (theme) {
    try {
      await vscode.workspace
        .getConfiguration('workbench')
        .update('colorTheme', theme, vscode.ConfigurationTarget.Global);
      log('theme', theme);
    } catch (error) {
      log('theme error', String(error));
    }
  }

  if (!file) {
    return;
  }

  const uri = vscode.Uri.file(file);

  // The markdown extension may still be activating on a cold start. Retry
  // until its preview command exists instead of silently doing nothing.
  for (let attempt = 1; attempt <= 40; attempt += 1) {
    try {
      await vscode.commands.executeCommand('markdown.showPreviewToSide', uri);
      log('preview opened', file, `attempt=${attempt}`);
      return;
    } catch (error) {
      if (attempt === 1 || attempt % 10 === 0) {
        log('preview retry', attempt, String(error));
      }
      await delay(250);
    }
  }

  log('preview failed after 40 attempts');
}

module.exports = { activate };
