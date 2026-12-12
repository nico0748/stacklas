import { getCollection, type CollectionEntry } from 'astro:content';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { load as yamlLoad } from 'js-yaml';
import metaJson from '../data/meta.json';
import { resolveIcon } from './icons.mjs';

export type Entry = CollectionEntry<'entries'>;
type L10n = { ja?: string; en: string };
export interface Taxonomy {
  categories: { id: string; name: L10n; subs: { id: string; name: L10n }[] }[];
  tags: { id: string; name: L10n }[];
  platforms: { id: string; name: string }[];
  languages: { id: string; name: string }[];
}

export interface MetaField<T = string | number> {
  value: T;
  date?: string;
  source: string;
  url?: string;
  fetchedAt: string;
}
export interface EntryMeta {
  version?: MetaField<string>;
  license?: MetaField<string>;
  stars?: MetaField<number>;
  lastCommit?: MetaField<string>;
}

export const taxonomy = yamlLoad(
  readFileSync(join(process.cwd(), 'src/data/taxonomy.yaml'), 'utf8'),
) as Taxonomy;

const meta = (metaJson as { generatedAt: string | null; entries: Record<string, EntryMeta> });
export const metaGeneratedAt = meta.generatedAt;
export const getMeta = (id: string): EntryMeta => meta.entries[id] ?? {};

export const label = (n: L10n) => n.ja ?? n.en;
export const displayName = (e: Entry) => e.data.name.ja ?? e.data.name.en;

export const categoryOf = (id: string) => taxonomy.categories.find((c) => c.id === id)!;
export const subOf = (main: string, sub: string) =>
  categoryOf(main).subs.find((s) => s.id === sub)!;
export const tagLabel = (id: string) => label(taxonomy.tags.find((t) => t.id === id)!.name);
export const platformLabel = (id: string) => taxonomy.platforms.find((p) => p.id === id)!.name;
export const languageLabel = (id: string) => taxonomy.languages.find((l) => l.id === id)!.name;

let cache: Entry[] | null = null;
export async function getEntries(): Promise<Entry[]> {
  if (!cache) {
    cache = (await getCollection('entries')).sort((a, b) =>
      displayName(a).localeCompare(displayName(b), 'ja'),
    );
  }
  return cache;
}

/** 表示用ライセンス（自動取得 → 手動値の順） */
export function licenseOf(e: Entry): { value: string; auto: boolean } | null {
  const m = getMeta(e.id).license;
  if (m?.value) return { value: m.value, auto: true };
  if (e.data.license) return { value: e.data.license, auto: false };
  return null;
}

export type RelationKind = 'depends' | 'dependedBy' | 'alternatives' | 'pairs';
export const relationLabels: Record<RelationKind, string> = {
  depends: '依存している',
  dependedBy: 'これに依存している',
  alternatives: '代替',
  pairs: '組み合わせ',
};

/** 片方に書いた関係を双方向に展開する */
export function relationsOf(e: Entry, all: Entry[]): Record<RelationKind, Entry[]> {
  const byId = new Map(all.map((x) => [x.id, x]));
  const out: Record<RelationKind, Set<string>> = {
    depends: new Set(e.data.relations.depends),
    dependedBy: new Set(),
    alternatives: new Set(e.data.relations.alternatives),
    pairs: new Set(e.data.relations.pairs),
  };
  for (const o of all) {
    if (o.id === e.id) continue;
    const r = o.data.relations;
    if (r.depends.includes(e.id)) out.dependedBy.add(o.id);
    if (r.alternatives.includes(e.id)) out.alternatives.add(o.id);
    if (r.pairs.includes(e.id)) out.pairs.add(o.id);
  }
  const pick = (s: Set<string>) =>
    [...s].map((id) => byId.get(id)).filter((x): x is Entry => !!x)
      .sort((a, b) => displayName(a).localeCompare(displayName(b), 'ja'));
  return {
    depends: pick(out.depends),
    dependedBy: pick(out.dependedBy),
    alternatives: pick(out.alternatives),
    pairs: pick(out.pairs),
  };
}

export const formatDate = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('ja-JP', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' });
};
export const formatDateTime = (iso?: string) => {
  if (!iso) return '';
  return new Date(iso).toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo', dateStyle: 'medium', timeStyle: 'short' });
};
export const formatStars = (n?: number) =>
  n == null ? '' : n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n);

export const href = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}${path}`;

/** カテゴリ色（global.css の [data-cat] と揃える） */
export const categoryColors: Record<string, string> = {
  languages: '#6366f1', web: '#0ea5e9', mobile: '#22c55e', desktop: '#84cc16', data: '#f59e0b',
  ml: '#ec4899', vision: '#d946ef', ai: '#8b5cf6', security: '#ef4444', infra: '#14b8a6', devtools: '#64748b',
  automation: '#f97316', observability: '#0891b2',
};

export type IconKind = 'devicon' | 'si' | 'file' | 'auto' | 'monogram';
/** 表示用アイコン。devicon / si / 頭文字はビルド時に /icons/gen/<id>.svg を生成する */
export function iconOf(e: Entry): { src: string; kind: IconKind; value: string } {
  const r = resolveIcon(e.id, e.data.icon) as { kind: IconKind; value: string };
  const src = r.kind === 'file' || r.kind === 'auto' ? href(`/icons/${r.value}`) : href(`/icons/gen/${e.id}.svg`);
  return { ...r, src };
}
