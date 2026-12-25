// 学習ガイドのデータ（言語のページと /learn/<id>/ で使う）
import { getCollection } from 'astro:content';
import { basicSections, moreParts, findItem } from './learn-html.mjs';

export interface LearnItem { id: string; title: string; lead?: string; body: string }
export interface LearnPart { id: string; title: string; items: LearnItem[] }

export async function getLearnMore(id: string) {
  // getEntry は見つからないときにビルドログへ警告を出すので、一覧から探す
  const e = (await getCollection('learnMore')).find((x) => x.id === id);
  if (!e?.rendered) return null;
  const parts: LearnPart[] = moreParts(e.rendered.html);
  const can = e.data.can.map((c) => {
    const item: LearnItem | undefined = findItem(parts, c.see);
    return { text: c.text, title: item?.title ?? c.see, href: `#${item?.id ?? parts[0]?.id}` };
  });
  return { parts, can, note: e.data.note, checked: e.data.checked };
}
export type LearnMore = NonNullable<Awaited<ReturnType<typeof getLearnMore>>>;

export async function getLearnBasics(id: string) {
  const e = (await getCollection('learn')).find((x) => x.id === id);
  if (!e?.rendered) return null;
  const part: LearnPart = { id: 'learn-basics', title: '基礎文法', items: basicSections(e.rendered.html) };
  return { data: e.data, part };
}
