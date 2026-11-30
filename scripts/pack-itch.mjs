import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { zipSync } from 'fflate';

const releaseDirectory = new URL('../release/', import.meta.url);
const target = new URL('Room-Shift-itch.zip', releaseDirectory);
const temporary = new URL(`.${randomUUID()}.tmp`, releaseDirectory);
const html = await readFile(new URL('../dist/index.html', import.meta.url));
const bytes = zipSync({ 'index.html': html }, { level: 9, mtime: new Date(2000, 0, 1) });
await mkdir(releaseDirectory, { recursive: true });
try {
  await writeFile(temporary, bytes);
  await rename(temporary, target);
} finally {
  await rm(temporary, { force: true });
}
console.log(fileURLToPath(target));
