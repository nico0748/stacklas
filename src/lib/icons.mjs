// アイコン解決（Astro のビルドと scripts/validate.mjs の両方から使う）
// エントリの icon フィールド:
//   devicon:<dir>/<file>.svg  … devicon パッケージのカラーロゴ
//   si:<slug>                 … Simple Icons（ブランドカラーで塗る）
//   file:<filename>           … public/icons/<filename>
// 省略時は public/icons/<id>.png|svg|webp を自動検出し、無ければ頭文字アイコン。
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
// パスは呼び出し時の cwd（プロジェクトルート）基準で解決する
const p = (...xs) => join(process.cwd(), ...xs);
const deviconPath = (f) => p('node_modules/devicon/icons', f);
const siPath = (slug) => p('node_modules/simple-icons/icons', `${slug}.svg`);
const publicIcon = (f) => p('public/icons', f);

let siHex = null;
const siColor = (slug) => {
  if (!siHex) {
    const data = JSON.parse(readFileSync(p('node_modules/simple-icons/data/simple-icons.json'), 'utf8'));
    siHex = new Map(data.map((i) => [i.slug, i.hex]));
  }
  return siHex.get(slug);
};

export const iconPattern = /^(devicon:[\w.-]+\/[\w.-]+\.svg|si:[a-z0-9]+|file:[\w.-]+\.(svg|png|webp))$/;

/** icon フィールドの参照先が存在するか。問題があればメッセージを返す */
export function checkIconRef(ref) {
  if (!iconPattern.test(ref)) return `icon の形式が不正です: ${ref}`;
  const [kind, value] = [ref.slice(0, ref.indexOf(':')), ref.slice(ref.indexOf(':') + 1)];
  if (kind === 'devicon' && !existsSync(deviconPath(value))) return `devicon に ${value} がありません`;
  if (kind === 'si' && !existsSync(siPath(value))) return `Simple Icons に ${value} がありません`;
  if (kind === 'file' && !existsSync(publicIcon(value))) return `public/icons/${value} がありません`;
  return null;
}

const exts = ['svg', 'png', 'webp'];
/**
 * @returns {{ kind: 'devicon'|'si'|'file'|'auto'|'monogram', value: string }}
 *   file/auto の value は public/icons 内のファイル名
 */
export function resolveIcon(id, icon) {
  if (icon) {
    const i = icon.indexOf(':');
    return { kind: icon.slice(0, i), value: icon.slice(i + 1) };
  }
  for (const ext of exts) {
    if (existsSync(publicIcon(`${id}.${ext}`))) return { kind: 'auto', value: `${id}.${ext}` };
  }
  return { kind: 'monogram', value: id };
}

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** 頭文字（英数字1〜2文字） */
export function initials(name) {
  const words = name.replace(/[^\p{L}\p{N}\s.+#-]/gu, ' ').split(/[\s.-]+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  const w = words[0] ?? name;
  return (w.length > 1 ? w[0].toUpperCase() + w[1].toLowerCase() : w.toUpperCase()).slice(0, 2);
}

/** devicon / si / monogram の SVG 文字列を生成する */
export function buildSvg(kind, value, { name, color }) {
  if (kind === 'devicon') return readFileSync(deviconPath(value), 'utf8');
  if (kind === 'si') {
    const svg = readFileSync(siPath(value), 'utf8');
    const hex = siColor(value) ?? '333333';
    return svg.replace('<svg ', `<svg fill="#${hex}" `);
  }
  // monogram
  const text = esc(initials(name));
  const size = text.length > 1 ? 30 : 36;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${color}"/><text x="32" y="33" text-anchor="middle" dominant-baseline="central" font-family="system-ui,-apple-system,'Segoe UI',sans-serif" font-size="${size}" font-weight="700" fill="#fff">${text}</text></svg>`;
}
