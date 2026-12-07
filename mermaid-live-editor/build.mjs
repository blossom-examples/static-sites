import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'vite';

const repository = 'mermaid-js/mermaid-live-editor';
const siteLayer = 'sha256:9ddc8b976b301e97500388a4065c50814dbda96ee7797b897b8fc74ab967b221';
const registry = 'https://ghcr.io';
const prefix = 'usr/share/nginx/html/';
const scratch = await mkdtemp(join(tmpdir(), 'mermaid-live-release-'));

try {
  const grant = new URL('/token',registry);
  grant.search = new URLSearchParams({service:'ghcr.io',scope:`repository:${repository}:pull`});
  const auth = await fetch(grant,{signal:AbortSignal.timeout(20000)});
  if (!auth.ok) throw new Error(`The public registry token request returned HTTP ${auth.status}.`);
  const {token} = await auth.json();
  const response = await fetch(`${registry}/v2/${repository}/blobs/${siteLayer}`,
    {headers:{Authorization:`Bearer ${token}`},signal:AbortSignal.timeout(60000)});
  if (!response.ok) throw new Error(`The official editor layer returned HTTP ${response.status}.`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (`sha256:${createHash('sha256').update(bytes).digest('hex')}`!==siteLayer) {
    throw new Error('The official editor layer does not match its published digest.');
  }
  const archive = join(scratch,'editor.tar.gz');
  const publicDir = join(scratch,'site');
  await writeFile(archive,bytes);
  await mkdir(publicDir);
  const files = execFileSync('tar',['-tzf',archive],{encoding:'utf8'}).trim().split('\n');
  const parents = new Set(['usr/','usr/share/','usr/share/nginx/']);
  const types = execFileSync('tar',['-tvzf',archive],{encoding:'utf8'}).trim().split('\n');
  if (types.some(line => !/^[-d]/.test(line)) ||
      files.some(file => !parents.has(file) && (!file.startsWith(prefix) || file.split('/').includes('..')))) {
    throw new Error('The pinned layer included an unexpected path.');
  }
  execFileSync('tar',['--no-same-owner','--no-same-permissions','--strip-components=4','-xzf',archive,'-C',publicDir]);
  for (const route of ['edit','view']) {
    const file = join(publicDir,`${route}.html`);
    const markup = await readFile(file,'utf8');
    const base = 'new URL(".", location).pathname.slice(0, -1)';
    if (!markup.includes(base)) throw new Error(`The ${route} page changed its route bootstrap.`);
    const html = markup.replace(base,'""').replaceAll('"./','"/');
    await mkdir(join(publicDir,route));
    await writeFile(file,html);
    await writeFile(join(publicDir,route,'index.html'),html);
  }
  await rm(join(publicDir,'index.html'));
  await build({configFile:false,publicDir});
} finally {
  await rm(scratch,{recursive:true});
}
