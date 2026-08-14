#!/usr/bin/env node
// Stop hook: run `pnpm typecheck` in backend/ whenever Claude finishes a turn,
// and surface a one-line pass/fail summary without blocking.
'use strict';

const path = require('node:path');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');

const repoRoot = path.resolve(__dirname, '..', '..');
const backendDir = path.join(repoRoot, 'backend');

if (!fs.existsSync(path.join(backendDir, 'package.json'))) {
  process.exit(0);
}

const pnpmCmd = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';

let message;
try {
  execFileSync(pnpmCmd, ['typecheck'], { cwd: backendDir, stdio: 'pipe', shell: true });
  message = '✓ backend typecheck limpio';
} catch (err) {
  const output = `${err.stdout ? err.stdout.toString() : ''}${err.stderr ? err.stderr.toString() : ''}`;
  const errorCount = (output.match(/error TS\d+/g) || []).length;
  message =
    errorCount > 0
      ? `⚠ backend typecheck: ${errorCount} error(s) TS — correr "pnpm typecheck" en backend/ para el detalle`
      : '⚠ backend typecheck fallo (sin parsear la cantidad de errores) — correr "pnpm typecheck" en backend/';
}

process.stdout.write(JSON.stringify({ systemMessage: message }));
process.exit(0);
