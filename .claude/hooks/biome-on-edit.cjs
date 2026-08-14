#!/usr/bin/env node
// PostToolUse hook (Write|Edit): auto-format+lint backend .ts files with Biome
// after Claude edits them, using the project's own biome.json config.
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

const raw = readStdin();
if (!raw) process.exit(0);

let payload;
try {
  payload = JSON.parse(raw);
} catch {
  process.exit(0);
}

const filePath = payload && payload.tool_input && payload.tool_input.file_path;
if (!filePath) process.exit(0);

const normalized = filePath.replace(/\\/g, '/');
if (!/\/backend\/src\/.*\.ts$/.test(normalized)) process.exit(0);

const repoRoot = path.resolve(__dirname, '..', '..');
const backendDir = path.join(repoRoot, 'backend');
const biomeBin = path.join(
  backendDir,
  'node_modules',
  '.bin',
  process.platform === 'win32' ? 'biome.CMD' : 'biome',
);

if (!fs.existsSync(biomeBin)) process.exit(0);

try {
  execFileSync(biomeBin, ['check', '--write', filePath], {
    cwd: backendDir,
    stdio: 'ignore',
    shell: true,
  });
} catch {
  // biome exits non-zero when it finds issues it can't auto-fix (e.g. lint
  // errors) — that's expected and shouldn't block the tool call, just means
  // the file wasn't fully auto-fixed.
}

process.exit(0);
