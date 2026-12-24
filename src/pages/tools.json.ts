import type { APIRoute } from 'astro';
import { getEntries, getMeta, displayName, iconOf, subOf, label, metaGeneratedAt } from '../lib/data';
import { normalizeVersion } from '../lib/version.mjs';
import type { Tool, ToolData } from '../lib/stack';

// My Stack が使う軽量データ（型は src/lib/stack.ts の Tool）。毎日のメタ情報更新で新しくなる
export const GET: APIRoute = async () => {
  const tools: ToolData['tools'] = {};
  for (const e of await getEntries()) {
    const m = getMeta(e.id);
    const s = e.data.sources;
    const v = m.version?.value ?? e.data.version;
    // 変更点を読めるリリース一覧を優先する。別部品のタグが混ざるものは、そのタグへ直接つなぐ
    const notes = s.github && !s.tagPattern ? `https://github.com/${s.github}/releases` : undefined;
    const t: Tool = {
      n: displayName(e),
      a: [e.data.name.en, ...e.data.aliases].filter((x) => x !== displayName(e)),
      i: iconOf(e).src,
      c: label(subOf(e.data.category.main, e.data.category.sub).name),
      v: v && normalizeVersion(v),
      d: m.version?.date?.slice(0, 10),
      u: notes ?? m.version?.url ?? e.data.links.website ?? e.data.links.repo,
      r: notes ? 1 : undefined,
      l: m.lastCommit?.value.slice(0, 10),
      s: s.versionScheme,
    };
    if (!t.a?.length) delete t.a;
    tools[e.id] = t;
  }
  return new Response(JSON.stringify({ generatedAt: metaGeneratedAt, tools } satisfies ToolData), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
