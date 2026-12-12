import type { APIRoute, GetStaticPaths } from 'astro';
import { getEntries, iconOf, displayName, categoryColors, type Entry } from '../../../lib/data';
import { buildSvg } from '../../../lib/icons.mjs';

// devicon / Simple Icons / 頭文字アイコンを静的 SVG として書き出す
export const getStaticPaths = (async () => {
  const entries = await getEntries();
  return entries
    .filter((e) => ['devicon', 'si', 'monogram'].includes(iconOf(e).kind))
    .map((entry) => ({ params: { id: entry.id }, props: { entry } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => {
  const entry = (props as { entry: Entry }).entry;
  const { kind, value } = iconOf(entry);
  const svg = buildSvg(kind, value, {
    name: entry.data.name.en || displayName(entry),
    color: categoryColors[entry.data.category.main] ?? '#64748b',
  });
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
};
