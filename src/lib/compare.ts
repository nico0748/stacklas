// Compare（ツールの比較）の判定。画面とテストで共用する。要件: docs/requirements/compare.md
// 点数や勝敗は付けず、収録データから言える事実だけを出す。
export const MAX = 4;
export type Ref = { id: string; n: string };
export type CompareTool = {
  id: string;
  n: string; // 表示名
  i: string; // アイコン
  c: string; // 分類（中カテゴリ）
  sum: string; // 概要
  uses: string[];
  tags: string[];
  lang: string[];
  target: boolean; // lang が「対応する言語」と言えるか（false は作りの言語を含む）
  os: string[];
  lic?: string;
  repoLic?: true; // サービス本体ではなく公開リポジトリのライセンス
  dep: Ref[];
  with: (Ref & { c: number })[]; // 構成例で一緒に出てくるツール（多い順）
  exn: number; // 登場する構成例の数
  ex: { t: string; u: string }[];
  both: { t: string; u: string; ids: string[] }[]; // 構成例と、そこに一緒に出てくる相手の ID
  says: Record<string, string[]>; // 相手の ID → 相手に触れている説明文
  cand: string[]; // 比較候補の ID（代替 → 同じ分類）
  v?: string;
  pre?: true; // v がプレリリース
  d?: string;
  l?: string; // リポジトリの最終更新
  s?: number;
  caution?: true;
};

/** ?ids= を読む。重複は 1 つにまとめ、知らない ID と 5 個目以降は分けて返す */
export function parseIds(value: string | null, known: (id: string) => boolean) {
  const all = [...new Set((value ?? '').split(',').map((s) => s.trim()).filter(Boolean))];
  const ok = all.filter(known);
  return { ids: ok.slice(0, MAX), unknown: all.filter((id) => !known(id)), over: ok.slice(MAX) };
}

export type LicenseType = '寛容型' | 'コピーレフト型' | '商用・その他' | null;
export function licenseType(raw?: string): LicenseType {
  const l = raw ?? '';
  if (!l || /^see license/i.test(l) || /^non-standard$/i.test(l)) return null;
  if (/proprietary|sustainable use|source available|elastic|sspl|busl|\bfsl|license（|commons clause|licenseref/i.test(l)) return '商用・その他';
  if (/\bGPL|AGPL|LGPL|MPL|EPL|EUPL|GNU General/i.test(l)) return 'コピーレフト型';
  if (/^(MIT|Apache|BSD|ISC|0BSD|Zlib|Unlicense|CC0|PostgreSQL|PSF|BSL-1\.0|Public Domain|Artistic|Vim|TCL|X11)/i.test(l)) return '寛容型';
  return '商用・その他';
}
const licenseKey = (l: string) => l.toLowerCase().replace(/[\s-]+/g, '-').replace(/-(only|or-later)$/, '');

const DAY = 86400_000;
export type Activity = '30日以内に更新' | '1年以内に更新' | '1年以上更新なし';
export function activity(iso: string | undefined, now: number): Activity | null {
  const t = iso ? Date.parse(iso) : NaN;
  if (Number.isNaN(t)) return null;
  const days = (now - t) / DAY;
  return days <= 30 ? '30日以内に更新' : days <= 365 ? '1年以内に更新' : '1年以上更新なし';
}

export type Cell = { text: string; sub?: string; list?: { text: string; href?: string }[]; empty?: true };
/** diff … 違いあり / same … 同じ / info … 判定しない（参考、または記載がそろわない） */
export type Row = { key: string; label: string; kind: 'diff' | 'same' | 'info'; cells: Cell[]; note?: string };

const NONE: Cell = { text: '記載なし', empty: true };
const setKey = (v: string[]) => [...v].sort().join('\u0000');
const judge = (keys: (string | null)[]): Row['kind'] =>
  keys.some((k) => k === null || k === '') ? 'info' : new Set(keys).size > 1 ? 'diff' : 'same';
const day = (iso?: string) => (iso ? iso.slice(0, 10).replaceAll('-', '/') : '');

// languages には、ツール自体が書かれている言語（Docker の Go、SWC の Rust、Pyright の TypeScript）も入っている。
// 使う言語だけが入っていると確かめた分類に限って、対応言語として比べる
const LANG_SUBS = new Set(['data/orm', 'devtools/testing', 'ai/sdk', 'ai/framework']);
const LANG_MIXED = new Set(['baml']); // 分類は当てはまるが、作りの言語（Rust）も入っているもの
export const comparableLang = (id: string, category: string, tags: string[]) =>
  !LANG_MIXED.has(id) && (LANG_SUBS.has(category) || (category === 'web/backend' && tags.some((t) => t === 'framework' || t === 'library')));

export function buildRows(tools: CompareTool[], now: number): Row[] {
  const target = tools.every((t) => t.target);
  const row = (key: string, label: string, kind: Row['kind'], cells: Cell[], note?: string): Row => ({ key, label, kind, cells, ...(note ? { note } : {}) });
  const words = (v: string[]): Cell => (v.length ? { text: v.join('、') } : NONE);
  const refs = (v: Ref[]): Cell => (v.length ? { text: '', list: v.map((r) => ({ text: r.n, href: `/entries/${r.id}/` })) } : NONE);
  const rows = [
    row('lang', target ? '対応言語' : '関連する言語', target ? judge(tools.map((t) => setKey(t.lang))) : 'info', tools.map((t) => words(t.lang)),
      target ? undefined : '使える言語のほか、ツール自体が書かれている言語を含みます'),
    row('os', '対応 OS・環境', judge(tools.map((t) => setKey(t.os))), tools.map((t) => words(t.os))),
    row('license', 'ライセンス', judge(tools.map((t) => (t.lic && licenseType(t.lic) && !t.repoLic ? licenseKey(t.lic) : null))), tools.map((t) => {
      if (!t.lic) return { text: 'データなし', empty: true };
      const type = licenseType(t.lic);
      if (!type) return { text: 'リポジトリを参照' };
      return { text: t.lic, sub: t.repoLic ? '公開リポジトリのライセンス。サービス自体の利用条件とは別です' : type };
    })),
    row('activity', 'リポジトリの更新', judge(tools.map((t) => activity(t.l, now))), tools.map((t) => {
      const a = activity(t.l, now);
      return a ? { text: a, sub: day(t.l) } : { text: 'データなし', empty: true };
    })),
    row('depends', '必要なもの', judge(tools.map((t) => setKey(t.dep.map((d) => d.id)))), tools.map((t) => refs(t.dep))),
    row('release', '最新リリース', 'info', tools.map((t) => (t.v ? { text: t.v + (t.pre ? '（プレリリース）' : ''), sub: t.d ? `${day(t.d)} 公開` : undefined } : { text: 'データなし', empty: true }))),
    row('tags', '種類・提供形態', 'info', tools.map((t) => words(t.tags))),
    row('with', '構成例で一緒に使うツール', 'info', tools.map((t) => (t.with.length
      ? { text: '', list: t.with.slice(0, 5).map((w) => ({ text: `${w.n}（${w.c}）`, href: `/entries/${w.id}/` })) } : { text: '構成例なし', empty: true })), 'このサイトの構成例での登場回数です。使えるかどうかを示すものではありません'),
    row('examples', '構成例', 'info', tools.map((t) => (t.ex.length ? { text: `${t.exn} 件`, list: t.ex.map((e) => ({ text: e.t, href: e.u })) } : { text: '構成例なし', empty: true }))),
    row('stars', 'GitHub スター', 'info', tools.map((t) => (t.s != null ? { text: t.s.toLocaleString('ja-JP') } : { text: 'データなし', empty: true }))),
  ];
  // 全員が空の行は出さない
  return rows.filter((r) => r.cells.some((c) => !c.empty));
}

/** 選んだ中で 1 つだけに当てはまる事実。記載がないことを「非対応」とは言わない */
export function uniqueTraits(tools: CompareTool[], now: number): string[][] {
  const others = (n: number) => tools.filter((_, k) => k !== n);
  const only = (n: number, get: (t: CompareTool) => string[]) => {
    const rest = others(n);
    // 片方が未記入の項目は比べない
    if (!get(tools[n]).length || rest.some((t) => !get(t).length)) return [];
    const seen = new Set(rest.flatMap(get));
    return get(tools[n]).filter((v) => !seen.has(v));
  };
  const cut = (v: string[]) => v.slice(0, 5).join('、') + (v.length > 5 ? ` ほか ${v.length - 5} 件` : '');
  const target = tools.every((t) => t.target);
  const allLic = tools.every((t) => licenseType(t.lic) && !t.repoLic);
  return tools.map((t, n) => {
    const out: string[] = [];
    const lang = target ? only(n, (x) => x.lang) : [];
    if (lang.length) out.push(`${cut(lang)} の記載があるのはこれだけ`);
    const os = only(n, (x) => x.os);
    if (os.length) out.push(`${cut(os)} の記載があるのはこれだけ`);
    const type = licenseType(t.lic);
    if (allLic && others(n).every((x) => licenseType(x.lic) !== type)) out.push(`ライセンスが${type}（${t.lic}）なのはこれだけ`);
    // 言語として挙げたものは、前提として繰り返さない
    const need = tools.some((x) => !x.dep.length) ? [] : t.dep.filter((d) => !lang.includes(d.n) && others(n).every((x) => x.id !== d.id && !x.dep.some((y) => y.id === d.id)));
    if (need.length) out.push(`${cut(need.map((d) => d.n))} を前提にしている`);
    if (activity(t.l, now) === '1年以上更新なし' && others(n).every((x) => ['30日以内に更新', '1年以内に更新'].includes(activity(x.l, now) ?? ''))) {
      out.push('リポジトリが 1 年以上更新されていないのはこれだけ');
    }
    return out;
  });
}

/** ほかの選択ツールに触れている説明（向き不向きの手がかり。長所とは限らない） */
export const mentions = (tools: CompareTool[]) =>
  tools.flatMap((t) => {
    const by = new Map<string, string[]>();
    for (const o of tools) for (const s of o.id === t.id ? [] : t.says[o.id] ?? []) by.set(s, [...(by.get(s) ?? []), o.n]);
    return [...by].map(([text, about]) => ({ from: t.n, about, text }));
  });

export type Relation = { text: string; link?: { t: string; u: string } };
/** そもそも置き換えの関係ではない組み合わせに気づくための注記 */
export function relations(tools: CompareTool[]): Relation[] {
  const out: Relation[] = [];
  tools.forEach((a, n) => tools.slice(n + 1).forEach((b) => {
    const ab = a.dep.some((d) => d.id === b.id);
    const ba = b.dep.some((d) => d.id === a.id);
    if (ab || ba) out.push({ text: `${ab ? a.n : b.n} は ${ab ? b.n : a.n} を前提にしています。どちらかを選ぶのではなく、一緒に使う関係かもしれません。` });
    else {
      const x = a.both.find((y) => y.ids.includes(b.id));
      if (x) out.push({ text: `${a.n} と ${b.n} は、同じ構成例に出てきます。`, link: { t: x.t, u: x.u } });
    }
  }));
  return out;
}

/** 次に比べる候補。選んだツールの多くから候補に挙がっているものを先にする */
export function candidates(tools: CompareTool[], limit = 8): string[] {
  const chosen = new Set(tools.map((t) => t.id));
  const score = new Map<string, { hit: number; pos: number }>();
  for (const t of tools) t.cand.forEach((id, pos) => {
    if (chosen.has(id)) return;
    const s = score.get(id) ?? { hit: 0, pos: Infinity };
    score.set(id, { hit: s.hit + 1, pos: Math.min(s.pos, pos) });
  });
  return [...score].sort(([, a], [, b]) => b.hit - a.hit || a.pos - b.pos).slice(0, limit).map(([id]) => id);
}

const cellMd = (c: Cell) => [c.text, c.list?.map((l) => l.text).join('、'), c.sub && `（${c.sub}）`].filter(Boolean).join(' ')
  .replaceAll('\\', '\\\\').replaceAll('|', '\\|').replace(/\s*\n\s*/g, ' ');
export function memo(tools: CompareTool[], o: { rows: Row[]; traits: string[][]; fits: Set<string>; choice: string; reason: string; url: string; date: string; asOf: string; missing?: string[] }) {
  const names = tools.map((t) => t.n);
  const chosen = tools.find((t) => t.id === o.choice);
  const fit = (t: CompareTool) => t.uses.filter((u) => o.fits.has(`${t.id}:${u}`));
  const lines = [
    `# 技術選定メモ: ${names.join(' / ')}`, '', `- 作成日: ${o.date}`, `- 比較: ${o.url}`,
    ...(o.missing?.length ? [`- 読み込めず、比べていないもの: ${o.missing.join('、')}`] : []), '',
    '## 結論', '', `- 選んだもの: ${chosen?.n ?? ''}`, `- 理由: ${o.reason.trim().replace(/\n/g, '\n  ')}`,
    `- 見送ったもの: ${chosen ? names.filter((n) => n !== chosen.n).join('、') : ''}`, '',
  ];
  if (tools.some((t) => fit(t).length)) {
    lines.push('## 自分のプロジェクトに当てはまる用途', '');
    for (const t of tools) if (fit(t).length) lines.push(`- ${t.n}`, ...fit(t).map((u) => `  - ${u}`));
    lines.push('');
  }
  if (o.traits.some((t) => t.length)) {
    lines.push('## それぞれの特徴', '');
    tools.forEach((t, n) => { if (o.traits[n].length) lines.push(`- ${t.n}`, ...o.traits[n].map((x) => `  - ${x}`)); });
    lines.push('');
  }
  const table = o.rows.filter((r) => r.kind === 'diff');
  if (table.length) {
    lines.push('## 違いのある項目', '', `| 項目 | ${names.map((n) => cellMd({ text: n })).join(' | ')} |`, `| --- |${' --- |'.repeat(names.length)}`,
      ...table.map((r) => `| ${r.label} | ${r.cells.map(cellMd).join(' | ')} |`), '');
  }
  lines.push(`出典: Stacklas${o.asOf ? `（データ取得 ${o.asOf}）` : ''}。「記載なし」は使えないという意味ではありません。`);
  return `${lines.join('\n')}\n`;
}
