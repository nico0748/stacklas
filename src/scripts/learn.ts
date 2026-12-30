// 学習ガイドのトグル: 本文の遅延読み込み、すべて開く、#見出し へのリンク、印刷
import { addCopyButtons } from './copy-code';

const LAZY = 'details[data-lazy]';
const bodyOf = (d: Element) => d.querySelector<HTMLElement>(':scope > .lt-body')!;
const idOf = (d: Element) => d.querySelector('summary > [id]')!.id;
const src = document.querySelector<HTMLElement>('[data-learn-src]')?.dataset.learnSrc;

// --- 本文の読み込み（/learn/<id>/ を 1 回だけ取得し、全部の節をそこから取り出す） ---
let page: Promise<Document> | null = null;
function load() {
  return (page ??= fetch(src!)
    .then(async (r) => {
      if (!r.ok) throw new Error(String(r.status));
      const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
      idle(() => document.querySelectorAll(LAZY).forEach((d) => { if (!(d as HTMLDetailsElement).open) fill(d, doc); }));
      return doc;
    })
    .catch((e) => { page = null; throw e; }));
}
const idle = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(f) : setTimeout(f, 300));
/** 取得したページから本文を移す。閉じた節にも入れておくと、ページ内検索と印刷で使える */
function fill(d: Element, doc: Document) {
  const from = doc.getElementById(idOf(d))?.closest('details');
  if (!from) return false;
  bodyOf(d).replaceChildren(...[...bodyOf(from).childNodes].map((n) => document.importNode(n, true)));
  d.removeAttribute('data-lazy');
  return true;
}
const el = (tag: string, cls: string, ...kids: (Node | string)[]) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  e.append(...kids);
  return e;
};
const busy = new WeakMap<Element, Promise<void>>();
function ready(d: Element): Promise<void> {
  if (!d.matches(LAZY)) return Promise.resolve();
  const now = busy.get(d);
  if (now) return now;
  const body = bodyOf(d);
  const wait = el('p', 'lt-wait', '読み込み中…');
  wait.setAttribute('role', 'status');
  body.replaceChildren(wait);
  const p = load()
    .then((doc) => {
      if (!d.matches(LAZY) || fill(d, doc)) return;
      page = null; // 中身が違うページだった。使い回さず、次は取り直す
      throw new Error('no section');
    })
    .catch(() => {
      const again = el('button', 'btn btn-sm', 'もう一度読み込む') as HTMLButtonElement;
      again.type = 'button';
      again.addEventListener('click', () => { d.querySelector('summary')!.focus({ preventScroll: true }); ready(d).then(() => addCopyButtons(d)); });
      const link = el('a', '', '別のページで読む') as HTMLAnchorElement;
      link.href = `${src}#${idOf(d)}`;
      const msg = el('p', 'lt-fail', '本文を読み込めませんでした。', again, link);
      msg.setAttribute('role', 'alert');
      body.replaceChildren(msg);
    })
    .finally(() => busy.delete(d));
  busy.set(d, p);
  return p;
}
// 通信が戻ったら、開いたまま失敗していた節を取り直す
addEventListener('online', () => document.querySelectorAll('.lt[open]').forEach((d) => {
  if (d.querySelector('.lt-fail')) ready(d).then(() => addCopyButtons(d));
}));
// 開く気配があったら先に取りに行く
const more = document.querySelector('[data-learn-src]');
const early = () => { load().catch(() => {}); };
for (const e of ['pointerover', 'touchstart', 'focusin']) {
  more?.addEventListener(e, (ev) => { if ((ev.target as Element).closest('summary, [data-learn-all]')) early(); }, { passive: true });
}

// --- 開閉 ---
function syncAll(part: Element) {
  const b = part.querySelector<HTMLButtonElement>('[data-learn-all]')!;
  const open = [...part.querySelectorAll<HTMLDetailsElement>('.lt')].every((d) => d.open);
  b.textContent = open ? 'すべて閉じる' : 'すべて開く';
}
document.addEventListener('toggle', (e) => {
  const d = e.target as HTMLDetailsElement;
  if (!d.matches?.('.lt')) return;
  if (d.open) ready(d).then(() => addCopyButtons(d));
  syncAll(d.closest('.lp')!);
}, true);
document.querySelectorAll<HTMLButtonElement>('[data-learn-all]').forEach((b) => {
  const part = b.closest('.lp')!;
  b.hidden = false;
  b.addEventListener('click', () => {
    const items = [...part.querySelectorAll<HTMLDetailsElement>('.lt')];
    const open = !items.every((d) => d.open);
    items.forEach((d) => (d.open = open));
  });
});
document.querySelectorAll('.lt[open]').forEach((d) => addCopyButtons(d));

// --- #見出し（目次、できること、検索結果から）。閉じた節を開いてから、その位置へ移る ---
let moved = false;
let latest = 0; // 本文を待つ間に別の場所へ移ったら、前の移動の続きはしない
for (const e of ['wheel', 'touchmove', 'keydown']) addEventListener(e, () => (moved = true), { passive: true });
async function reveal(hash: string, focus = false) {
  const mine = ++latest;
  let target: HTMLElement | null = null;
  try { target = document.getElementById(decodeURIComponent(hash.slice(1))); } catch { /* 壊れた % 表記 */ }
  const d = target?.closest<HTMLDetailsElement>('.lt');
  if (!d) return;
  d.open = true;
  d.scrollIntoView({ block: 'start' });
  if (focus) d.querySelector('summary')!.focus({ preventScroll: true });
  moved = false;
  await ready(d);
  if (!moved && mine === latest) d.scrollIntoView({ block: 'start' }); // 本文が入って、ページの下端で止まっていた分を送る
}
addEventListener('hashchange', () => reveal(location.hash));
document.addEventListener('click', (e) => {
  if (e.defaultPrevented || (e as MouseEvent).button || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  if (a) setTimeout(() => reveal(a.hash, true)); // 同じ # をもう一度押したときも開く
});
if (location.hash) reveal(location.hash);

// --- 印刷: 本文があるものはすべて開き、終わったら戻す ---
let printed: HTMLDetailsElement[] = [];
addEventListener('beforeprint', () => {
  printed = [...document.querySelectorAll<HTMLDetailsElement>('.lt:not([open]):not([data-lazy])')];
  printed.forEach((d) => (d.open = true));
});
addEventListener('afterprint', () => printed.forEach((d) => (d.open = false)));
