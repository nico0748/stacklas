// /tools.json の取得（My Stack の版の確認と、ツールの追加検索に使う）
import type { ToolData } from './stack';

export async function fetchTools(url: string): Promise<ToolData | null> {
  try {
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) return null;
    const data = await res.json(); // 公衆 Wi-Fi の認証画面など、JSON でないものはここで弾かれる
    return data && typeof data.tools === 'object' && data.tools && Object.keys(data.tools).length ? data : null;
  } catch {
    return null;
  }
}

const norm = (s: string) =>
  s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/[\s・\-_.]+/g, '');

/** 名前・ID・別名で探す。完全一致、前方一致、部分一致の順 */
export function searchTools(data: ToolData, query: string, skip: Set<string>, limit = 8): string[] {
  const q = norm(query);
  if (!q) return [];
  const hits: { id: string; rank: number; len: number }[] = [];
  for (const [id, t] of Object.entries(data.tools)) {
    if (skip.has(id)) continue;
    const names = [t.n, id, ...(t.a ?? [])].map(norm);
    const rank = names.includes(q) ? 0 : names.some((n) => n.startsWith(q)) ? 1 : names.some((n) => n.includes(q)) ? 2 : -1;
    if (rank >= 0) hits.push({ id, rank, len: t.n.length });
  }
  return hits.sort((a, b) => a.rank - b.rank || a.len - b.len).slice(0, limit).map((h) => h.id);
}
