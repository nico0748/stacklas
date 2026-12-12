// 構成例（アーキテクチャ図）のスキーマと検証。
// データ: src/content/architectures/<エントリID>.yaml（1ファイル = そのツールの構成例いくつか）
// Astro のコンテンツコレクションと scripts/validate.mjs の両方から使う。
import { z } from 'astro/zod';
import { iconPattern } from './icons.mjs';

/**
 * 汎用ノードの種類 → Lucide アイコン名。ツール（エントリ）でない登場人物はこれで描く。
 * 追加するときはここに足すだけ（lucide-static に存在するアイコン名）。
 */
export const nodeKinds = {
  user: 'user', users: 'users', developer: 'user-round-cog', attacker: 'skull',
  browser: 'app-window', mobile: 'smartphone', desktop: 'monitor', laptop: 'laptop', terminal: 'square-terminal',
  server: 'server', api: 'webhook', service: 'box', function: 'zap', worker: 'cog', container: 'container',
  database: 'database', cache: 'database-zap', storage: 'hard-drive', bucket: 'archive', file: 'file-text', files: 'files',
  queue: 'list-ordered', stream: 'waves', event: 'bell-ring', scheduler: 'clock',
  cloud: 'cloud', cdn: 'globe', internet: 'earth', network: 'network', loadbalancer: 'split', gateway: 'door-open',
  firewall: 'brick-wall', proxy: 'arrow-left-right', vpn: 'shield', dns: 'signpost',
  repo: 'git-branch', code: 'code-xml', package: 'package', registry: 'boxes', artifact: 'package-check', build: 'hammer',
  pipeline: 'workflow', deploy: 'rocket', test: 'flask-conical', config: 'settings', secret: 'key-round', certificate: 'badge-check',
  model: 'brain', agent: 'bot', llm: 'sparkles', dataset: 'table', notebook: 'notebook-pen', chart: 'chart-line', image: 'image', camera: 'camera', document: 'file-text',
  monitor: 'activity', log: 'scroll-text', alert: 'siren', dashboard: 'layout-dashboard',
  target: 'crosshair', host: 'hard-drive', packet: 'radio', malware: 'bug', evidence: 'microscope', report: 'clipboard-list',
  device: 'cpu', iot: 'router', email: 'mail', auth: 'lock-keyhole', vault: 'vault', search: 'search',
};

const id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, 'ID は英小文字・数字・ハイフンのみ');

const node = z
  .object({
    id,
    /** Stacklas のエントリ ID。名前・アイコン・リンクはエントリから取る */
    ref: id.optional(),
    /** 表示名（ref が無いときは必須。ref があれば上書き） */
    label: z.string().min(1).optional(),
    /** 汎用ノードの種類（nodeKinds のキー） */
    kind: z.string().optional(),
    /** エントリ外の製品ロゴ（devicon:/si:/file: 形式。エントリの icon と同じ） */
    icon: z.string().regex(iconPattern, 'icon は devicon:… / si:… / file:… 形式').optional(),
    /** ノード下の小さな補足（役割など） */
    note: z.string().min(1).optional(),
    group: id.optional(),
  })
  .strict();

const group = z.object({ id, label: z.string().min(1), group: id.optional() }).strict();

// エッジ: "a -> b"、"a --> b"（点線: 非同期・任意）、"a <-> b"（双方向）。
// ラベル付きは YAML のマップで { "a -> b": ラベル }
const edge = z.union([z.string(), z.record(z.string(), z.string())]);

export const exampleSchema = z
  .object({
    id,
    title: z.string().min(1),
    summary: z.string().min(10, '構成例の説明は10文字以上'),
    direction: z.enum(['right', 'down']).default('right'),
    nodes: z.array(node).min(2),
    groups: z.array(group).default([]),
    edges: z.array(edge).min(1),
    /** 図の下に出す補足（箇条書き） */
    points: z.array(z.string().min(1)).default([]),
  })
  .strict();

export const architectureSchema = z.object({ examples: z.array(exampleSchema).min(1) }).strict();

const edgeRe = /^\s*([a-z0-9][a-z0-9-]*)\s*(<->|-->|->)\s*([a-z0-9][a-z0-9-]*)\s*$/;

/** エッジ表記を { from, to, style, label } の配列に正規化する */
export function parseEdges(edges) {
  const out = [];
  for (const e of edges) {
    const pairs = typeof e === 'string' ? [[e, undefined]] : Object.entries(e);
    for (const [expr, label] of pairs) {
      const m = expr.match(edgeRe);
      if (!m) {
        out.push({ error: `エッジの書式が不正です: "${expr}"（例: "a -> b" / "a --> b" / "a <-> b"）` });
        continue;
      }
      const [, from, op, to] = m;
      out.push({ from, to, label, dashed: op === '-->', both: op === '<->' });
    }
  }
  return out;
}

/**
 * 構成例 1 ファイルの意味的な検証。
 * @param {any} data パース済みデータ
 * @param {{ ids: Set<string>, checkIcon: (ref: string) => string | null }} ctx
 * @returns {{ errors: string[], warnings: string[] }}
 */
export function checkArchitecture(data, { ids, checkIcon }) {
  const errors = [];
  const warnings = [];
  const exIds = new Set();
  for (const ex of data.examples) {
    const at = `examples[${ex.id}]`;
    if (exIds.has(ex.id)) errors.push(`${at}: 構成例 ID が重複しています`);
    exIds.add(ex.id);
    const nodeIds = new Set();
    const groupIds = new Set(ex.groups.map((g) => g.id));
    if (groupIds.size !== ex.groups.length) errors.push(`${at}: groups の ID が重複しています`);
    for (const g of ex.groups) {
      if (g.group && !groupIds.has(g.group)) errors.push(`${at}: グループ "${g.id}" の親 "${g.group}" がありません`);
      if (g.group === g.id) errors.push(`${at}: グループ "${g.id}" が自分自身を親にしています`);
    }
    for (const n of ex.nodes) {
      if (nodeIds.has(n.id)) errors.push(`${at}: ノード ID "${n.id}" が重複しています`);
      if (groupIds.has(n.id)) errors.push(`${at}: ノード ID "${n.id}" がグループ ID と同じです`);
      nodeIds.add(n.id);
      if (n.ref && !ids.has(n.ref)) errors.push(`${at}: ノード "${n.id}" の ref "${n.ref}" は存在しないエントリです`);
      if (!n.ref && !n.label) errors.push(`${at}: ノード "${n.id}" には ref か label が必要です`);
      if (n.kind && !(n.kind in nodeKinds)) errors.push(`${at}: ノード "${n.id}" の kind "${n.kind}" は未定義です（${Object.keys(nodeKinds).join(', ')}）`);
      if (!n.ref && !n.kind && !n.icon) errors.push(`${at}: ノード "${n.id}" にアイコンがありません（ref / kind / icon のどれかを指定）`);
      if (n.icon) {
        const p = checkIcon(n.icon);
        if (p) errors.push(`${at}: ノード "${n.id}": ${p}`);
      }
      if (n.group && !groupIds.has(n.group)) errors.push(`${at}: ノード "${n.id}" のグループ "${n.group}" がありません`);
      const len = [...(n.label ?? '')].length;
      if (len > 22) warnings.push(`${at}: ノード "${n.id}" のラベルが長すぎます（22文字以内推奨）`);
    }
    const used = new Set();
    for (const e of parseEdges(ex.edges)) {
      if (e.error) { errors.push(`${at}: ${e.error}`); continue; }
      for (const end of [e.from, e.to]) {
        if (!nodeIds.has(end)) errors.push(`${at}: エッジ ${e.from} → ${e.to} のノード "${end}" がありません`);
        used.add(end);
      }
      if (e.from === e.to) errors.push(`${at}: エッジ ${e.from} → ${e.to} が自己ループです`);
    }
    for (const n of ex.nodes) if (!used.has(n.id)) warnings.push(`${at}: ノード "${n.id}" がどのエッジにも使われていません`);
    if (ex.nodes.length > 14) warnings.push(`${at}: ノードが ${ex.nodes.length} 個あります（12個以内だと読みやすい）`);
  }
  return { errors, warnings };
}
