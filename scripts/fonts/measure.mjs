// どの文字を何ページで使っているかを太さごとに数え、よく使う順に scripts/fonts/chars.json へ書き出す
//   npm run build && node scripts/fonts/measure.mjs   （Playwright が必要。5 分ほどかかる）
// 数えた結果から字形ファイルを作るのは build.py。文字が足りなくても @fontsource の分割ファイルで表示できるので、
// 新しい文章を足すたびに実行する必要はない（読み込みが遅くなったと感じたら作り直す）。
import { once } from 'node:events';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';

const root = join(import.meta.dirname, '../..');
const dist = resolve(process.argv[2] ?? join(root, 'dist'));
const { chromium } = createRequire(import.meta.url)('playwright');
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)]));

const server = createServer((req, res) => {
  let file;
  try { file = join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname)); } catch { return res.writeHead(400).end(); }
  if (file !== dist && !file.startsWith(dist + sep)) return res.writeHead(403).end(); // dist の外は返さない
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) return res.writeHead(404).end();
  const type = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript' }[file.split('.').pop()] ?? 'application/octet-stream';
  res.writeHead(200, { 'content-type': type }).end(readFileSync(file));
}).listen(0, '127.0.0.1');
await once(server, 'listening');
const base = `http://127.0.0.1:${server.address().port}`;
const pages = walk(dist).filter((f) => f.endsWith('/index.html') && !f.startsWith(join(dist, 'parts/'))).map((f) => f.slice(dist.length, -'index.html'.length));

const count = { 400: new Map(), 500: new Map(), 700: new Map() };
const browser = await chromium.launch();
const context = await browser.newContext({ serviceWorkers: 'block' });
await context.route(/\.(woff2?|png|ico|svg|js|json)$/, (r) => r.abort());
await Promise.all(Array.from({ length: 4 }, async () => {
  const page = await context.newPage();
  for (let path; (path = pages.pop());) {
    await page.goto(base + path, { waitUntil: 'domcontentloaded' });
    const used = await page.evaluate(() => {
      const out = { 400: new Set(), 500: new Set(), 700: new Set() };
      // 等幅の部分に混じる日本語は OS のフォントで表示するので数えない
      const add = (style, text) => {
        if (!/^"?IBM Plex Mono/.test(style.fontFamily)) for (const c of text) out[+style.fontWeight >= 600 ? 700 : +style.fontWeight === 500 ? 500 : 400].add(c);
      };
      for (const el of document.querySelectorAll('body, body *')) {
        if (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName)) continue;
        const text = [...el.childNodes].map((n) => (n.nodeType === 3 ? n.data.trim() : '')).join('') + (el.getAttribute('placeholder') ?? '');
        if (text) add(getComputedStyle(el), text);
        for (const pseudo of ['::before', '::after']) {
          const style = getComputedStyle(el, pseudo);
          if (/^"./.test(style.content)) add(style, style.content.slice(1, -1));
        }
      }
      return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, [...v].join('')]));
    });
    for (const [w, chars] of Object.entries(used)) for (const c of chars) count[w].set(c, (count[w].get(c) ?? 0) + 1);
  }
}));
await browser.close();
server.close();

// まだどのページにも出ていない文字: かな・記号の全部と、データ（学習ガイドなど）に書いてある文字
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String.fromCodePoint(a + i));
const extra = new Set([...range(0x20, 0x7e), ...range(0x3001, 0x3015), ...range(0x3041, 0x3096), ...range(0x3099, 0x30ff), ...range(0xff01, 0xff5e)]);
for (const f of walk(join(root, 'src/content'))) for (const c of readFileSync(f, 'utf8')) extra.add(c);
const out = {};
for (const [w, m] of Object.entries(count)) {
  const rank = [...m.keys()].filter((c) => c >= ' ').sort((a, b) => m.get(b) - m.get(a) || a.codePointAt(0) - b.codePointAt(0));
  const rest = [...extra].filter((c) => c >= ' ' && !m.has(c)).sort((a, b) => a.codePointAt(0) - b.codePointAt(0));
  out[w] = { used: rank.join(''), rest: rest.join('') };
  console.log(`${w}: 使用中 ${rank.length} 字、予備 ${rest.length} 字`);
}
writeFileSync(join(import.meta.dirname, 'chars.json'), JSON.stringify(out, null, 1) + '\n');
