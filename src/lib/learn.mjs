// 学習ガイド（プログラミング言語の基本文法・主要コード例）のスキーマ。
// データ: src/content/learn/<エントリID>.md（フロントマター + 本文 Markdown）
// Astro のコンテンツコレクションと scripts/validate.mjs の両方から使う。
import { z } from 'astro/zod';

const url = z.string().regex(/^https:\/\/[^\s]+$/, 'https:// で始まる URL');

export const learnSchema = z
  .object({
    /** ガイドの前置き（1〜2文）。省略可 */
    intro: z.string().min(1).optional(),
    /** 手元で動かす前提（例: 「Python 3.12 以降」） */
    requires: z.string().min(1).optional(),
    /** ブラウザで試せる公式・準公式のプレイグラウンド */
    playground: url.optional(),
    /** 次に読む教材（公式チュートリアルなど） */
    resources: z.array(z.object({ label: z.string().min(1), url })).default([]),
  })
  .strict();

/** 「もっと学ぶ」の 4 つの部分。src/content/learn-more/<ID>.md の ## 見出しは、この名前・この順にそろえる */
export const LEARN_PARTS = [
  { id: 'unique', title: 'この言語ならではの書き方', min: 4, max: 6 },
  { id: 'advanced', title: '一歩進んだ記法', min: 3, max: 5 },
  { id: 'examples', title: '小さな実装例', min: 2, max: 3 },
  { id: 'libraries', title: 'ライブラリと組み合わせる', min: 2, max: 4 },
];
const LEAD_MAX = 70;

export const learnMoreSchema = z
  .object({
    /** この言語で何ができるか。see は、それを見せている ### の見出し */
    can: z.array(z.object({ text: z.string().min(1), see: z.string().min(1) }).strict()).min(3).max(5),
    /** コードを何で確かめたか（処理系と版、動かせなかったもの） */
    checked: z.string().min(1),
    /** すべての例に共通する前提（方言、使うテーブルなど） */
    note: z.string().min(1).max(120).optional(),
  })
  .strict();

/** 本文を ## の部分と ### の節に分ける。コードブロックの中の # は見出しとして数えない */
export function parseLearnMore(body) {
  const parts = [];
  const stray = [];
  let item = null;
  let fence = null;
  for (const line of body.split(/\r?\n/)) {
    const f = line.match(/^\s*(`{3,}|~{3,})(.*)$/);
    if (f && !fence) {
      fence = f[1];
      item?.langs.push(f[2].trim());
    } else if (f && f[1][0] === fence?.[0] && f[1].length >= fence.length && !f[2].trim()) fence = null;
    else if (!fence) {
      const h = line.match(/^(#{1,6})\s+(.+?)\s*$/);
      if (h?.[1].length === 2) { parts.push({ title: h[2], items: [] }); item = null; continue; }
      if (h?.[1].length === 3 && parts.length) { item = { title: h[2], lead: '', body: '', langs: [] }; parts.at(-1).items.push(item); continue; }
      if (h) { stray.push(line); continue; }
      if (item && !item.lead && !item.body.trim() && line.startsWith('> ')) { item.lead = line.slice(2).trim(); continue; }
    }
    if (item) item.body += `${line}\n`;
    else if (line.trim()) stray.push(line);
  }
  return { parts, stray, open: !!fence };
}

/** 見出しの照合用。記号は Markdown の変換で変わる（引用符、…）ので、文字と数字だけを見る */
export const headingKey = (s) => s.normalize('NFKC').replace(/[^\p{L}\p{N}]/gu, '') || s;

/** 書き方の決まり（docs/learn.md）に合っているかを調べ、問題の一覧を返す */
export function checkLearnMore(body, { can = [], entryIds, knownLang, otherHeadings = new Set() }) {
  const out = [];
  const { parts, stray, open } = parseLearnMore(body);
  if (open) out.push('閉じていないコードブロックがあります');
  if (stray.length) out.push(`節の外に本文、または使えない見出しがあります: ${stray[0].slice(0, 40)}`);
  const want = LEARN_PARTS.map((p) => p.title).join(' / ');
  if (parts.map((p) => p.title).join(' / ') !== want) out.push(`## 見出しは「${want}」の順に 1 つずつ書いてください`);
  const items = parts.flatMap((p) => p.items);
  LEARN_PARTS.forEach((p, n) => {
    const c = parts[n]?.items.length ?? 0;
    if (parts[n]?.title === p.title && (c < p.min || c > p.max)) out.push(`「${p.title}」の節は ${p.min}〜${p.max} 個にしてください（今は ${c} 個）`);
  });
  const seen = new Set();
  const keys = new Set();
  for (const i of items) {
    // 記号だけが違う見出しも、can の see から見分けられないので重複とみなす
    if (keys.has(headingKey(i.title))) out.push(`見出し「${i.title}」が重複しています（記号だけの違いも不可）`);
    keys.add(headingKey(i.title));
    seen.add(i.title);
    if ([...i.title.replace(/`/g, '')].length > 28) out.push(`見出し「${i.title}」が 28 字を超えています`);
    if (otherHeadings.has(i.title)) out.push(`見出し「${i.title}」が、学習ガイドかチートシートの見出しと同じです`);
    if (!i.lead) out.push(`「${i.title}」のすぐ下に「> 」の一言がありません`);
    else if ([...i.lead.replace(/`/g, '')].length > LEAD_MAX) out.push(`「${i.title}」の一言が ${LEAD_MAX} 字を超えています`);
    if (!i.langs.length) out.push(`「${i.title}」にコードがありません`);
    for (const l of i.langs) if (!l || !knownLang(l)) out.push(`「${i.title}」のコードブロックの言語名「${l}」が使えません`);
    for (const [, id] of i.body.matchAll(/\]\(\/entries\/([^/)]*)\/?[^)]*\)/g)) if (!entryIds.has(id)) out.push(`「${i.title}」のリンク先 /entries/${id}/ がありません`);
  }
  for (const c of can) if (!seen.has(c.see)) out.push(`can の see「${c.see}」に当たる見出しがありません`);
  return out;
}
