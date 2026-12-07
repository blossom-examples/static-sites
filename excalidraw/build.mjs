import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const repository = 'excalidraw/excalidraw';
const layer = 'sha256:92e560314cbbf780808300f296bd824cb3065f2e95e26094e3bd7bb720431f9b';
const archiveRoot = 'usr/share/nginx/html/';
const scratch = await mkdtemp(join(tmpdir(), 'excalidraw-static-'));

try {
  const grant = new URL('https://auth.docker.io/token');
  grant.search = new URLSearchParams({service:'registry.docker.io', scope:'repository:'+repository+':pull'});
  const auth = await fetch(grant, {signal:AbortSignal.timeout(20000)});
  if (!auth.ok) throw new Error('Public image token request returned HTTP '+auth.status);
  const {token} = await auth.json();
  const response = await fetch('https://registry-1.docker.io/v2/'+repository+'/blobs/'+layer,
    {headers:{Authorization:'Bearer '+token}, signal:AbortSignal.timeout(60000)});
  if (!response.ok) throw new Error('Published Excalidraw layer returned HTTP '+response.status);
  const bytes = Buffer.from(await response.arrayBuffer());
  if ('sha256:'+createHash('sha256').update(bytes).digest('hex') !== layer) {
    throw new Error('Published Excalidraw layer failed digest verification');
  }
  const archive = join(scratch, 'site.tar.gz');
  await writeFile(archive, bytes);
  const files = execFileSync('tar', ['-tzf', archive], {encoding:'utf8'}).trim().split('\n');
  const types = execFileSync('tar', ['-tvzf', archive], {encoding:'utf8'}).trim().split('\n');
  const parents = new Set(['usr/', 'usr/share/', 'usr/share/nginx/']);
  if (types.some(line => !/^[-d]/.test(line)) ||
      files.some(name => !parents.has(name) && (!name.startsWith(archiveRoot) || name.split('/').includes('..'))) ||
      !files.includes(archiveRoot+'index.html')) {
    throw new Error('Unexpected contents in the Excalidraw asset layer');
  }
  await mkdir('dist', {recursive:true});
  execFileSync('tar', ['--no-same-owner', '--no-same-permissions', '--strip-components=4',
    '-xzf', archive, '-C', 'dist']);
} finally {
  await rm(scratch, {recursive:true});
}
