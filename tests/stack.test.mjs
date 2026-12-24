import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readStack, addToStack, removeFromStack, writeStack, checkUpdates, markSeen, exportStack, importStack, STACK_KEY, BROKEN_KEY } from '../src/lib/stack.ts';

const store = new Map();
let full = false;
globalThis.localStorage = {
  getItem: (k) => store.get(k) ?? null,
  setItem: (k, v) => { if (full) throw new Error('QuotaExceeded'); store.set(k, String(v)); },
  removeItem: (k) => store.delete(k),
};
beforeEach(() => { store.clear(); full = false; });

const tool = (n, v, x = {}) => ({ n, i: `/icons/${n}.svg`, c: '分類', v, ...x });
const data = (tools) => ({ generatedAt: '2026-12-24T00:00:00Z', tools });

test('登録したときの版を基準にし、その後の更新だけを出す', () => {
  addToStack({ id: 'docker', name: 'Docker', icon: '/icons/d.svg', version: 'docker-v29.9.3' });
  addToStack({ id: 'docker', name: 'Docker', icon: '/icons/d.svg', version: '1' });
  assert.equal(readStack().length, 1);
  const d = data({ docker: tool('Docker', '29.10.2') });
  const { updates } = checkUpdates(readStack(), d);
  assert.deepEqual(updates.map((u) => [u.from, u.to, u.level]), [['29.9.3', '29.10.2', 'minor']]);
  writeStack(markSeen(readStack(), d, ['docker']));
  assert.equal(checkUpdates(readStack(), d).updates.length, 0);
});

test('ピン留めを一度だけ引き継ぎ、更新には数えない', () => {
  store.set('stacklas:pins', JSON.stringify([{ id: 'git', name: 'Git', icon: '/i.svg' }, { id: 'docker', name: 'Docker', icon: '/d.svg' }]));
  const { updates, settled } = checkUpdates(readStack(), data({ docker: tool('Docker', '29.10.2'), git: tool('Git') }));
  assert.equal(updates.length, 0);
  assert.deepEqual(settled.map((i) => [i.id, i.seen]), [['git', null], ['docker', '29.10.2']]);
  removeFromStack('git');
  removeFromStack('docker');
  assert.deepEqual(readStack(), []); // 全部外しても pins から復活しない
});

test('壊れた保存データは控えを残して空から始め、旧ピン留めを復活させない', () => {
  store.set('stacklas:pins', JSON.stringify([{ id: 'git', name: 'Git', icon: '/i.svg' }]));
  store.set(STACK_KEY, '{broken');
  assert.deepEqual(readStack(), []);
  assert.equal(store.get(BROKEN_KEY), '{broken');
  assert.deepEqual(readStack(), []);
});

test('変化がなければ settled は同じ配列のまま（描き直しが続かない）', () => {
  const items = [{ id: 'a', name: 'A', icon: '', addedAt: '', seen: '1.0' }, { id: 'nover', name: 'N', icon: '', addedAt: '', seen: null }];
  assert.equal(checkUpdates(items, data({ a: tool('A', '1.1'), nover: tool('N') })).settled, items);
});

test('大きい更新から並べる', () => {
  const items = ['p', 'm', 'j'].map((id) => ({ id, name: id, icon: '', addedAt: '', seen: '1.0.0' }));
  const { updates } = checkUpdates(items, data({ p: tool('p', '1.0.1'), m: tool('m', '1.1.0'), j: tool('j', '2.0.0') }));
  assert.deepEqual(updates.map((u) => u.level), ['major', 'minor', 'patch']);
});

test('書き出した内容を読み込める。重複は手元を残し、不明なものは数える', () => {
  const d = data({ a: tool('A', '2'), b: tool('B', '2') });
  const text = exportStack([{ id: 'a', name: 'A', icon: '', addedAt: '', seen: '1' }, { id: 'b', name: 'B', icon: '', addedAt: '', seen: '1' }, { id: 'constructor', name: 'x', icon: '', addedAt: '', seen: null }]);
  const mine = [{ id: 'a', name: 'A', icon: '', addedAt: '', seen: '2' }];
  const r = importStack(text, mine, d);
  assert.deepEqual([r.added, r.dup, r.unknown], [1, 1, 1]);
  assert.deepEqual(r.items.map((i) => [i.id, i.seen]), [['a', '2'], ['b', '1']]);
  for (const bad of ['', 'abc', '[]', '{"tools":[]}', 'null']) assert.equal(importStack(bad, mine, d), null, bad);
});

test('保存できないときは false を返す', () => {
  full = true;
  assert.equal(addToStack({ id: 'a', name: 'A', icon: '' }), false);
});
