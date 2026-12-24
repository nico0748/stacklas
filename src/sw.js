// Service Worker（scripts/build-sw.mjs が dist/sw.js に書き出す）
// ページは常に通信を優先するので、デプロイ後に古い内容が残らない。保存分を使うのは通信できないときだけ。
const SHELL = '__SHELL__'; // My Stack の画面。中身が変わると名前も変わる
const DATA = 'stacklas-data'; // 版データと登録したツールのアイコン
const PAGE = '/my-stack/';
const TOOLS = '/tools.json';
// Vary ヘッダーの違い（JS の読み込みに付く Origin など）で保存分を見逃さないようにする
const saved = (key) => caches.match(key, { ignoreVary: true });

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    await cache.addAll(['__PRECACHE__'].map((u) => new Request(u, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('stacklas-') && k !== SHELL && k !== DATA) await caches.delete(k);
    await self.clients.claim();
  })());
});

const offline = () => new Response(
  `<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>オフライン | Stacklas</title>
<style>body{font-family:system-ui,sans-serif;margin:0;min-height:100vh;display:grid;place-content:center;gap:12px;padding:24px;line-height:1.8;background:#f2f5f8;color:#0f1e33}h1{font-size:22px;margin:0}p{margin:0}a{color:#2457e6}@media(prefers-color-scheme:dark){body{background:#0b1424;color:#e4eaf3}a{color:#7ea6ff}}</style>
<h1>オフラインです</h1><p>このページは通信できるときに開けます。</p><p><a href="${PAGE}">My Stack を開く</a>　<a href="">もう一度読み込む</a></p></html>`,
  { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
);
/** 通信を優先し、失敗か 3 秒以内に返らないときに保存分を使う（保存分がなければ通信を待つ） */
async function networkFirst(request, fallback) {
  const net = fetch(request);
  net.catch(() => {});
  const kept = await fallback();
  if (!kept) return net;
  const late = new Promise((r) => setTimeout(r, 3000, null));
  try { return (await Promise.race([net, late])) ?? kept; } catch { return kept; }
}

self.addEventListener('fetch', (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  if (request.mode === 'navigate') {
    if (url.pathname === PAGE) e.respondWith(networkFirst(request, () => saved(PAGE)).catch(offline));
    else e.respondWith(fetch(request).catch(offline));
  } else if (url.pathname === TOOLS) {
    e.respondWith(networkFirst(request, () => saved(TOOLS)));
  } else if (url.pathname.startsWith('/_astro/')) {
    // ファイル名に内容のハッシュが入るので、保存分があればそのまま使える
    e.respondWith(saved(request).then((r) => r ?? fetch(request)));
  } else if (url.pathname.startsWith('/icons/') || url.pathname === '/logo.png') {
    e.respondWith(fetch(request).catch(async () => (await saved(url.pathname)) ?? Response.error()));
  }
});
