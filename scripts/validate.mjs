#!/usr/bin/env node
// データの自動検証（F-10）
//   npm run validate          … スキーマ・分類ID・関係先ID・重複
//   npm run validate:links    … 上記 + リンク切れ（ネットワークアクセスあり）
import { entrySchema } from '../src/lib/schema.mjs';
import { loadEntries, loadTaxonomy, root } from './lib/load.mjs';
import { checkIconRef, resolveIcon } from '../src/lib/icons.mjs';
import { architectureSchema, checkArchitecture } from '../src/lib/architecture.mjs';
import { learnSchema, learnMoreSchema, checkLearnMore } from '../src/lib/learn.mjs';
import { bundledLanguages } from 'shiki';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { load as yamlLoad } from 'js-yaml';

process.chdir(root); // icons.mjs は cwd 基準でパスを解決する

const checkLinks = process.argv.includes('--links');
const errors = [];
const warnings = [];
const err = (file, msg) => errors.push(`${file}: ${msg}`);
const warn = (file, msg) => warnings.push(`${file}: ${msg}`);

const tax = loadTaxonomy();
const entries = loadEntries();
const ids = new Set(entries.map((e) => e.id));
const cats = new Map(tax.categories.map((c) => [c.id, new Set(c.subs.map((s) => s.id))]));
const tagIds = new Set(tax.tags.map((t) => t.id));
const osIds = new Set(tax.platforms.map((p) => p.id));
const langIds = new Set(tax.languages.map((l) => l.id));

// 分類体系そのものの重複チェック
for (const [kind, list] of [['categories', tax.categories], ['tags', tax.tags], ['platforms', tax.platforms], ['languages', tax.languages]]) {
  const seen = new Set();
  for (const x of list) {
    if (seen.has(x.id)) err('taxonomy.yaml', `${kind} の ID "${x.id}" が重複しています`);
    seen.add(x.id);
  }
}

const parsed = [];
for (const e of entries) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(e.id)) err(e.file, 'ファイル名（ID）は英小文字・数字・ハイフンのみ');
  const r = entrySchema.safeParse(e.data);
  if (!r.success) {
    for (const issue of r.error.issues) err(e.file, `スキーマ違反 ${issue.path.join('.') || '(root)'}: ${issue.message}`);
    continue;
  }
  const d = r.data;
  parsed.push({ ...e, d });

  // 分類 ID
  if (!cats.has(d.category.main)) err(e.file, `未定義の大カテゴリ "${d.category.main}"`);
  else if (!cats.get(d.category.main).has(d.category.sub)) err(e.file, `大カテゴリ "${d.category.main}" に中カテゴリ "${d.category.sub}" はありません`);
  d.tags.forEach((t) => tagIds.has(t) || err(e.file, `未定義のタグ "${t}"（taxonomy.yaml に追加してください）`));
  d.platforms.forEach((p) => osIds.has(p) || err(e.file, `未定義のOS "${p}"`));
  d.languages.forEach((l) => langIds.has(l) || err(e.file, `未定義の言語 "${l}"`));
  for (const k of ['tags', 'platforms', 'languages', 'aliases']) {
    if (new Set(d[k]).size !== d[k].length) err(e.file, `${k} に重複があります`);
  }

  // セキュリティ
  if (d.category.main === 'security' && !d.security) err(e.file, 'セキュリティカテゴリには security.caution（true/false）が必須です');
  if (d.category.main !== 'security' && d.security) err(e.file, 'security はセキュリティカテゴリのエントリのみに書けます');

  // 関係先の存在
  for (const [kind, list] of Object.entries(d.relations)) {
    for (const target of list) {
      if (target === e.id) err(e.file, `relations.${kind} に自分自身が含まれています`);
      else if (!ids.has(target)) err(e.file, `relations.${kind} の "${target}" は存在しないエントリです`);
    }
    if (new Set(list).size !== list.length) err(e.file, `relations.${kind} に重複があります`);
  }

  // アイコン
  if (d.icon) {
    const problem = checkIconRef(d.icon);
    if (problem) err(e.file, problem);
  } else if (resolveIcon(e.id).kind === 'monogram') {
    warn(e.file, `アイコンがありません（頭文字で代用）。icon を指定するか public/icons/${e.id}.png|svg を追加してください`);
  }

  // 取得元の指定
  const s = d.sources;
  if (s.versionFrom && s.versionFrom !== 'none' && !s[s.versionFrom]) err(e.file, `sources.versionFrom が "${s.versionFrom}" ですが sources.${s.versionFrom} がありません`);
  if (s.github && d.links.repo && !d.links.repo.toLowerCase().includes(s.github.toLowerCase()))
    warn(e.file, `links.repo と sources.github が一致しません（${d.links.repo} / ${s.github}）`);
  if (d.useCases.length === 0) warn(e.file, '「こんなときに使える」（useCases）がありません');
  else if (d.useCases.length < 2) warn(e.file, 'useCases は2項目以上を推奨します');
  if (new Set(d.useCases).size !== d.useCases.length) err(e.file, 'useCases に重複があります');
  if (!e.body.trim() && d.tags.includes('cli')) warn(e.file, 'CLI ツールですがチートシートがありません');
}

// 重複チェック（名前・別名・リポジトリ・関係の双方記載）
const seen = new Map();
const claim = (key, file, what) => {
  const k = key.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
  if (seen.has(k) && seen.get(k) !== file) err(file, `${what} "${key}" が ${seen.get(k)} と重複しています`);
  else seen.set(k, file);
};
for (const e of parsed) {
  const names = new Set([e.d.name.en, e.d.name.ja].filter(Boolean));
  names.forEach((n) => claim(n, e.file, '名前'));
}
for (const e of parsed) {
  const own = new Set([e.d.name.en, e.d.name.ja].filter(Boolean).map((n) => n.toLowerCase()));
  e.d.aliases.filter((a) => !own.has(a.toLowerCase())).forEach((a) => {
    const k = a.normalize('NFKC').toLowerCase().trim();
    if (seen.has(k) && seen.get(k) !== e.file) warn(e.file, `別名 "${a}" が ${seen.get(k)} の名前/別名と同じです`);
  });
}
const repos = new Map();
for (const e of parsed) {
  const g = e.d.sources.github?.toLowerCase();
  if (!g) continue;
  if (repos.has(g)) err(e.file, `sources.github "${g}" が ${repos.get(g)} と重複しています`);
  repos.set(g, e.file);
}
const relKey = (a, b, k) => (k === 'depends' ? `${k}:${a}>${b}` : `${k}:${[a, b].sort().join('|')}`);
const relSeen = new Map();
for (const e of parsed) {
  for (const [k, list] of Object.entries(e.d.relations)) {
    for (const t of list) {
      const key = relKey(e.id, t, k);
      if (relSeen.has(key)) warn(e.file, `関係 ${k}(${e.id}, ${t}) は ${relSeen.get(key)} にも書かれています（片方だけで両方に表示されます）`);
      else relSeen.set(key, e.file);
    }
  }
}
// 同じ組み合わせが別の種類の関係として二重に書かれていないか
const pairKinds = new Map();
for (const e of parsed) {
  for (const [k, list] of Object.entries(e.d.relations)) {
    for (const t of list) {
      const key = [e.id, t].sort().join('|');
      const prev = pairKinds.get(key);
      if (prev && prev.kind !== k) err(e.file, `${e.id} と ${t} の関係が ${prev.file} の ${prev.kind} と ${k} で二重に書かれています（どちらか一方に）`);
      else pairKinds.set(key, { kind: k, file: e.file });
    }
  }
}
for (const e of parsed) {
  for (const t of e.d.relations.depends) {
    if (parsed.find((x) => x.id === t)?.d.relations.depends.includes(e.id)) err(e.file, `${t} と相互に依存しています`);
  }
}

// 構成例（アーキテクチャ図）
const archDir = join(root, 'src/content/architectures');
const archIds = new Set();
for (const f of readdirSync(archDir).filter((x) => x.endsWith('.yaml')).sort()) {
  const file = `architectures/${f}`;
  const id = f.replace(/\.yaml$/, '');
  archIds.add(id);
  if (!ids.has(id)) err(file, `ファイル名 "${id}" に対応するエントリがありません（src/content/entries/${id}.md）`);
  let raw;
  try { raw = yamlLoad(readFileSync(join(archDir, f), 'utf8')); } catch (x) { err(file, `YAML の構文エラー: ${x.message}`); continue; }
  const r = architectureSchema.safeParse(raw);
  if (!r.success) {
    for (const issue of r.error.issues) err(file, `スキーマ違反 ${issue.path.join('.') || '(root)'}: ${issue.message}`);
    continue;
  }
  const res = checkArchitecture(r.data, { ids, checkIcon: checkIconRef });
  res.errors.forEach((m) => err(file, m));
  res.warnings.forEach((m) => warn(file, m));
  if (!r.data.examples.some((ex) => ex.nodes.some((n) => n.ref === id))) warn(file, `どの構成例にも ref: ${id} のノードがありません`);
}
const noArch = parsed.filter((e) => !archIds.has(e.id)).map((e) => e.id);
if (noArch.length) warnings.push(`構成例がないエントリ ${noArch.length} 件: ${noArch.join(', ')}`);

// 学習ガイド（言語の基本文法・主要コード例）
const learnDir = join(root, 'src/content/learn');
const learnIds = new Set();
const headingTexts = (md) => [...md.replace(/```[\s\S]*?```/g, '').matchAll(/^#{1,6}\s+(.+?)\s*$/gm)].map((m) => m[1]);
for (const f of readdirSync(learnDir).filter((x) => x.endsWith('.md')).sort()) {
  const file = `learn/${f}`;
  const id = f.replace(/\.md$/, '');
  learnIds.add(id);
  if (!ids.has(id)) warn(file, `対応するエントリがまだありません（src/content/entries/${id}.md）。エントリ追加まで表示されません`);
  const raw = readFileSync(join(learnDir, f), 'utf8');
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) { err(file, 'フロントマター（--- で囲んだ YAML）が見つかりません'); continue; }
  let fm;
  try { fm = yamlLoad(m[1]) ?? {}; } catch (x) { err(file, `YAML の構文エラー: ${x.message}`); continue; }
  const r = learnSchema.safeParse(fm);
  if (!r.success) for (const issue of r.error.issues) err(file, `スキーマ違反 ${issue.path.join('.') || '(root)'}: ${issue.message}`);
  const body = m[2];
  if (!body.trim()) err(file, '本文がありません');
  const hs = headingTexts(body);
  if (/^##\s/m.test(body.replace(/```[\s\S]*?```/g, ''))) err(file, '見出しは ### から始めてください（## はページの区切りに使います）');
  if (/```\s*\n/.test(body.replace(/```\w[\w+-]*\n[\s\S]*?```/g, ''))) warn(file, 'コードブロックに言語名がありません（```python など）');
  // 同じページのチートシートと見出しが重なると、ページ内リンクの ID が衝突する
  const entry = parsed.find((e) => e.id === id);
  if (entry) {
    const cheat = new Set(headingTexts(entry.body));
    for (const h of hs) if (cheat.has(h)) err(file, `見出し「${h}」がチートシートの見出しと同じです（ページ内リンクが衝突します）`);
  }
  const dup = hs.filter((h, i) => hs.indexOf(h) !== i);
  if (dup.length) err(file, `見出しが重複しています: ${[...new Set(dup)].join(', ')}`);
}
const noLearn = parsed.filter((e) => e.d.category.main === 'languages' && e.d.category.sub === 'language' && !learnIds.has(e.id)).map((e) => e.id);
if (noLearn.length) warnings.push(`学習ガイドがない言語 ${noLearn.length} 件: ${noLearn.join(', ')}`);

// 学習ガイドの続き（その言語ならではの書き方・実装例・ライブラリ）。書き方は docs/learn.md
const moreDir = join(root, 'src/content/learn-more');
const moreIds = new Set();
const knownLang = (l) => l === 'text' || Object.hasOwn(bundledLanguages, l);
for (const f of readdirSync(moreDir).filter((x) => x.endsWith('.md')).sort()) {
  const file = `learn-more/${f}`;
  const id = f.replace(/\.md$/, '');
  moreIds.add(id);
  if (!learnIds.has(id)) err(file, `対応する学習ガイドがありません（src/content/learn/${id}.md）`);
  const m = readFileSync(join(moreDir, f), 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) { err(file, 'フロントマター（--- で囲んだ YAML）が見つかりません'); continue; }
  let fm;
  try { fm = yamlLoad(m[1]) ?? {}; } catch (x) { err(file, `YAML の構文エラー: ${x.message}`); continue; }
  const r = learnMoreSchema.safeParse(fm);
  if (!r.success) for (const issue of r.error.issues) err(file, `スキーマ違反 ${issue.path.join('.') || '(root)'}: ${issue.message}`);
  const base = learnIds.has(id) ? headingTexts(readFileSync(join(learnDir, f), 'utf8')) : [];
  const otherHeadings = new Set([...base, ...headingTexts(parsed.find((e) => e.id === id)?.body ?? '')]);
  for (const msg of checkLearnMore(m[2], { can: r.data?.can, entryIds: ids, knownLang, otherHeadings })) err(file, msg);
}
const noMore = [...learnIds].filter((id) => !moreIds.has(id));
if (noMore.length) warnings.push(`学習ガイドの続き（learn-more）がない言語 ${noMore.length} 件: ${noMore.join(', ')}`);

// リンク切れ
if (checkLinks) {
  const urls = [];
  for (const e of parsed) for (const u of Object.values(e.d.links)) urls.push([e.file, u]);
  const ua = 'Mozilla/5.0 (compatible; StacklasLinkCheck/1.0)';
  const check = async ([file, url]) => {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        let res = await fetch(url, { method: 'HEAD', redirect: 'follow', headers: { 'user-agent': ua }, signal: AbortSignal.timeout(15000) });
        if (res.status === 405 || res.status === 403 || res.status === 404 || res.status >= 500) {
          res = await fetch(url, { method: 'GET', redirect: 'follow', headers: { 'user-agent': ua }, signal: AbortSignal.timeout(15000) });
        }
        if (res.status === 404 || res.status === 410) return err(file, `リンク切れ (${res.status}) ${url}`);
        if (res.status >= 400) return warn(file, `リンクに到達できません (${res.status}) ${url}（ボット対策の可能性）`);
        return;
      } catch (e) {
        if (attempt === 1) return warn(file, `リンク確認に失敗 ${url}: ${e.cause?.code ?? e.message}`);
      }
    }
  };
  const queue = [...urls];
  await Promise.all(Array.from({ length: 8 }, async () => { while (queue.length) await check(queue.shift()); }));
  console.log(`リンク ${urls.length} 件を確認しました`);
}

for (const w of warnings) console.log(`⚠ ${w}`);
for (const e of errors) console.log(`✖ ${e}`);
console.log(`\n${entries.length} エントリ: エラー ${errors.length} 件 / 警告 ${warnings.length} 件`);
if (process.env.GITHUB_STEP_SUMMARY) {
  const { appendFileSync } = await import('node:fs');
  appendFileSync(process.env.GITHUB_STEP_SUMMARY,
    `### データ検証\n\n${entries.length} エントリ: エラー ${errors.length} 件 / 警告 ${warnings.length} 件\n\n` +
    [...errors.map((e) => `- ✖ ${e}`), ...warnings.map((w) => `- ⚠ ${w}`)].join('\n') + '\n');
}
process.exit(errors.length ? 1 : 0);
