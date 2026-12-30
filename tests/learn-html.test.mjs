import test from 'node:test';
import assert from 'node:assert/strict';
import { compactCode, basicSections, moreParts, findItem } from '../src/lib/learn-html.mjs';

const text = (h) => h.replace(/<[^>]+>/g, '');
const PRE = '<pre class="astro-code github-dark" style="background-color:#24292e;color:#e1e4e8; overflow-x: auto;" tabindex="0" data-language="js"><code>'
  + '<span class="line"><span style="color:#F97583">const</span><span style="color:#E1E4E8"> a </span></span>\n<span class="line"></span>\n'
  + '<span class="line"><span style="color:#9ECBFF">"&#x3C;b>"</span><span style="color:#FDAEB7;font-style:italic">!</span></span></code></pre>';

test('compactCode: 文字を変えずに、色の指定をクラスに縮める', () => {
  const out = compactCode(PRE);
  assert.equal(text(out), text(PRE));
  assert.equal(out, '<pre class="hl" tabindex="0"><code><i class=k>const</i> a \n\n'
    + '<i class=s>"&#x3C;b>"</i><span style="color:#FDAEB7;font-style:italic">!</span></code></pre>');
});

test('compactCode: 同じ色が続くところは 1 つにまとめる', () => {
  const a = PRE.replace(/<code>.*<\/code>/s, '<code><span class="line"><span style="color:#F97583">a</span><span style="color:#F97583"> b</span></span>\n<span class="line"><span style="color:#F97583">c</span><span style="color:#79B8FF">d</span></span></code>');
  assert.match(compactCode(a), /<code><i class=k>a b\nc<\/i><i class=n>d<\/i><\/code>/);
});

test('compactCode: コード以外の HTML には触らない', () => {
  const p = '<p><span style="color:#F97583">x</span></p>';
  assert.equal(compactCode(p), p);
});

test('basicSections: ### ごとに分け、見出しの ID は変えない', () => {
  const s = basicSections('<h3 id="a">A</h3>\n<p>1</p>\n<h3 id="b"><code>b</code></h3>\n<p>2</p>');
  assert.deepEqual(s, [{ id: 'a', title: 'A', body: '<p>1</p>' }, { id: 'b', title: '<code>b</code>', body: '<p>2</p>' }]);
});

const MORE = '<h2 id="u">この言語ならではの書き方</h2>\n<h3 id="x"><code>$</code> を演算子として使う</h3>\n<blockquote>\n<p>一言 <code>a</code>。</p>\n</blockquote>\n<p>本文</p>\n<blockquote>\n<p>引用</p>\n</blockquote>\n'
  + '<h3 id="y">&#x26;&#x26; と || が“値”を返す</h3>\n<blockquote><p>二。</p></blockquote>\n<p>本文 2</p>\n<h2 id="v">一歩進んだ記法</h2>\n<h3 id="z">C++</h3>\n<blockquote><p>三。</p></blockquote>';

test('moreParts: 部分と節に分け、最初の引用だけを一言にする', () => {
  const parts = moreParts(MORE);
  assert.deepEqual(parts.map((p) => [p.id, p.title, p.items.length]), [['learn-unique', 'この言語ならではの書き方', 2], ['learn-advanced', '一歩進んだ記法', 1]]);
  const [x] = parts[0].items;
  assert.equal(x.id, 'more-x');
  assert.equal(x.lead, '一言 <code>a</code>。');
  assert.equal(x.body, '<p>本文</p>\n<blockquote>\n<p>引用</p>\n</blockquote>');
  assert.equal(parts[1].items[0].body, '');
});

test('findItem: 原稿の見出し（` や記号の違い）から節を見つける', () => {
  const parts = moreParts(MORE);
  assert.equal(findItem(parts, '`$` を演算子として使う').id, 'more-x');
  assert.equal(findItem(parts, '$ を演算子として使う').id, 'more-x');
  assert.equal(findItem(parts, '&& と || が"値"を返す').id, 'more-y');
  assert.equal(findItem(parts, 'C++').id, 'more-z');
  assert.equal(findItem(parts, 'ない見出し'), undefined);
});
