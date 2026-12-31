#!/usr/bin/env node
/**
 * Starts the Sodakku admin dev server against the local Sodakku backend.
 *
 *   node scripts/sodakku-dev.mjs [vite args...]
 *
 * A preload rewrites reads of .env.sodakku in this process tree only, so the
 * file on disk keeps the release API origin. The Selorg .env files are not used.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const envFile = path.join(root, '.env.sodakku');
const preload = path.join(root, 'scripts', 'sodakku-dev-preload.cjs');
if (!fs.existsSync(envFile)) {
  console.error('.env.sodakku is missing. Copy .env.sodakku.example to .env.sodakku.');
  process.exit(2);
}
const vite = path.join(root, 'node_modules', 'vite', 'bin', 'vite.js');
const extra = process.argv.slice(2);
const hasHost = extra.some((arg) => arg === '--host' || arg.startsWith('--host='));
const child = spawn(
  process.execPath,
  [path.join(root, 'scripts', 'brand-exec.mjs'), 'sodakku', vite, ...(hasHost ? extra : ['--host', ...extra])],
  {
    cwd: root,
    stdio: 'inherit',
    env: {
      ...process.env,
      APP_BRAND: 'sodakku',
      NODE_OPTIONS: `${process.env.NODE_OPTIONS || ''} --require "${preload.split(path.sep).join('/')}"`.trim(),
    },
  },
);
child.on('exit', (code) => process.exit(code ?? 0));
child.on('error', (err) => {
  console.error(err.message);
  process.exit(1);
});
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
console.log('[sodakku-dev] Sodakku admin API -> http://127.0.0.1:3334 (LAN: open this PC IP on port 5173)');
