import type { APIRoute } from 'astro';
import { getEntries, displayName, categoryOf, subOf, label, tagLabel, iconOf, href } from '../lib/data';
import { getExamples, exampleUrl } from '../lib/arch';

// コマンドパレット用の軽量インデックス（ツール + 構成例）
export const GET: APIRoute = async () => {
  const entries = await getEntries();
  const byId = new Map(entries.map((e) => [e.id, e]));
  const out: unknown[] = entries.map((e) => {
    const d = e.data;
    const cat = categoryOf(d.category.main);
    const sub = subOf(d.category.main, d.category.sub);
    return {
      t: 'e', id: e.id, name: displayName(e), sub: `${label(cat.name)} › ${label(sub.name)}`,
      icon: iconOf(e).src, cat: d.category.main, url: href(`/entries/${e.id}/`),
      text: [e.id, d.name.ja, d.name.en, ...d.aliases, d.summary.ja, ...d.tags.map(tagLabel), cat.name.ja, sub.name.ja, sub.name.en].filter(Boolean).join(' '),
    };
  });
  for (const ex of await getExamples()) {
    const owner = byId.get(ex.owner);
    if (!owner) continue;
    out.push({
      t: 'a', id: `${ex.owner}/${ex.id}`, name: ex.title, sub: `${displayName(owner)} の構成例`, cat: owner.data.category.main,
      url: exampleUrl(ex), text: [ex.title, ex.summary, displayName(owner), ...ex.nodes.map((n) => n.label ?? n.ref ?? '')].join(' '),
    });
  }
  return new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
