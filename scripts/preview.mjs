import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { watch } from 'node:fs';

let worker;
async function build() {
  execFileSync('bash', ['scripts/build.sh']);
  worker = (await import('../dist/server/index.js?v=' + Date.now())).default;
}
await build();
let timer;
for (const dir of ['src/main/resources/static', 'worker']) {
  watch(dir, () => {
    clearTimeout(timer);
    timer = setTimeout(() => build().catch(console.error), 150);
  });
}
createServer(async (req, res) => {
  try {
    const r = await worker.fetch(new Request('http://localhost' + req.url, { method: req.method }));
    res.writeHead(r.status, Object.fromEntries(r.headers));
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) {
    console.error(e);
    res.writeHead(500);
    res.end();
  }
}).listen(
  Number(
    process.argv.includes('--port')
      ? process.argv[process.argv.indexOf('--port') + 1]
      : process.env.PORT,
  ) || 5173,
  '127.0.0.1',
);
