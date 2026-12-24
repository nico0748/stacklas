// My Stack（使っているツールの登録）。この端末の localStorage にだけ保存する。要件: docs/requirements/my-stack.md
import { diffVersion, normalizeVersion } from './version.mjs';

export type StackItem = {
  id: string;
  name: string;
  icon: string;
  addedAt: string;
  /** 最後に確認した版。null は基準がまだ無い状態（次に版データを読んだときに入る） */
  seen: string | null;
};
export type Level = 'major' | 'minor' | 'patch' | 'date' | 'text';
/** /tools.json の 1 件 */
export type Tool = {
  n: string; // 表示名
  a?: string[]; // 別名
  i: string; // アイコン
  c: string; // 分類（中カテゴリの表示名）
  v?: string; // 版
  d?: string; // リリース日
  u?: string; // リリース情報の URL
  r?: 1; // u がリリースノートの一覧なら 1
  l?: string; // リポジトリの最終更新
  s?: 'calver';
};
export type ToolData = { generatedAt: string | null; tools: Record<string, Tool> };
export type Update = { item: StackItem; tool: Tool; from: string; to: string; level: Level };

export const STACK_KEY = 'stacklas:stack';
export const BROKEN_KEY = 'stacklas:stack:broken';
export const STACK_EVENT = 'stacklas:stack';
const PINS_KEY = 'stacklas:pins'; // 旧「ピン留め」
const VERSION = 1;

const str = (v: unknown): v is string => typeof v === 'string' && v !== '';
function cleanItem(i: any): StackItem | null {
  if (!str(i?.id) || !/^[a-z0-9][a-z0-9-]*$/.test(i.id)) return null;
  return {
    id: i.id,
    name: str(i.name) ? i.name : i.id,
    icon: str(i.icon) && i.icon.startsWith('/') && !i.icon.startsWith('//') ? i.icon : '',
    addedAt: str(i.addedAt) ? i.addedAt : new Date().toISOString(),
    seen: str(i.seen) ? i.seen : null,
  };
}
const uniq = (items: (StackItem | null)[]) => {
  const m = new Map<string, StackItem>();
  for (const i of items) if (i && !m.has(i.id)) m.set(i.id, i);
  return [...m.values()];
};

export function writeStack(items: StackItem[]): boolean {
  let ok = true;
  try {
    localStorage.setItem(STACK_KEY, JSON.stringify({ v: VERSION, items }));
  } catch {
    ok = false;
  }
  if (typeof document !== 'undefined') document.dispatchEvent(new CustomEvent(STACK_EVENT));
  return ok;
}

export function readStack(): StackItem[] {
  let raw: string | null;
  try { raw = localStorage.getItem(STACK_KEY); } catch { return []; }
  if (raw === null) return migratePins();
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data?.items)) throw new Error('items がない');
    return uniq(data.items.map(cleanItem));
  } catch {
    // 読めないデータは控えを残し、空から始める（旧ピン留めを復活させない）
    try {
      localStorage.setItem(BROKEN_KEY, raw);
      localStorage.setItem(STACK_KEY, JSON.stringify({ v: VERSION, items: [] }));
    } catch { /* 保存できない環境 */ }
    return [];
  }
}
/** 旧「ピン留め」を一度だけ引き継ぐ。pins は消さず、以後は読まない */
function migratePins(): StackItem[] {
  try {
    const pins = JSON.parse(localStorage.getItem(PINS_KEY) ?? 'null');
    if (!Array.isArray(pins)) return [];
    const items = uniq(pins.map(cleanItem));
    localStorage.setItem(STACK_KEY, JSON.stringify({ v: VERSION, items }));
    return items;
  } catch {
    return [];
  }
}

export const inStack = (id: string) => readStack().some((i) => i.id === id);
export function addToStack(item: { id: string; name: string; icon: string; version?: string }): boolean {
  const items = readStack();
  if (items.some((i) => i.id === item.id)) return true;
  // 登録した時点で見えていた版を基準にする（一覧を開く前に出た更新を取りこぼさない）
  return writeStack([...items, {
    id: item.id, name: item.name, icon: item.icon, addedAt: new Date().toISOString(),
    seen: item.version ? normalizeVersion(item.version) : null,
  }]);
}
export const removeFromStack = (id: string) => writeStack(readStack().filter((i) => i.id !== id));

/**
 * 版データと照らし合わせる。
 * settled は、基準が無いものと誤った版から直ったものの基準を入れた一覧（変化がなければ元の items のまま）
 */
export function checkUpdates(items: StackItem[], data: ToolData): { updates: Update[]; settled: StackItem[] } {
  const updates: Update[] = [];
  let changed = false;
  const settled = items.map((item) => {
    const tool = data.tools[item.id];
    if (!tool?.v) return item;
    const level = item.seen === null ? 'rebase' : diffVersion(item.seen, tool.v, tool.s);
    if (level === 'none') return item;
    if (level === 'rebase') {
      changed = true;
      return { ...item, seen: tool.v };
    }
    updates.push({ item, tool, from: item.seen!, to: tool.v, level: level as Level });
    return item;
  });
  const order: Level[] = ['major', 'minor', 'date', 'text', 'patch'];
  updates.sort((a, b) => order.indexOf(a.level) - order.indexOf(b.level) || (b.tool.d ?? '').localeCompare(a.tool.d ?? ''));
  return { updates, settled: changed ? settled : items };
}

/** 指定した ID の基準を現在の版へ進める */
export const markSeen = (items: StackItem[], data: ToolData, ids: string[]) =>
  items.map((i) => (ids.includes(i.id) && data.tools[i.id]?.v ? { ...i, seen: data.tools[i.id].v! } : i));

// --- 書き出し・読み込み ---
export const exportStack = (items: StackItem[]) =>
  JSON.stringify({ stacklas: 1, tools: items.map((i) => (i.seen ? { id: i.id, seen: i.seen } : { id: i.id })) });

/** 書き出した文字列を今の登録に足す。重複は手元を残す。読めなければ null */
export function importStack(text: string, items: StackItem[], data: ToolData) {
  let list: { id?: unknown; seen?: unknown }[];
  try {
    const v = JSON.parse(text.trim());
    if (v?.stacklas !== 1 || !Array.isArray(v.tools)) return null;
    list = v.tools;
  } catch {
    return null;
  }
  const have = new Set(items.map((i) => i.id));
  const added: StackItem[] = [];
  let dup = 0;
  let unknown = 0;
  for (const t of list) {
    const id = str(t?.id) ? t.id : '';
    const tool = Object.hasOwn(data.tools, id) ? data.tools[id] : undefined;
    if (!tool) { unknown++; continue; }
    if (have.has(id)) { dup++; continue; }
    have.add(id);
    added.push({ id, name: tool.n, icon: tool.i, addedAt: new Date().toISOString(), seen: str(t.seen) ? t.seen : null });
  }
  return { items: [...items, ...added], added: added.length, dup, unknown };
}
