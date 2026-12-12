// 構成例の読み込み・描画（ビルド時）
import { getCollection } from 'astro:content';
import { getEntries, displayName, iconOf, href, type Entry } from './data';
import { layoutExample, renderSvg } from './diagram.mjs';

export type Example = {
  owner: string; // ファイル名 = 主役のエントリ ID
  id: string;
  title: string;
  summary: string;
  direction: 'right' | 'down';
  nodes: { id: string; ref?: string; label?: string; kind?: string; icon?: string; note?: string; group?: string }[];
  groups: { id: string; label: string; group?: string }[];
  edges: (string | Record<string, string>)[];
  points: string[];
};

let cache: Example[] | null = null;
export async function getExamples(): Promise<Example[]> {
  if (!cache) {
    const files = await getCollection('architectures');
    cache = files
      .sort((a, b) => a.id.localeCompare(b.id))
      .flatMap((f) => f.data.examples.map((ex) => ({ ...(ex as Omit<Example, 'owner'>), owner: f.id })));
  }
  return cache;
}

export const exampleAnchor = (ex: Example) => `arch-${ex.id}`;
export const exampleUrl = (ex: Example) => href(`/entries/${ex.owner}/#${exampleAnchor(ex)}`);

/** そのツールが主役の構成例と、ほかのツールの構成例のうちそのツールが登場するもの */
export async function examplesFor(id: string) {
  const all = await getExamples();
  return {
    own: all.filter((x) => x.owner === id),
    featured: all.filter((x) => x.owner !== id && x.nodes.some((n) => n.ref === id)),
  };
}

/** ノードに使われているエントリ外のアイコン参照（si:/devicon:）→ 生成 SVG のファイル名 */
export const nodeIconFile = (ref: string) => ref.replace(/[:/]/g, '--').replace(/\.svg$/, '') + '.svg';
export const nodeIconSrc = (ref: string) =>
  ref.startsWith('file:') ? href(`/icons/${ref.slice(5)}`) : href(`/icons/node/${nodeIconFile(ref)}`);

let byId: Map<string, Entry> | null = null;
async function resolver() {
  if (!byId) byId = new Map((await getEntries()).map((e) => [e.id, e]));
  return (ref: string) => {
    const e = byId!.get(ref);
    if (!e) return null;
    return { label: displayName(e), icon: iconOf(e).src, href: href(`/entries/${e.id}/`), cat: e.data.category.main };
  };
}

export type Rendered = { wide: string; narrow: string | null; width: number; narrowWidth: number | null; nodes: number };
const renderCache = new Map<string, Rendered>();

/** 図を SVG にする。横向きの図は狭い画面用に縦向きも作る */
export async function renderExample(ex: Example, focus?: string, uidPrefix = ''): Promise<Rendered> {
  const key = `${ex.owner}/${ex.id}/${focus ?? ''}/${uidPrefix}`;
  const hit = renderCache.get(key);
  if (hit) return hit;
  const resolveEntry = await resolver();
  const fixIcons = { ...ex, nodes: ex.nodes.map((n) => (n.icon ? { ...n, icon: nodeIconSrc(n.icon) } : n)) };
  const uid = `${uidPrefix}${ex.owner}-${ex.id}`;
  // 広い画面用と狭い画面用の 2 種類を作る。
  // - 横向きの図: 狭い画面では縦向きにする（縦向きの方が細い場合だけ）
  // - 縦向きの図: とても縦長で、横向きでも収まるなら、広い画面では横向きにする
  const right = await layoutExample(fixIcons, resolveEntry, { focus, direction: 'right' });
  const down = await layoutExample(fixIcons, resolveEntry, { focus, direction: 'down' });
  let w = ex.direction === 'right' ? right : down;
  let n: typeof right | null = ex.direction === 'right' ? down : null;
  if (ex.direction === 'down' && down.height > down.width * 2.2 && right.width <= 1150 && right.height < down.height) {
    w = right;
    n = down;
  }
  if (n && n.width >= w.width) n = null;
  const wide = renderSvg(w, { uid: `${uid}-w`, title: ex.title });
  const narrow = n ? renderSvg(n, { uid: `${uid}-n`, title: ex.title }) : null;
  const out = { wide, narrow, width: w.width, narrowWidth: n?.width ?? null, nodes: ex.nodes.length };
  renderCache.set(key, out);
  return out;
}
