// バージョン文字列の正規化と比較。画面（My Stack）と scripts/update-meta.mjs で共用する。

const PRE = /(?:^|[^a-z])(?:alpha|beta|rc|pre|preview|dev|canary|nightly|snapshot|insiders?)(?![a-z])/i;
const PRE_SHORT = /^(?:a|b|rc|\.dev)\d/i; // PyPI の 1.0b2 / 2.0.dev1

/** 製品名などの接頭辞（docker-v / maven- / swift- …）と、安定版を示すだけの接尾辞を外す */
export function normalizeVersion(raw) {
  let v = String(raw ?? '').trim();
  v = v.replace(/^.*[/@](?=v?\d)/i, ''); // pmd_releases/7.30.0, pkg@1.2.3
  v = v.replace(/^[a-z][a-z0-9 ]*?[-_ .]*v?(?=\d+[._-]\d)/i, '');
  v = v.replace(/^[a-z]+(?:[-_ ][a-z]+)*[-_ ]v?(?=\d+[._-]\d)/i, ''); // helm-chart-3.0.0
  return v.replace(/[-_.](?:release|build|final|ga|rtm|stable)$/i, '');
}

function parse(raw) {
  const v = normalizeVersion(raw);
  const m = /^v?(\d+(?:[._]\d+)*)(.*)$/i.exec(v);
  if (!m) return { text: v, nums: null, pre: PRE.test(v), rest: '' };
  const nums = m[1].split(/[._]/).map(Number);
  let rest = m[2];
  const pre = PRE.test(rest) || PRE_SHORT.test(rest);
  const build = !pre && /^-(\d+)$/.exec(rest); // 2026.12.0-353 のような連番
  if (build) { nums.push(Number(build[1])); rest = ''; }
  return { text: v, nums, pre, rest };
}
const cmpNums = (a, b) => {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0);
    if (d) return { sign: Math.sign(d), at: i };
  }
  return { sign: 0, at: -1 };
};

export const isPrerelease = (v) => parse(v).pre;

/** a と b の新旧。数字として比べられないときは null */
export function compareVersions(a, b) {
  const x = parse(a), y = parse(b);
  if (!x.nums || !y.nums) return null;
  const { sign } = cmpNums(x.nums, y.nums);
  if (sign) return sign;
  if (x.pre !== y.pre) return x.pre ? -1 : 1;
  return x.rest === y.rest ? 0 : x.rest.localeCompare(y.rest, 'en', { numeric: true }) < 0 ? -1 : 1;
}

/**
 * 前回確認した版 seen から現在の版 now への変化。
 *   none    … 変化なし、または知らせる必要がない（後退・安定版からプレリリース）
 *   rebase  … 知らせずに基準だけ now へ移す（プレリリースから番号の低い安定版へ直ったとき）
 *   major / minor / patch / date（日付版） / text（数字で比べられない表記の変化）
 */
export function diffVersion(seen, now, scheme) {
  if (!seen || !now) return 'none';
  const a = parse(seen), b = parse(now);
  if (a.text === b.text) return 'none';
  if (!a.nums || !b.nums) return 'text';
  if (b.pre && !a.pre) return 'none';
  const c = compareVersions(now, seen);
  if (c === 0) return 'none';
  if (c < 0) return a.pre && !b.pre ? 'rebase' : 'none';
  if (scheme === 'calver' || b.nums[0] >= 2000) return 'date';
  const { at } = cmpNums(b.nums, a.nums);
  return at === 0 ? 'major' : at === 1 ? 'minor' : 'patch';
}

/** 自動取得した版を採用してよいか。取り違え（プレリリース・旧系列の保守版）なら前回値を残す */
export function shouldAdopt(prev, next) {
  if (!prev) return true;
  const c = compareVersions(next, prev);
  if (c === null) return true;
  const a = parse(prev), b = parse(next);
  if (a.pre && !b.pre) return true;
  if (b.pre && !a.pre) return false;
  return c >= 0;
}

/** 安定版のタグのうち最も新しいもの。pattern に丸括弧があれば、その部分を版として使う */
export function latestTag(tags, pattern) {
  const re = new RegExp(pattern);
  let best = null;
  for (const tag of tags) {
    const m = re.exec(tag);
    if (!m) continue;
    const version = normalizeVersion(m[1] ?? m[0]);
    if (isPrerelease(version)) continue;
    if (!best || compareVersions(version, best.version) > 0) best = { tag, version };
  }
  return best;
}
