import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile);
const project = fileURLToPath(new URL('../', import.meta.url));
const builtPage = new URL('../dist/debug/index.html', import.meta.url);
const port = Number(process.env.PORT ?? 4173);
let build;

async function renderPage() {
  await run(process.execPath, ['build.mjs', '--debug'], { cwd: project });
  return readFile(builtPage);
}

const server = createServer(async (request, response) => {
  const pathname = request.url.split('?')[0];
  if (pathname === '/favicon.ico') {
    response.writeHead(204).end();
    return;
  }
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  if (pathname !== '/' && pathname !== '/index.html') {
    response.writeHead(404).end();
    return;
  }
  try {
    build ??= renderPage().finally(() => {
      build = undefined;
    });
    const content = await build;
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    response.end(request.method === 'HEAD' ? undefined : content);
  } catch (error) {
    console.error(error.message);
    response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
    response.end(request.method === 'HEAD' ? undefined : error.message);
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Room Shift: http://127.0.0.1:${server.address().port}/`);
  console.log('Reload the page after editing to rebuild the game.');
});
