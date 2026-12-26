import { readFile, readdir, writeFile } from 'node:fs/promises';
const root = 'src/main/resources/static/';
const files = {};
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
  files['/' + file] = { type, base64: (await readFile(root + file)).toString('base64') };
}
const source = await readFile('worker/index.js', 'utf8');
await writeFile('dist/server/index.js', 'const bundle=' + JSON.stringify(files) + ';\n' + source);
