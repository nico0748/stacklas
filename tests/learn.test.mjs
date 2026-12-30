import test from 'node:test';
import assert from 'node:assert/strict';
import { LEARN_PARTS, parseLearnMore, checkLearnMore } from '../src/lib/learn.mjs';

const item = (t, extra = '') => `### ${t}\n\n> ${t} の一言。\n\n本文${extra}\n\n\`\`\`sh\n# これは見出しではない\n\`\`\`\n`;
const doc = (edit = (s) => s) => edit(LEARN_PARTS.map((p) => `## ${p.title}\n\n${Array.from({ length: p.min }, (_, n) => item(`${p.id}${n}`)).join('\n')}`).join('\n'));
const check = (body, o = {}) => checkLearnMore(body, { entryIds: new Set(['react']), knownLang: (l) => l === 'sh', ...o });

test('部分と節に分け、コードの中の # を見出しにしない', () => {
  const { parts, stray, open } = parseLearnMore(doc());
  assert.deepEqual(parts.map((p) => p.items.length), LEARN_PARTS.map((p) => p.min));
  assert.equal(parts[0].items[0].lead, 'unique0 の一言。');
  assert.match(parts[0].items[0].body, /# これは見出しではない/);
  assert.deepEqual([stray, open], [[], false]);
});

test('決まりどおりなら問題なし', () => assert.deepEqual(check(doc(), { can: [{ text: 'x', see: 'examples0' }] }), []));

test('書き方の間違いを見つける', () => {
  const has = (re, ...a) => assert.ok(check(...a).some((m) => re.test(m)), `${re}\n${check(...a).join('\n')}`);
  has(/順に 1 つずつ/, doc((s) => s.replace('## 一歩進んだ記法', '## 応用')));
  has(/4〜6 個/, doc((s) => s.replace(item('unique0'), '')));
  has(/一言がありません/, doc((s) => s.replace('> unique0 の一言。', '')));
  has(/70 字/, doc((s) => s.replace('> unique0 の一言。', `> ${'あ'.repeat(71)}`)));
  has(/言語名「」/, doc((s) => s.replace('```sh', '```')));
  has(/\/entries\/nope\//, doc((s) => s.replace('本文', '[x](/entries/nope/)')));
  has(/閉じていない/, `${doc()}\n\`\`\`sh\n`);
  has(/see「ない」/, doc(), { can: [{ text: 'x', see: 'ない' }] });
  has(/重複しています/, doc((s) => s.replace('### unique1', '### `unique0`!')));
  has(/チートシートの見出し/, doc(), { otherHeadings: new Set(['unique1']) });
});
