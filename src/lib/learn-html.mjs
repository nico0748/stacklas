// 学習ガイドの HTML を、画面で使う形（部分 → 節）に分ける。ビルド時に使う
import { LEARN_PARTS } from './learn.mjs';

const decode = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&amp;/g, '&');
/** 見出しの照合用。記号は Markdown の変換で変わる（引用符、…）ので、文字と数字だけを見る */
const key = (s) => decode(s.replace(/<[^>]+>/g, '')).normalize('NFKC').replace(/[^\p{L}\p{N}]/gu, '') || s;

// コードの色（github-dark）。1 文字ずつの style を短いクラスに置き換えて HTML を軽くする。色は styles/md.css
const COLORS = { F97583: 'k', '79B8FF': 'n', '9ECBFF': 's', B392F0: 'f', '6A737D': 'c', FFAB70: 'v', '85E89D': 't', DBEDFF: 'r' };
export function compactCode(html) {
  return html.replace(/<pre class="astro-code[^"]*" style="[^"]*"([^>]*?)(?: data-language="[^"]*")?>([\s\S]*?)<\/pre>/g, (_, attrs, code) => {
    const body = code
      .replace(/<span class="line">(.*?)<\/span>(?=\n|<\/code>)/g, '$1')
      .replace(/<span style="color:#E1E4E8">([^<]*)<\/span>/g, '$1')
      .replace(/<span style="color:#([0-9A-F]{6})">([^<]*)<\/span>/g, (m, c, t) => (COLORS[c] ? `<i class=${COLORS[c]}>${t}</i>` : m))
      .replace(/(<i class=(\w)>[^<]*)<\/i>((?:\s*<i class=\2>[^<]*<\/i>)+)/g, (_m, a, c, rest) => a + rest.replaceAll(`<i class=${c}>`, '').replaceAll('</i>', '') + '</i>');
    return `<pre class="hl"${attrs}>${body}</pre>`;
  });
}

/** level の見出しごとに分ける */
function split(html, level) {
  const re = new RegExp(`<h${level} id="([^"]*)">([\\s\\S]*?)</h${level}>`, 'g');
  const heads = [...html.matchAll(re)];
  return heads.map((h, n) => ({ slug: h[1], title: h[2], html: html.slice(h.index + h[0].length, heads[n + 1]?.index).trim() }));
}

/** 基礎（learn/<id>.md）: ### ごとの節 */
export const basicSections = (html) => split(compactCode(html), 3).map((s) => ({ id: s.slug, title: s.title, body: s.html }));

/** 続き（learn-more/<id>.md）: 4 つの部分と、一言つきの節。基礎やチートシートの見出しと ID がぶつからないよう more- を付ける */
export function moreParts(html) {
  return split(compactCode(html), 2).map((p, n) => ({
    id: `learn-${LEARN_PARTS[n]?.id ?? n}`,
    title: p.title,
    items: split(p.html, 3).map((s) => {
      const lead = s.html.match(/^<blockquote>\s*<p>([\s\S]*?)<\/p>\s*<\/blockquote>/);
      return { id: `more-${s.slug}`, title: s.title, lead: lead?.[1], body: s.html.slice(lead?.[0].length ?? 0).trim() };
    }),
  }));
}

/** 「できること」の see（見出しの文言）から、その節を探す */
export function findItem(parts, see) {
  const want = key(see.replace(/`/g, ''));
  return parts.flatMap((p) => p.items).find((i) => key(i.title) === want);
}
