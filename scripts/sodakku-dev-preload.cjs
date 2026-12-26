/**
 * Sodakku-only preload for the Sodakku admin dev server.
 * Makes reads of .env.sodakku return the local Sodakku backend on port 3334
 * without changing the file on disk.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const envFile = path.resolve(__dirname, '..', '.env.sodakku');
const originalRead = fs.readFileSync;
fs.readFileSync = function sodakkuDevRead(file, ...rest) {
  const data = originalRead.call(this, file, ...rest);
  if (typeof file === 'string' && path.resolve(file) === envFile) {
    const text = data.toString();
    const patched = text
      .replace(/^VITE_API_URL=.*$/m, 'VITE_API_URL=http://127.0.0.1:3334')
      .replace(/^VITE_SOCKET_URL=.*$/m, 'VITE_SOCKET_URL=http://127.0.0.1:3334');
    return Buffer.isBuffer(data) ? Buffer.from(patched) : patched;
  }
  return data;
};
