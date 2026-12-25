import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const css = (f) => readFileSync(new URL(`../src/styles/${f}`, import.meta.url), 'utf8');
const faces = (text) => [...text.matchAll(/font-family:'([^']+)';font-weight:(\d+);.*?url\('([^']+)'\).*?unicode-range:([^}]+)\}/g)]
  .map(([, family, weight, url, range]) => ({ family, weight, url, range: range.split(',').map((r) => r.slice(2).split('-').map((x) => parseInt(x, 16))).map(([a, b]) => [a, b ?? a]) }));
const main = faces(css('fonts.css'));
const fallback = faces(css('fonts-fallback.css'));

test('フォント: CSS が指すファイルがそろっていて、余分なファイルがない', () => {
  const used = main.filter((f) => f.family === 'Stacklas Sans').map((f) => f.url.split('/').pop());
  const dir = new URL('../src/assets/fonts/', import.meta.url);
  assert.deepEqual([...used].sort(), readdirSync(dir).filter((f) => f.endsWith('.woff2')).sort());
  assert.ok(existsSync(new URL('OFL.txt', dir)));
  for (const f of [...main, ...fallback].filter((x) => x.url.startsWith('@fontsource/'))) {
    assert.ok(existsSync(new URL(`../node_modules/${f.url}`, import.meta.url)), f.url);
  }
});

test('フォント: 1 文字を 2 つのファイルから読まない', () => {
  for (const weight of ['400', '500', '700']) {
    const own = main.filter((f) => f.family === 'Stacklas Sans' && f.weight === weight).flatMap((f) => f.range);
    const rest = fallback.filter((f) => f.weight === weight).flatMap((f) => f.range);
    const seen = new Set();
    for (const [a, b] of own) for (let c = a; c <= b; c++) { assert.ok(!seen.has(c), String.fromCodePoint(c)); seen.add(c); }
    for (const [a, b] of rest) for (const c of seen) assert.ok(c < a || c > b, String.fromCodePoint(c));
    // 「…」は空白と同じファイルに無いと、省略記号の形が変わる
    const first = main.find((f) => f.family === 'Stacklas Sans' && f.weight === weight).range;
    for (const c of [0x20, 0x2026]) assert.ok(first.some(([a, b]) => a <= c && c <= b));
  }
});
