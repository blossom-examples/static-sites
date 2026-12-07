import { copyFile, cp, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const output = process.argv[2]
  ? pathToFileURL(resolve(process.argv[2]) + '/')
  : new URL('./dist/', import.meta.url);
const bundled = new URL('./node_modules/@scalar/api-reference/dist/browser/', import.meta.url);
await mkdir(new URL('scalar/', output), { recursive: true });
await mkdir(new URL('api/workshops/', output), { recursive: true });
for (const name of ['index.html', 'configure.js', 'workshop-v1.json']) {
  await copyFile(new URL(name, import.meta.url), new URL(name, output));
}
await copyFile(new URL('workshop-104.json', import.meta.url), new URL('api/workshops/104.json', output));
await cp(bundled, new URL('scalar/', output), {
  recursive: true,
  force: true,
  filter: source => !source.endsWith('.map'),
});
