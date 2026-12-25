// 最初の表示では先頭だけを HTML に入れ、残りは /parts/ 以下の断片として書き出す（src/scripts/parts.ts が読み込む）
import { getEntries, displayName, getMeta, href, type Entry } from './data';
import { getExamples, type Example } from './arch';

/** 最初から見せる件数（トップと構成例はカテゴリごと、詳細ページは「ほかの構成例での登場」） */
export const HOME_PREVIEW = 6;
export const ARCH_PREVIEW = 8;
export const FEATURED_PREVIEW = 8;

/** 一覧 1 つの高さの見積もり（1〜3 列のときの行数と、下のボタンの分）。画面の外にある間、CSS がこの高さを仮に使う */
export const sizeHint = (n: number, preview: number) => {
  const shown = Math.min(n, preview);
  return `--r1:${shown};--r2:${Math.ceil(shown / 2)};--r3:${Math.ceil(shown / 3)};--more:${n > preview ? 56 : 0}px`;
};

export const partUrl = (kind: 'home' | 'architectures' | 'featured', id: string) => href(`/parts/${kind}/${id}/`);

/** スター数が取れていない環境（メタ情報未取得）では名前順にする */
export const hasStars = (entries: Entry[]) => entries.some((e) => getMeta(e.id).stars?.value != null);

/** トップの一覧の、カテゴリごとの既定の並び */
export async function homeList(cat: string) {
  const entries = await getEntries();
  const byStars = hasStars(entries);
  const stars = (id: string) => (byStars ? getMeta(id).stars?.value ?? -1 : 0);
  return entries
    .filter((e) => e.data.category.main === cat)
    .sort((a, b) => stars(b.id) - stars(a.id) || displayName(a).localeCompare(displayName(b), 'ja'));
}

/** 構成例の一覧の、カテゴリごとの並び */
export async function archList(cat: string) {
  const byId = new Map((await getEntries()).map((e) => [e.id, e]));
  const name = (x: Example) => displayName(byId.get(x.owner)!);
  return (await getExamples())
    .filter((x) => byId.get(x.owner)?.data.category.main === cat)
    .sort((a, b) => name(a).localeCompare(name(b), 'ja'));
}
