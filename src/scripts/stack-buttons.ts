// 「My Stack に追加」ボタン（詳細ページと一覧のカード）。全ページ共通で読み込む
import { addToStack, readStack, removeFromStack, writeStack, STACK_EVENT, STACK_KEY } from '../lib/stack';
import { toast } from './toast';

const SEL = '[data-stack-toggle]';
function sync() {
  const btns = document.querySelectorAll<HTMLButtonElement>(SEL);
  if (!btns.length) return;
  const ids = new Set(readStack().map((i) => i.id));
  btns.forEach((b) => {
    const on = ids.has(b.dataset.stackToggle!);
    if (b.getAttribute('aria-pressed') === String(on)) return;
    b.setAttribute('aria-pressed', String(on));
    const l = b.querySelector('[data-stack-label]');
    if (l) l.textContent = on ? 'My Stack に追加済み' : 'My Stack に追加';
  });
}
document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>(SEL);
  if (!b) return;
  const id = b.dataset.stackToggle!;
  const name = b.dataset.name!;
  if (b.getAttribute('aria-pressed') === 'true') {
    const before = readStack();
    if (removeFromStack(id)) toast(`${name} を My Stack から外しました`, { label: '元に戻す', run: () => writeStack(before) });
    else toast('この端末に保存できませんでした');
    return;
  }
  const icon = b.dataset.icon ?? b.closest('article')?.querySelector('img')?.getAttribute('src') ?? '';
  toast(addToStack({ id, name, icon, version: b.dataset.version }) ? `${name} を My Stack に追加しました` : 'この端末に保存できませんでした');
});
document.addEventListener(STACK_EVENT, sync);
window.addEventListener('storage', (e) => { if (e.key === STACK_KEY || e.key === null) sync(); });
window.addEventListener('pageshow', (e) => { if (e.persisted) sync(); });
sync();
