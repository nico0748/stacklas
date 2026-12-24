// ピン留めと閲覧履歴（ブラウザの localStorage に保存。サーバーには送らない）
export type ShelfItem = { id: string; name: string; icon: string };
export type ShelfName = 'pins' | 'recent';
export const SHELF_EVENT = 'stacklas:shelf';
const RECENT_MAX = 8;

export function readShelf(name: ShelfName): ShelfItem[] {
  try {
    const v = JSON.parse(localStorage.getItem(`stacklas:${name}`) ?? '[]');
    return Array.isArray(v) ? v.filter((i) => typeof i?.id === 'string' && typeof i.name === 'string' && typeof i.icon === 'string') : [];
  } catch {
    return [];
  }
}
function write(name: ShelfName, items: ShelfItem[]) {
  try { localStorage.setItem(`stacklas:${name}`, JSON.stringify(items)); } catch { /* 容量超過・保存不可の環境では何もしない */ }
  document.dispatchEvent(new CustomEvent(SHELF_EVENT));
}

export const isPinned = (id: string) => readShelf('pins').some((i) => i.id === id);
export function togglePin(item: ShelfItem) {
  const pins = readShelf('pins');
  write('pins', pins.some((i) => i.id === item.id) ? pins.filter((i) => i.id !== item.id) : [...pins, item]);
}
export function addRecent(item: ShelfItem) {
  write('recent', [item, ...readShelf('recent').filter((i) => i.id !== item.id)].slice(0, RECENT_MAX));
}
