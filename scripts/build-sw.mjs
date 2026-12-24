#!/usr/bin/env node
// dist/sw.js を作る。オフラインで使えるようにするのは My Stack だけで、ほかのページは素通しする。
// 事前に保存するもの: /my-stack/ の HTML と、そこから参照される JS・CSS・ロゴ
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = join(dirname(fileURLToPath(import.meta.url)), '../dist');
const page = '/my-stack/';
const html = readFileSync(join(dist, page, 'index.html'), 'utf8');
const found = new Set();
function visit(url) {
  const file = join(dist, url);
  if (found.has(url) || !existsSync(file)) return;
  found.add(url);
  if (!url.endsWith('.js')) return;
  // 分割された JS が読み込む別の JS もたどる
  for (const m of readFileSync(file, 'utf8').matchAll(/(?:from|import)\s*\(?\s*["'](\.{1,2}\/[^"']+\.js)["']/g)) {
    visit(posix.join(posix.dirname(url), m[1]));
  }
}
for (const m of html.matchAll(/(?:src|href)="(\/_astro\/[^"]+\.(?:js|css))"/g)) visit(m[1]);
if (![...found].some((u) => u.endsWith('.js')) || ![...found].some((u) => u.endsWith('.css'))) {
  throw new Error('My Stack の JS / CSS が見つかりません。ビルド結果の HTML を確認してください');
}
visit('/logo.png');
const precache = [page, ...found];
const hash = createHash('sha256');
for (const u of precache) hash.update(readFileSync(join(dist, u === page ? `${page}index.html` : u)));
const src = readFileSync(new URL('../src/sw.js', import.meta.url), 'utf8')
  .replace("'__SHELL__'", JSON.stringify(`stacklas-shell-${hash.digest('hex').slice(0, 12)}`))
  .replace("['__PRECACHE__']", JSON.stringify(precache));
if (src.includes('__PRECACHE__') || src.includes('__SHELL__')) throw new Error('src/sw.js の置き換えに失敗しました');
writeFileSync(join(dist, 'sw.js'), src);
console.log(`sw.js: ${precache.length} ファイルを事前保存`);
