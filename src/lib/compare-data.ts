// Compare 用のデータを作る（ビルド時）
import { getEntries, getMeta, displayName, iconOf, licenseOf, subOf, label, tagLabel, platformLabel, languageLabel, relationsOf, type Entry } from './data';
import { getExamples, exampleUrl, type Example } from './arch';
import { normalizeVersion, isPrerelease } from './version.mjs';
import { comparableLang, type CompareTool } from './compare';

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function build() {
  const entries = await getEntries();
  const byId = new Map(entries.map((e) => [e.id, e]));
  const examples = await getExamples();
  const refsOf = (x: Example) => [...new Set([x.owner, ...x.nodes.map((n) => n.ref)].filter((r): r is string => !!r && byId.has(r)))];
  const inEx = new Map<string, Example[]>();
  for (const x of examples) for (const r of refsOf(x)) inEx.set(r, [...(inEx.get(r) ?? []), x]);

  // 説明文に出てくるツール名を、長い名前から順に当てる（「React Native」を React への言及にしない）
  const names = new Map<string, string>();
  for (const e of entries) for (const n of [e.data.name.en, e.data.name.ja]) if (n && n.length >= 3 && !names.has(n)) names.set(n, e.id);
  const patternOf = (list: Iterable<string>) => [...list].sort((a, b) => b.length - a.length)
    .map((n) => `${/^\w/.test(n) ? '(?<![\\w.-])' : ''}${esc(n)}${/\w$/.test(n) ? '(?![\\w-])' : ''}`).join('|');
  const common = patternOf(names.keys());
  const says = (e: Entry, alternatives: Entry[]) => {
    // uv のような 2 文字の名前は普通の文にも当たるので、そのツールの代替に限って探す
    const short = new Map(alternatives.filter((x) => x.data.name.en.length === 2).map((x) => [x.data.name.en, x.id]));
    const pattern = short.size ? `${common}|${patternOf(short.keys())}` : common;
    const out: Record<string, string[]> = {};
    const text = [...e.data.summary.ja.split(/(?<=。)/), ...e.data.useCases].map((s) => s.trim()).filter(Boolean);
    for (const s of text) for (const id of new Set([...s.matchAll(new RegExp(pattern, 'g'))].map((m) => names.get(m[0]) ?? short.get(m[0])!))) {
      if (id !== e.id) (out[id] ??= []).push(s);
    }
    return out;
  };
  const stars = (e: Entry) => getMeta(e.id).stars?.value ?? -1;

  const tool = (e: Entry): CompareTool => {
    const d = e.data;
    const m = getMeta(e.id);
    const rel = relationsOf(e, entries);
    const ref = (x: Entry) => ({ id: x.id, n: displayName(x) });
    const mine = inEx.get(e.id) ?? [];
    const co = new Map<string, number>();
    for (const x of mine) for (const r of refsOf(x)) if (r !== e.id) co.set(r, (co.get(r) ?? 0) + 1);
    const near = (list: Entry[]) => list
      .map((x) => ({ x, same: x.data.languages.filter((l) => d.languages.includes(l)).length }))
      .sort((a, b) => b.same - a.same || stars(b.x) - stars(a.x)).map(({ x }) => x.id);
    const siblings = entries.filter((x) => x.id !== e.id && x.data.category.main === d.category.main && x.data.category.sub === d.category.sub);
    const cand = [...new Set([...near(rel.alternatives), ...near(siblings)])].slice(0, 16);
    // 分類が違う相手とも比べられるので、同じ構成例に出てくる相手はすべて持つ（構成例ごとにまとめて軽くする）
    const both: CompareTool['both'] = [];
    const seen = new Set([e.id]);
    for (const x of mine) {
      const ids = refsOf(x).filter((r) => !seen.has(r));
      ids.forEach((r) => seen.add(r));
      if (ids.length) both.push({ t: x.title, u: exampleUrl(x), ids });
    }
    const lic = licenseOf(e)?.value;
    const v = m.version?.value ?? d.version;
    const own = mine.filter((x) => x.owner === e.id);
    return {
      id: e.id, n: displayName(e), i: iconOf(e).src, c: label(subOf(d.category.main, d.category.sub).name),
      sum: d.summary.ja, uses: d.useCases, tags: d.tags.map(tagLabel), lang: d.languages.map(languageLabel),
      target: comparableLang(e.id, `${d.category.main}/${d.category.sub}`, d.tags),
      os: d.platforms.map(platformLabel),
      lic, repoLic: lic && d.tags.includes('saas') && !d.tags.includes('oss') && !/proprietary/i.test(lic) ? true : undefined,
      dep: rel.depends.map(ref),
      with: [...co].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, c]) => ({ ...ref(byId.get(id)!), c })),
      exn: mine.length, ex: [...own, ...mine.filter((x) => x.owner !== e.id)].slice(0, 3).map((x) => ({ t: x.title, u: exampleUrl(x) })),
      both, says: says(e, rel.alternatives), cand,
      v: v && normalizeVersion(v), pre: v && isPrerelease(v) ? true : undefined, d: m.version?.date?.slice(0, 10),
      l: m.lastCommit?.value.slice(0, 10), s: m.stars?.value, caution: d.security?.caution || undefined,
    };
  };
  return entries.map(tool);
}
let cache: Promise<CompareTool[]> | null = null;
export const getCompareTools = () => (cache ??= build());
