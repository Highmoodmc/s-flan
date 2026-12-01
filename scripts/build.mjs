import { copyFile, cp, mkdir } from 'node:fs/promises';

const output = new URL('../dist/', import.meta.url);
await mkdir(output, { recursive: true });
await Promise.all([
  copyFile(new URL('../index.html', import.meta.url), new URL('index.html', output)),
  copyFile(new URL('../success.html', import.meta.url), new URL('success.html', output)),
  cp(new URL('../assets/', import.meta.url), new URL('assets/', output), { recursive: true })
]);
