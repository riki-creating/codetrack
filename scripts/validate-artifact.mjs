import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const workerPath = resolve(projectRoot, 'dist/server/index.js');
const source = await readFile(workerPath, 'utf8');
const settings = resolve(projectRoot, 'config/hosting.json');
const hosting = existsSync(settings) ? JSON.parse(await readFile(settings, 'utf8')) : {};
if (hosting.manifestDirectory) {
  const manifest = hosting.manifestDirectory + '/hosting.json';
  assert.equal(
    await readFile(resolve(projectRoot, 'dist', manifest), 'utf8'),
    await readFile(resolve(projectRoot, manifest), 'utf8'),
  );
}

// A data URL forces ESM parsing even though the generated output has no package.json.
const moduleUrl = `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
const workerModule = await import(moduleUrl);
assert.equal(
  typeof workerModule.default?.fetch,
  'function',
  `${pathToFileURL(workerPath)} must export default.fetch`,
);

console.log('Artifact is valid ESM and exports default.fetch');

const app = workerModule.default;
const request = (path) => app.fetch(new Request('https://test.invalid' + path));
const html = await (await request('/')).text();
assert.ok(html.includes('CodeTrack'));
if (hosting.signIn) {
  assert.ok(html.includes('data-sign-in="' + hosting.signIn + '"'));
  assert.ok(html.includes('data-sign-out="' + hosting.signOut + '"'));
} else {
  assert.ok(!html.includes('data-sign-in'));
}
assert.equal((await request('/missing')).status, 404);
assert.equal((await request('/api/health')).status, 200);

// Simulate a network outage after a successful scheduled Java export.
const original = globalThis.fetch;
const start = Date.now() + 36e5;
const recovery = {
  contests: [
    {
      id: 'Codeforces:987',
      title: 'Winter Classic',
      start,
      end: start + 36e5,
      url: 'https://invalid.example',
    },
  ],
  sources: { Codeforces: { updated: Date.now() + 1000, stale: true } },
};
try {
  globalThis.fetch = async (url) => {
    if (url.startsWith('https://raw.githubusercontent.com/')) return Response.json(recovery);
    throw new Error('Simulated provider unavailable');
  };
  const response = await (await request('/api/contests?platform=codeforces&q=winter')).json();
  assert.equal(response.contests.length, 1);
  assert.equal(response.contests[0].url, 'https://codeforces.com/contest/987');
  assert.equal(response.sources.Codeforces.stale, true);
} finally {
  globalThis.fetch = original;
}
console.log('Static assets, health, search and outage recovery verified');

// A packaged Worker must route account calls before static routes.
const guest = await request('/api/account');
assert.equal(guest.status, 200);
assert.equal((await guest.json()).account, null);
assert.equal((await request('/model.js')).status, 200);
assert.equal((await request('/revision.css')).status, 200);
assert.equal((await request('/progress.css')).status, 200);
assert.equal((await request('/progress.js')).status, 200);
const denied = await app.fetch(
  new Request('https://test.invalid/api/account/items', { method: 'POST' }),
);
assert.equal(denied.status, 401);
console.log('Anonymous account boundary and notebook assets verified');
