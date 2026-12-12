import type { APIRoute, GetStaticPaths } from 'astro';
import { getExamples, nodeIconFile } from '../../../lib/arch';
import { buildSvg } from '../../../lib/icons.mjs';

// 構成例のノードで使うエントリ外のロゴ（si: / devicon:）を静的 SVG として書き出す
export const getStaticPaths = (async () => {
  const refs = new Set<string>();
  for (const ex of await getExamples()) for (const n of ex.nodes) if (n.icon && !n.icon.startsWith('file:')) refs.add(n.icon);
  return [...refs].map((ref) => ({ params: { file: nodeIconFile(ref) }, props: { ref } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => {
  const ref = (props as { ref: string }).ref;
  const i = ref.indexOf(':');
  const svg = buildSvg(ref.slice(0, i), ref.slice(i + 1), { name: ref, color: '#64748b' });
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
};
