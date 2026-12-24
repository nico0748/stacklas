// 最近見たツール（ブラウザの localStorage に保存。サーバーには送らない）
// お気に入り登録は My Stack（src/lib/stack.ts）
export type ShelfItem = { id: string; name: string; icon: string };
export const SHELF_EVENT = 'stacklas:shelf';
const KEY = 'stacklas:recent';
const RECENT_MAX = 8;

export function readRecent(): ShelfItem[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((i) => typeof i?.id === 'string' && typeof i.name === 'string' && typeof i.icon === 'string') : [];
  } catch {
    return [];
  }
}
export function addRecent(item: ShelfItem) {
  try {
    localStorage.setItem(KEY, JSON.stringify([item, ...readRecent().filter((i) => i.id !== item.id)].slice(0, RECENT_MAX)));
  } catch { /* 容量超過・保存不可の環境では何もしない */ }
  document.dispatchEvent(new CustomEvent(SHELF_EVENT));
}
