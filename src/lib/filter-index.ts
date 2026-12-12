// トップの絞り込み用インデックス（名前・別名・概要・タグを日英で）。/filter-index.json として配信する
import { getEntries, displayName, getMeta, licenseOf, tagLabel, categoryOf, subOf } from './data';

export async function buildFilterIndex() {
  const entries = await getEntries();
  return entries.map((e) => {
    const d = e.data;
    const m = getMeta(e.id);
    const cat = categoryOf(d.category.main);
    const sub = subOf(d.category.main, d.category.sub);
    return {
      id: e.id,
      name: displayName(e),
      text: [
        e.id, d.name.ja, d.name.en, ...d.aliases, d.summary.ja, d.summary.en,
        ...d.tags.flatMap((t) => [t, tagLabel(t)]),
        cat.name.ja, cat.name.en, sub.name.ja, sub.name.en,
      ].filter(Boolean).join(' '),
      cat: d.category.main,
      sub: `${d.category.main}/${d.category.sub}`,
      tags: d.tags,
      license: licenseOf(e)?.value ?? '',
      os: d.platforms,
      lang: d.languages,
      caution: !!d.security?.caution,
      stars: m.stars?.value ?? -1,
      updated: m.lastCommit?.value ?? m.version?.date ?? '',
    };
  });
}
