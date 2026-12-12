// 構成例のレイアウト計算（ビルド時に ELK で自動配置し、SVG 描画用のモデルを返す）
import ELK from 'elkjs/lib/elk.bundled.js';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { nodeKinds, parseEdges } from './architecture.mjs';

const elk = new ELK();

// --- 文字幅の見積もり（フォントを読まずにレイアウトするため） ---
const isWide = (ch) => /[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦　-〿]/.test(ch);
export function textWidth(s, size) {
  let w = 0;
  for (const ch of s) {
    if (isWide(ch)) w += size;
    else if (/[A-Z]/.test(ch)) w += size * 0.66;
    else if (/[mwMW@]/.test(ch)) w += size * 0.82;
    else if (/[ilj.,:;'!|]/.test(ch)) w += size * 0.3;
    else if (ch === ' ') w += size * 0.3;
    else w += size * 0.56;
  }
  return Math.ceil(w);
}

export const DIM = {
  label: 13.5, note: 11, edge: 11, group: 11.5,
  icon: 26, padX: 12, gap: 10, h: 48, hNote: 58, groupTop: 30,
};

const lucideCache = new Map();
/** Lucide アイコンの中身（<path> など）を返す */
export function lucideInner(kind) {
  const name = nodeKinds[kind] ?? 'box';
  if (!lucideCache.has(name)) {
    const svg = readFileSync(join(process.cwd(), 'node_modules/lucide-static/icons', `${name}.svg`), 'utf8');
    lucideCache.set(name, svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim());
  }
  return lucideCache.get(name);
}

/**
 * @param {any} ex 構成例（スキーマ適用済み）
 * @param {(ref: string) => { label: string, icon: string, href: string, cat: string } | null} resolve
 * @param {{ direction?: 'right'|'down', focus?: string }} opts
 */
export async function layoutExample(ex, resolve, opts = {}) {
  const direction = opts.direction ?? ex.direction;
  const nodes = ex.nodes.map((n) => {
    const r = n.ref ? resolve(n.ref) : null;
    const label = n.label ?? r?.label ?? n.id;
    const note = n.note ?? null;
    const w = DIM.padX * 2 + DIM.icon + DIM.gap + Math.max(textWidth(label, DIM.label), note ? textWidth(note, DIM.note) : 0);
    const h = note ? DIM.hNote : DIM.h;
    return {
      id: n.id, label, note, ref: n.ref ?? null, group: n.group ?? null,
      href: r?.href ?? null, cat: r?.cat ?? null,
      icon: n.icon ? { type: 'img', src: n.icon } : r ? { type: 'img', src: r.icon } : { type: 'lucide', kind: n.kind ?? 'service' },
      focus: !!(opts.focus && n.ref === opts.focus),
      w: Math.max(w, 96), h,
    };
  });
  const edges = parseEdges(ex.edges).filter((e) => !e.error).map((e, i) => ({ ...e, id: `e${i}` }));

  // ELK の入れ子グラフを組み立てる
  const elkNode = (n) => ({ id: n.id, width: n.w, height: n.h });
  const groupMap = new Map(ex.groups.map((g) => [g.id, { ...g, children: [] }]));
  const roots = [];
  for (const g of groupMap.values()) (g.group ? groupMap.get(g.group).children : roots).push({ g });
  for (const n of nodes) (n.group ? groupMap.get(n.group).children : roots).push({ n });
  const build = (item) => {
    if (item.n) return elkNode(item.n);
    const g = item.g;
    const labelW = textWidth(g.label, DIM.group) + 24;
    return {
      id: `g:${g.id}`,
      layoutOptions: {
        // 縦向きの図はエッジが上から入るので、グループ名は下側に置く
        'elk.padding': direction === 'down' ? `[top=16,left=16,bottom=${DIM.groupTop},right=16]` : `[top=${DIM.groupTop},left=16,bottom=16,right=16]`,
        'elk.nodeSize.constraints': 'MINIMUM_SIZE',
        'elk.nodeSize.minimum': `(${labelW},60)`,
      },
      children: g.children.map(build),
    };
  };
  const graph = {
    id: 'root',
    layoutOptions: {
      'elk.algorithm': 'layered',
      'elk.direction': direction === 'down' ? 'DOWN' : 'RIGHT',
      'elk.hierarchyHandling': 'INCLUDE_CHILDREN',
      'elk.edgeRouting': 'ORTHOGONAL',
      'elk.spacing.nodeNode': '22',
      'elk.layered.spacing.nodeNodeBetweenLayers': '44',
      'elk.spacing.edgeNode': '16',
      'elk.spacing.edgeEdge': '10',
      'elk.spacing.edgeLabel': '4',
      'elk.layered.spacing.edgeNodeBetweenLayers': '18',
      'elk.layered.nodePlacement.strategy': 'NETWORK_SIMPLEX',
      'elk.layered.crossingMinimization.semiInteractive': 'false',
      'elk.edgeLabels.inline': 'true',
      'elk.padding': '[top=8,left=8,bottom=8,right=8]',
      'org.eclipse.elk.json.shapeCoords': 'ROOT',
      'org.eclipse.elk.json.edgeCoords': 'ROOT',
    },
    children: roots.map(build),
    edges: edges.map((e) => ({
      id: e.id,
      sources: [e.from],
      targets: [e.to],
      labels: e.label
        ? [{ id: `${e.id}l`, text: e.label, width: textWidth(e.label, DIM.edge) + 12, height: 18 }]
        : [],
    })),
  };

  const out = await elk.layout(graph);

  const pos = new Map();
  const groupsOut = [];
  const walk = (n, depth) => {
    for (const c of n.children ?? []) {
      if (c.id.startsWith('g:')) {
        const g = groupMap.get(c.id.slice(2));
        groupsOut.push({ id: g.id, label: g.label, x: c.x, y: c.y, w: c.width, h: c.height, depth, labelBottom: direction === 'down' });
        walk(c, depth + 1);
      } else pos.set(c.id, c);
    }
  };
  walk(out, 0);

  const edgesOut = (out.edges ?? []).map((oe) => {
    const e = edges.find((x) => x.id === oe.id);
    const s = oe.sections?.[0];
    const pts = s ? [s.startPoint, ...(s.bendPoints ?? []), s.endPoint] : [];
    const lab = oe.labels?.[0];
    return {
      ...e,
      points: pts,
      labelBox: lab ? { x: lab.x, y: lab.y, w: lab.width, h: lab.height } : null,
    };
  });

  return {
    width: Math.ceil(out.width),
    height: Math.ceil(out.height),
    direction,
    nodes: nodes.map((n) => ({ ...n, x: pos.get(n.id)?.x ?? 0, y: pos.get(n.id)?.y ?? 0 })),
    groups: groupsOut,
    edges: edgesOut,
  };
}

/** 角を丸めた直交折れ線のパス */
export function roundedPath(pts, r = 8) {
  if (pts.length < 2) return '';
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
    const l1 = Math.hypot(b.x - a.x, b.y - a.y);
    const l2 = Math.hypot(c.x - b.x, c.y - b.y);
    const rr = Math.min(r, l1 / 2, l2 / 2);
    const p1 = { x: b.x + ((a.x - b.x) / l1) * rr, y: b.y + ((a.y - b.y) / l1) * rr };
    const p2 = { x: b.x + ((c.x - b.x) / l2) * rr, y: b.y + ((c.y - b.y) / l2) * rr };
    d += ` L${p1.x},${p1.y} Q${b.x},${b.y} ${p2.x},${p2.y}`;
  }
  const last = pts[pts.length - 1];
  return `${d} L${last.x},${last.y}`;
}

const escXml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/**
 * レイアウト結果を SVG 文字列にする。色はすべて CSS 変数（--arch-*）で、テーマに追従する。
 * @param {Awaited<ReturnType<typeof layoutExample>>} m
 * @param {{ uid: string, title: string, desc?: string }} o
 */
export function renderSvg(m, o) {
  const u = o.uid;
  const P = 2; // 線が切れないよう外側に余白
  const W = m.width + P * 2;
  const H = m.height + P * 2;
  const parts = [];
  parts.push(
    `<svg class="arch-svg" xmlns="http://www.w3.org/2000/svg" viewBox="${-P} ${-P} ${W} ${H}" width="${W}" height="${H}" role="group" aria-labelledby="${u}-t" data-dir="${m.direction}">`,
    `<title id="${u}-t">${escXml(o.title)}</title>`,
    `<defs><marker id="${u}-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="arch-ah" d="M1,1.5 L9,5 L1,8.5 Z"/></marker>`,
    `<marker id="${u}-ahh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="arch-ah arch-ah-hi" d="M1,1.5 L9,5 L1,8.5 Z"/></marker></defs>`,
  );
  // グループ（外側から）
  for (const g of [...m.groups].sort((a, b) => a.depth - b.depth)) {
    parts.push(
      `<g class="arch-group" data-depth="${g.depth}"><rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="14"/>`,
      `<text x="${g.x + 14}" y="${g.labelBottom ? g.y + g.h - 15 : g.y + 19}">${escXml(g.label)}</text></g>`,
    );
  }
  // エッジ
  for (const e of m.edges) {
    if (!e.points.length) continue;
    const d = roundedPath(e.points);
    parts.push(
      `<g class="arch-edge${e.dashed ? ' is-dashed' : ''}" data-from="${e.from}" data-to="${e.to}">`,
      `<path d="${d}" marker-end="url(#${u}-ah)"${e.both ? ` marker-start="url(#${u}-ah)"` : ''} data-m="${u}"/>`,
    );
    if (e.labelBox) {
      const b = e.labelBox;
      parts.push(
        `<rect class="arch-elabel-bg" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="5"/>`,
        `<text class="arch-elabel" x="${b.x + b.w / 2}" y="${b.y + b.h / 2 + 0.5}">${escXml(e.label)}</text>`,
      );
    }
    parts.push('</g>');
  }
  // ノード
  for (const n of m.nodes) {
    const ix = n.x + DIM.padX;
    const iy = n.y + (n.h - DIM.icon) / 2;
    const tx = ix + DIM.icon + DIM.gap;
    const open = n.href
      ? `<a class="arch-node${n.focus ? ' is-focus' : ''}" href="${escXml(n.href)}" data-node="${n.id}" aria-label="${escXml(n.label + (n.note ? `（${n.note}）` : ''))}"${n.cat ? ` data-cat="${n.cat}"` : ''}>`
      : `<g class="arch-node is-generic" data-node="${n.id}" role="img" aria-label="${escXml(n.label + (n.note ? `（${n.note}）` : ''))}">`;
    parts.push(open, `<rect class="arch-box" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="11"/>`);
    if (n.icon.type === 'img') {
      parts.push(
        `<rect class="arch-tile" x="${ix}" y="${iy}" width="${DIM.icon}" height="${DIM.icon}" rx="7"/>`,
        `<image href="${escXml(n.icon.src)}" x="${ix + 4}" y="${iy + 4}" width="${DIM.icon - 8}" height="${DIM.icon - 8}" preserveAspectRatio="xMidYMid meet"/>`,
      );
    } else {
      parts.push(
        `<rect class="arch-tile is-kind" x="${ix}" y="${iy}" width="${DIM.icon}" height="${DIM.icon}" rx="7"/>`,
        `<svg class="arch-lucide" x="${ix + 5}" y="${iy + 5}" width="${DIM.icon - 10}" height="${DIM.icon - 10}" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${lucideInner(n.icon.kind)}</svg>`,
      );
    }
    const cy = n.y + n.h / 2;
    if (n.note) {
      parts.push(
        `<text class="arch-label" x="${tx}" y="${cy - 6}">${escXml(n.label)}</text>`,
        `<text class="arch-note" x="${tx}" y="${cy + 11}">${escXml(n.note)}</text>`,
      );
    } else {
      parts.push(`<text class="arch-label" x="${tx}" y="${cy + 1}">${escXml(n.label)}</text>`);
    }
    parts.push(n.href ? '</a>' : '</g>');
  }
  parts.push('</svg>');
  return parts.join('');
}
