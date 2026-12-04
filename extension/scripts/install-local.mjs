#!/usr/bin/env node
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  rmSync,
  symlinkSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const extensionDir = resolve(here, '..');
const targetName = 'local.markdown-layout';
const extensionsDir = join(homedir(), '.vscode', 'extensions');
const target = join(extensionsDir, targetName);
const copy = process.argv.includes('--copy');

if (!existsSync(extensionDir)) {
  console.error(`Extension folder not found: ${extensionDir}`);
  process.exit(1);
}

mkdirSync(extensionsDir, { recursive: true });

if (existsSync(target) || isSymlink(target)) {
  rmSync(target, { recursive: true, force: true });
}

if (copy) {
  cpSync(extensionDir, target, { recursive: true });
} else {
  symlinkSync(extensionDir, target, 'dir');
}

console.log(`${copy ? 'Copied' : 'Linked'} ${extensionDir} -> ${target}`);
console.log('Now run "Developer: Reload Window" in VS Code.');

function isSymlink(path) {
  try {
    return lstatSync(path).isSymbolicLink();
  } catch {
    return false;
  }
}
