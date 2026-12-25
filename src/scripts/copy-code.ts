// コードブロックにコピーボタンを付ける
export function addCopyButtons(root: ParentNode | null) {
  root?.querySelectorAll<HTMLPreElement>('.md pre').forEach((pre) => {
    if (pre.parentElement!.classList.contains('pre-wrap')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy';
    btn.textContent = 'コピー';
    btn.setAttribute('aria-label', 'コードをコピー');
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pre.textContent!.replace(/\n$/, ''));
        btn.textContent = 'コピーしました';
      } catch {
        btn.textContent = 'コピーできませんでした';
      }
      setTimeout(() => (btn.textContent = 'コピー'), 1500);
    });
    const wrap = document.createElement('div');
    wrap.className = 'pre-wrap';
    pre.replaceWith(wrap);
    wrap.append(pre, btn);
  });
}
