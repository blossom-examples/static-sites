import { copyFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const output = process.argv[2]
  ? pathToFileURL(resolve(process.argv[2]) + '/')
  : new URL('./dist/', import.meta.url);

await build({
  configFile: false,
  root: fileURLToPath(new URL('.', import.meta.url)),
  publicDir: false,
  build: { outDir: fileURLToPath(output) },
});

await mkdir(output, { recursive: true });
for (const name of ['trail-conditions.json']) {
  await copyFile(new URL(name, import.meta.url), new URL(name, output));
}
