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
