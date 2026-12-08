#!/usr/bin/env node
// メタ情報の自動更新（F-09）
// 各エントリの sources を見て GitHub / npm / PyPI / crates.io / endoflife.date から
// 最新バージョン・リリース日・ライセンス・スター数・最終更新日を取得し src/data/meta.json に書き込む。
// 取得に失敗した項目は前回の値を残す。値ごとに取得元と取得日時を記録する。
//
//   GITHUB_TOKEN=... npm run update-meta            … 全件
//   npm run update-meta -- nmap uv                  … 指定IDのみ
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { loadEntries, metaPath } from './lib/load.mjs';

const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
const only = process.argv.slice(2).filter((a) => !a.startsWith('-'));
const now = new Date().toISOString();
const UA = 'stacklas-meta-updater (+https://github.com/nico0748/stacklas)';

const prev = existsSync(metaPath) ? JSON.parse(readFileSync(metaPath, 'utf8')) : { entries: {} };
const entries = loadEntries().filter((e) => !only.length || only.includes(e.id));
const failures = [];
let emptyEntries = 0; // 1件も取得できなかったエントリ数

async function getJson(url, headers = {}) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, { headers: { 'user-agent': UA, accept: 'application/json', ...headers }, signal: AbortSignal.timeout(20000) });
    if (res.status === 404) return null;
    if (res.ok) return res.json();
    if (res.status === 429 || res.status >= 500 || (res.status === 403 && res.headers.get('x-ratelimit-remaining') === '0')) {
      const wait = Number(res.headers.get('retry-after')) || 2 ** attempt * 2;
      await new Promise((r) => setTimeout(r, wait * 1000));
      continue;
    }
    throw new Error(`HTTP ${res.status}`);
  }
  throw new Error('リトライ上限');
}
const gh = (path) => getJson(`https://api.github.com${path}`, {
  accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28',
  ...(token ? { authorization: `Bearer ${token}` } : {}),
});

const field = (value, source, url, date) => ({ value, ...(date ? { date } : {}), source, ...(url ? { url } : {}), fetchedAt: now });
const cleanVersion = (v) => String(v).replace(/^(release-|rel\/|version-|go|v)(?=\d)/i, '').replace(/^v/i, '');
const okLicense = (l) => l && !/^(NOASSERTION|UNKNOWN|OTHER)$/i.test(l) && l.length <= 60;

const fetchers = {
  async github(repo) {
    const r = await gh(`/repos/${repo}`);
    if (!r) throw new Error('リポジトリが見つかりません');
    const out = {
      stars: field(r.stargazers_count, 'GitHub', `https://github.com/${repo}`),
      lastCommit: field(r.pushed_at, 'GitHub', `https://github.com/${repo}/commits`),
    };
    if (okLicense(r.license?.spdx_id)) out.license = field(r.license.spdx_id, 'GitHub', `https://github.com/${repo}`);
    const rel = await gh(`/repos/${repo}/releases/latest`);
    if (rel?.tag_name) out.version = field(cleanVersion(rel.tag_name), 'GitHub Releases', rel.html_url, rel.published_at);
    return out;
  },
  async npm(pkg) {
    const r = await getJson(`https://registry.npmjs.org/${pkg.replace('/', '%2F')}/latest`);
    if (!r) throw new Error('パッケージが見つかりません');
    const out = { version: field(r.version, 'npm', `https://www.npmjs.com/package/${pkg}`) };
    if (typeof r.license === 'string' && okLicense(r.license)) out.license = field(r.license, 'npm', `https://www.npmjs.com/package/${pkg}`);
    return out;
  },
  async pypi(pkg) {
    const r = await getJson(`https://pypi.org/pypi/${pkg}/json`);
    if (!r) throw new Error('パッケージが見つかりません');
    const url = `https://pypi.org/project/${pkg}/`;
    const out = { version: field(r.info.version, 'PyPI', url, r.urls?.[0]?.upload_time_iso_8601) };
    const lic = r.info.license_expression || (r.info.license && !r.info.license.includes('\n') ? r.info.license : null);
    if (okLicense(lic)) out.license = field(lic, 'PyPI', url);
    return out;
  },
  async crates(name) {
    const r = await getJson(`https://crates.io/api/v1/crates/${name}`);
    if (!r) throw new Error('クレートが見つかりません');
    const ver = r.crate.max_stable_version || r.crate.newest_version;
    const v = r.versions?.find((x) => x.num === ver);
    const url = `https://crates.io/crates/${name}`;
    const out = { version: field(ver, 'crates.io', url, v?.created_at) };
    if (okLicense(v?.license)) out.license = field(v.license, 'crates.io', url);
    return out;
  },
  async endoflife(product) {
    const r = await getJson(`https://endoflife.date/api/${product}.json`);
    if (!r?.length) throw new Error('製品が見つかりません');
    const latest = r.find((c) => c.latest) ?? r[0];
    return { version: field(String(latest.latest), 'endoflife.date', `https://endoflife.date/${product}`, latest.latestReleaseDate) };
  },
};

async function update(e) {
  const s = e.data.sources ?? {};
  const old = prev.entries?.[e.id] ?? {};
  const got = {};
  for (const kind of ['github', 'npm', 'pypi', 'crates', 'endoflife']) {
    if (!s[kind]) continue;
    try {
      got[kind] = await fetchers[kind](s[kind]);
    } catch (err) {
      failures.push(`${e.id}: ${kind}(${s[kind]}) ${err.message}`);
    }
  }
  if (Object.keys(s).some((k) => k !== 'versionFrom') && !Object.keys(got).length) emptyEntries++;
  const next = { ...old }; // 失敗した項目は前回の値を残す
  const order = s.versionFrom ? [s.versionFrom] : ['npm', 'pypi', 'crates', 'endoflife', 'github'];
  const vSrc = order.find((k) => got[k]?.version);
  if (s.versionFrom === 'none') delete next.version;
  else if (vSrc) {
    next.version = got[vSrc].version;
    // npm はリリース日を返さないので、同じバージョンの GitHub Release があればその日付を使う
    if (!next.version.date && got.github?.version?.value === next.version.value) next.version.date = got.github.version.date;
  }
  const lSrc = ['github', 'pypi', 'npm', 'crates'].find((k) => got[k]?.license);
  if (lSrc) next.license = got[lSrc].license;
  if (got.github) {
    next.stars = got.github.stars;
    next.lastCommit = got.github.lastCommit;
  }
  return [e.id, next];
}

const queue = [...entries];
const results = [];
await Promise.all(Array.from({ length: 6 }, async () => {
  while (queue.length) results.push(await update(queue.shift()));
}));

const ids = new Set(loadEntries().map((e) => e.id));
const merged = Object.fromEntries(
  Object.entries({ ...prev.entries, ...Object.fromEntries(results) })
    .filter(([id, m]) => ids.has(id) && Object.keys(m).length) // 削除されたエントリは掃除
    .sort(([a], [b]) => a.localeCompare(b)),
);
writeFileSync(metaPath, JSON.stringify({ generatedAt: now, entries: merged }, null, 2) + '\n');

const attempted = entries.filter((e) => Object.keys(e.data.sources ?? {}).some((k) => k !== 'versionFrom')).length;
console.log(`${entries.length} 件を処理（取得対象 ${attempted} 件）: 失敗 ${failures.length} 件`);
failures.forEach((f) => console.log(`  ⚠ ${f}`));
if (!token) console.log('  ※ GITHUB_TOKEN 未設定のため GitHub API は 60回/時 に制限されます');
// すべて失敗した場合のみ異常終了（ネットワーク障害など）
if (attempted > 0 && emptyEntries >= attempted) process.exit(1);
