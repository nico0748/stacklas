// 画面下に出す短い通知。取り消しなどの操作を 1 つ付けられる
let timer: ReturnType<typeof setTimeout> | undefined;
export function toast(text: string, action?: { label: string; run: () => void }) {
  const box = document.getElementById('toast');
  if (!box) return;
  const msg = document.createElement('span');
  msg.textContent = text;
  box.replaceChildren(msg);
  if (action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = action.label;
    b.addEventListener('click', () => { box.replaceChildren(); action.run(); });
    box.append(b);
  }
  clearTimeout(timer);
  timer = setTimeout(() => box.replaceChildren(), action ? 9000 : 4500);
}
