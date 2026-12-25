// /parts/ 以下に分けた一覧の残りを読み込む
import { STACK_EVENT } from '../lib/stack';

const TIMEOUT = 30000;
const pending = new Map<string, Promise<string>>();

/** 断片の HTML を取ってくる。先読みと本番で同じ通信を使い回し、失敗したものは次に取り直す */
export function fetchPart(url: string) {
  let p = pending.get(url);
  if (!p) {
    p = fetch(url, { signal: AbortSignal.timeout(TIMEOUT) }).then((r) => {
      if (!r.ok) throw new Error(`${r.status} ${url}`);
      return r.text();
    });
    pending.set(url, p);
    p.catch(() => pending.delete(url));
  }
  return p;
}

/** 取っておいた通信を捨てる。中身が壊れていたときに、同じものを使い回さず取り直せるようにする */
export const forgetPart = (url: string) => { pending.delete(url); };

/** 断片の中の項目（li）。追加したあとに partsAdded を呼ぶ */
export async function loadPart(url: string) {
  const html = await fetchPart(url);
  forgetPart(url);
  const items = [...new DOMParser().parseFromString(html, 'text/html').querySelectorAll<HTMLLIElement>('body > ul > li')];
  if (!items.length) throw new Error(`空の断片: ${url}`);
  return items.map((li) => document.importNode(li, true));
}

/** あとから足したカードの「My Stack に追加」ボタンに、登録済みかどうかを反映する */
export const partsAdded = () => document.dispatchEvent(new CustomEvent(STACK_EVENT));

/** 押しそうな動き（ポインターを載せる・フォーカスする）で先に取っておく */
export function onIntent(el: Element, run: () => void) {
  for (const type of ['pointerenter', 'focusin', 'touchstart']) el.addEventListener(type, run, { once: true, passive: true });
}

/** 通信が戻ったとき・別のページから戻ったときに実行する（失敗していた分の取り直しに使う） */
export function onRecover(run: () => void) {
  window.addEventListener('online', run);
  window.addEventListener('pageshow', (e) => { if (e.persisted) run(); });
}

/** 読み込み中・失敗の表示（role="status" の要素に出す） */
export function partStatus(el: HTMLElement, state: 'loading' | 'failed' | null, retry?: () => void, message = '残りを読み込めませんでした。通信状況を確認してください。') {
  if (el.dataset.state === (state ?? '')) return; // 同じ内容を何度も読み上げさせない
  const focused = el.contains(document.activeElement);
  el.dataset.state = state ?? '';
  if (!state) return el.replaceChildren();
  if (state === 'loading') {
    el.replaceChildren('読み込んでいます…');
    if (focused) { el.tabIndex = -1; el.focus({ preventScroll: true }); } // 押したボタンが消えても位置を保つ
    return;
  }
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = 'もう一度読み込む';
  b.addEventListener('click', () => retry?.());
  el.replaceChildren(message, b);
}
