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
  const desc = ex.summary;
  const a = await layoutExample(fixIcons, resolveEntry, { focus });
  const wide = renderSvg(a, { uid: `${uid}-w`, title: ex.title, desc });
  let narrow: string | null = null;
  let narrowWidth: number | null = null;
  if (ex.direction === 'right') {
    const b = await layoutExample(fixIcons, resolveEntry, { focus, direction: 'down' });
    narrow = renderSvg(b, { uid: `${uid}-n`, title: ex.title, desc });
    narrowWidth = b.width;
  }
  const out = { wide, narrow, width: a.width, narrowWidth, nodes: ex.nodes.length };
  renderCache.set(key, out);
  return out;
}
