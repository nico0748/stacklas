import test from 'node:test';
import assert from 'node:assert/strict';
import { parseIds, buildRows, uniqueTraits, mentions, relations, candidates, memo, licenseType, activity } from '../src/lib/compare.ts';

const NOW = Date.parse('2026-12-24T00:00:00Z');
const tool = (id, x = {}) => ({
  id, n: id, i: '', c: '分類', sum: '概要', uses: [`${id} を使いたいとき`], tags: ['OSS'], lang: ['Go'], target: false, os: ['Linux'], lic: 'MIT',
  dep: [], with: [], exn: 0, ex: [], both: {}, says: {}, cand: [], l: '2026-12-20', ...x,
});
const kind = (rows, key) => rows.find((r) => r.key === key)?.kind;

test('URL の ID を整える', () => {
  const known = (id) => 'abcde'.includes(id);
  assert.deepEqual(parseIds('a,a,zzz,b,c,d,e', known), { ids: ['a', 'b', 'c', 'd'], unknown: ['zzz'], over: ['e'] });
  assert.deepEqual(parseIds(null, known), { ids: [], unknown: [], over: [] });
});

test('作りの言語は、違いにも特徴にも使わない', () => {
  const t = [tool('docker'), tool('podman', { lang: ['Go', 'Rust'] })];
  assert.equal(kind(buildRows(t, NOW), 'lang'), 'info');
  assert.deepEqual(uniqueTraits(t, NOW), [[], []]);
  const u = t.map((x) => ({ ...x, target: true }));
  assert.equal(kind(buildRows(u, NOW), 'lang'), 'diff');
  assert.deepEqual(uniqueTraits(u, NOW)[1], ['Rust の記載があるのはこれだけ']);
});

test('片方が未記入の項目は、違いとも特徴とも言わない', () => {
  const t = [tool('a', { os: ['Linux', 'macOS'], l: undefined }), tool('b', { os: [], lic: undefined })];
  const rows = buildRows(t, NOW);
  for (const k of ['os', 'license', 'activity']) assert.equal(kind(rows, k), 'info', k);
  assert.deepEqual(uniqueTraits(t, NOW), [[], []]);
});

test('ライセンスの種別と、サービスの公開リポジトリの扱い', () => {
  const want = { MIT: '寛容型', 'Apache 2.0': '寛容型', 'AGPL-3.0': 'コピーレフト型', 'MPL-2.0': 'コピーレフト型', Proprietary: '商用・その他', 'Elastic-2.0': '商用・その他', 'FSL-1.1-MIT': '商用・その他', 'SEE LICENSE IN LICENSE.md': null };
  for (const [l, w] of Object.entries(want)) assert.equal(licenseType(l), w, l);
  assert.equal(kind(buildRows([tool('a'), tool('b', { lic: 'Apache-2.0', repoLic: true })], NOW), 'license'), 'info');
  assert.equal(kind(buildRows([tool('a', { lic: 'GPL-3.0' }), tool('b', { lic: 'GPL-3.0-only' })], NOW), 'license'), 'same');
});

test('更新状況は区分で比べる', () => {
  assert.equal(activity('2026-12-01', NOW), '30日以内に更新');
  assert.equal(activity('2026-01-10', NOW), '1年以内に更新');
  assert.equal(activity('2025-01-10', NOW), '1年以上更新なし');
  assert.equal(activity(undefined, NOW), null);
});

test('依存関係と、同じ構成例に出てくる関係を知らせる', () => {
  const k = tool('kubernetes', { dep: [{ id: 'docker', n: 'docker' }] });
  const r = relations([tool('docker'), k, tool('podman', { both: { x: {} } })]);
  assert.equal(r.length, 1);
  assert.match(r[0].text, /^kubernetes は docker を前提/);
});

test('相手に触れた説明は 1 文につき 1 回だけ出す', () => {
  const s = 'a や b より速い';
  assert.deepEqual(mentions([tool('a'), tool('b'), tool('c', { says: { a: [s], b: [s], z: ['無関係'] } })]), [{ from: 'c', about: ['a', 'b'], text: s }]);
});

test('候補は、選んだツールの多くに共通するものを先にする', () => {
  assert.deepEqual(candidates([tool('a', { cand: ['x', 'b', 'y'] }), tool('b', { cand: ['a', 'y', 'z'] })]), ['y', 'x', 'z']);
});

test('選定メモの表は、値に | や改行があっても列がずれない', () => {
  const t = [tool('a', { os: ['A|B'] }), tool('b', { os: ['C\nD'] })];
  const md = memo(t, { rows: buildRows(t, NOW), traits: uniqueTraits(t, NOW), fits: new Set(['a:a を使いたいとき']), choice: 'a', reason: '軽い\n速い', url: 'u', date: 'd', asOf: '' });
  const table = md.split('\n').filter((l) => l.startsWith('|'));
  assert.ok(table.length >= 3);
  for (const l of table) assert.equal(l.replaceAll('\\|', '').split('|').length, 5, l);
  assert.match(md, /- 選んだもの: a\n- 理由: 軽い\n {2}速い\n- 見送ったもの: b/);
  assert.match(md, /当てはまる用途\n\n- a\n {2}- a を使いたいとき/);
});
