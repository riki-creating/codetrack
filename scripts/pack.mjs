import { existsSync } from 'node:fs';
import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
const root = 'src/main/resources/static/';
const files = {};
// Optional host configuration stays in the deployment checkout.
const hosting = existsSync('config/hosting.json')
  ? JSON.parse(await readFile('config/hosting.json', 'utf8'))
  : {};
const { manifestDirectory, signIn, signOut } = hosting;
if (manifestDirectory) {
  if (!/^\.?[a-z0-9_-]+$/i.test(manifestDirectory)) throw Error('Invalid manifest directory');
  const manifest = manifestDirectory + '/hosting.json';
  JSON.parse(await readFile(manifest, 'utf8'));
  await mkdir('dist/' + manifestDirectory, { recursive: true });
  await copyFile(manifest, 'dist/' + manifest);
}
const types = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  svg: 'image/svg+xml',
  webp: 'image/webp',
  woff2: 'font/woff2',
  txt: 'text/plain',
  json: 'application/json',
};
for (const file of await readdir(root)) {
  const type = types[file.split('.').pop()];
  if (!type) throw Error('Unknown asset: ' + file);
  let bytes = await readFile(root + file);
  // Only a deployment with a trusted identity gateway offers account features.
  if (file === 'index.html' && (signIn || signOut)) {
    if (![signIn, signOut].every((p) => typeof p === 'string' && /^\/[a-z0-9_-]+$/i.test(p))) {
      throw Error('Expected two same-origin sign-in and sign-out paths');
    }
    const attrs = '<html data-sign-in="' + signIn + '" data-sign-out="' + signOut + '" ';
    bytes = Buffer.from(bytes.toString('utf8').replace('<html ', attrs));
  }
  files['/' + file] = { type, base64: bytes.toString('base64') };
}
const modules = ['src/main/resources/static/model.js', 'worker/account.js', 'worker/index.js'];
const source = (
  await Promise.all(
    modules.map(async (path) => {
      const code = await readFile(path, 'utf8');
      // These three ESM files are joined for the single-file hosting runtime.
      return code.replace(/^import\s*\{[^}]*\}\s*from\s*['"][^'"]*(?:model|account)\.js['"];?\s*/gm, '');
    }),
  )
).join('\n');
await writeFile('dist/server/index.js', 'const bundle=' + JSON.stringify(files) + ';\n' + source);
