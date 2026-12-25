---
can:
  - { text: 利用者が選んだファイルを、サーバーへ送らずにブラウザの中で集計して図にできる, see: 選んだ CSV をその場で棒グラフにするページ }
  - { text: 待ち時間のある通信を、スレッドもロックも書かずに並べて進められる, see: 同時 4 件までリンク切れを調べる }
  - { text: サーバーで動く処理とブラウザで動く処理を、1 つのファイルに書ける, see: 保存すると画面が読み込み直される開発サーバー }
  - { text: HTML や SQL を安全に組み立てる、自分用の小さな記法を作れる, see: タグ付きテンプレート }
  - { text: 新しい状態を渡すだけで画面が追いつく UI を組み立てられる, see: React 19 で状態から画面を作る }
checked: Node.js 22.24 と Chrome 159 で実行。React 19.3、Vite 8.4、Express 5.3、Zod 4.6、Vitest 5.1
---

## この言語ならではの書き方

### アロー関数と this の決まり方

> メソッドの中に書いたコールバックから、そのメソッドの `this` をそのまま使うための書き方。

```js
const build = {
  name: "web",
  logs: [],
  run(steps) {
    steps.forEach((step) => this.logs.push(`${this.name}:${step}`));
    return this.logs;
  },
  runOld(steps) {
    steps.forEach(function (step) { this.logs.push(step); });
  },
};

console.log(build.run(["lint", "test"]));  // [ 'web:lint', 'web:test' ]
try { build.runOld(["lint"]); } catch (e) { console.log(e.message); }
// Cannot read properties of undefined (reading 'logs')

const { run } = build;                     // メソッドだけを取り出すと…
try { run(["lint"]); } catch (e) { console.log(e.message); }
// Cannot read properties of undefined (reading 'logs')
```

`function` やメソッドの `this` は、書いた場所ではなく呼び方で決まります。`build.run()` なら `.` の左の `build`、ただの `run()` なら `undefined` です（ES モジュールの場合）。アロー関数は自分の `this` を持たず、外側の `this` を読みます。

そのため、コールバックはアロー関数、オブジェクトのメソッドは `run() {}` の形、と使い分けます。`button.addEventListener("click", build.run)` のように渡すと `this` はボタンになるので、`() => build.run(steps)` と包んで渡します。

### && と || が返すのは値そのもの

> 条件に合うときだけ項目を足す、という処理を `if` なしで式の中に書く。

```js
console.log("Ann" && 3, null && 3, 0 && 3);  // 3 null 0

const params = (q, { tag, limit } = {}) => ({
  q,
  ...(tag && { tag }),                       // tag があるときだけ項目を足す
  ...(limit !== undefined && { limit }),
});
console.log(params("vite"));                             // { q: 'vite' }
console.log(params("vite", { tag: "build", limit: 0 })); // { q: 'vite', tag: 'build', limit: 0 }

const watch = false;
console.log(["build", ...(watch ? ["--watch"] : [])]);   // [ 'build' ]

const unread = 0;
console.log(`通知: ${unread && `${unread} 件`}`);          // 通知: 0
```

`a && b` は、`a` が falsy なら `a` を、そうでなければ `b` を返します（`||` は逆）。`true` / `false` には変換しません。オブジェクトの `...` は `false` や `undefined` を渡されても何も足さないので、条件つきの項目になります。配列の `...` に `false` を渡すと `TypeError` になるため、配列では三項演算子を使います。

最後の行のように、左側が数値の `0` だとそれがそのまま表示されます。React の画面に余分な `0` が出る原因もこれで、`unread > 0 && …` と比較にすると防げます。

### タグ付きテンプレート

> 埋め込んだ値だけを関数で処理して、HTML や SQL を安全に組み立てる。

```js
const escape = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const html = (strings, ...values) => String.raw({ raw: strings }, ...values.map(escape));

const input = `<img src=x onerror="alert(1)">`;
console.log(html`<li>${input}</li>`);
// <li>&#60;img src=x onerror=&#34;alert(1)&#34;&#62;</li>

const sql = (strings, ...values) => ({
  text: strings.reduce((out, s, i) => `${out}$${i}${s}`),
  values,
});
console.log(sql`SELECT * FROM users WHERE name = ${"' OR 1=1 --"} AND age > ${20}`);
// {
//   text: 'SELECT * FROM users WHERE name = $1 AND age > $2',
//   values: [ "' OR 1=1 --", 20 ]
// }
```

バッククォートの直前に関数を置くと、固定の部分の配列と `${}` の値が、つながる前に別々に渡されます。自分で書いた部分と外から来た値を区別できるので、値だけをエスケープしたり、SQL の `$1` に置き換えたりできます。[Lit](/entries/lit/) の `html` もこの形です。この `escape` で守れるのは、タグの間の文字と、引用符で囲んだ属性値です。`onclick` などのイベント属性と `<script>` の中は JavaScript として実行されるので、外から来た値を入れません。`href` に入れる URL は、`javascript:` で始まらないかを別に調べます。

``sql(`… ${id}`)`` と丸かっこを付けると、値がつながったあとの 1 本の文字列が渡されます。上の `sql` なら `strings.reduce is not a function` で止まりますが、文字列も受け付ける関数だと気づけません。

### ジェネレーターとイテレーターヘルパー

> 終わりのない並びから、必要な分だけ取り出す。

```js
function* daysFrom(iso) {
  const day = new Date(`${iso}T00:00:00Z`);
  while (true) {
    yield day.toISOString().slice(0, 10);    // 値を 1 つ渡して、ここで止まる
    day.setUTCDate(day.getUTCDate() + 1);
  }
}

const isFriday = (iso) => new Date(iso).getUTCDay() === 5;
const fridays = daysFrom("2026-01-01").filter(isFriday).take(3);
console.log([...fridays]);  // [ '2026-01-02', '2026-01-09', '2026-01-16' ]
console.log([...fridays]);  // []（一度読み終えると空）

class Playlist {
  #songs = ["intro", "main", "outro"];
  *[Symbol.iterator]() { yield* this.#songs; }
}
const [first, ...others] = new Playlist();
console.log(first, others);  // intro [ 'main', 'outro' ]
```

`function*` を呼んでも本体はまだ動かず、値を求められるたびに次の `yield` まで進みます。`while (true)` でも固まらないのはこのためです。イテレーターにも `filter` や `take` があり（ES2025、Node.js 22 以降）、配列の `filter` と違って途中の配列を作りません。何度も読む結果は `toArray()` で配列にしておきます。

`[Symbol.iterator]` という名前のメソッドを持つオブジェクトは、`for...of`、`...`、分割代入にそのまま渡せます。

### クラスの下にあるプロトタイプ

> 既定値や機能を、コピーせずに別のオブジェクトから借りる。

```js
class Tool {
  constructor(name) { this.name = name; }
}
const vite = new Tool("Vite");
Tool.prototype.label = function () { return `[${this.name}]`; };
console.log(typeof Tool, vite.label());             // function [Vite]
console.log(Object.hasOwn(vite, "label"));          // false（vite 自身は持っていない）

const defaults = { retries: 3, timeout: 1000 };
const prod = Object.create(defaults);               // 見つからないときの参照先を指定
prod.retries = 5;
defaults.timeout = 2000;
console.log(prod.retries, prod.timeout, Object.keys(prod));  // 5 2000 [ 'retries' ]
```

オブジェクトは別のオブジェクトを 1 つ「プロトタイプ」として指していて、自分にないプロパティはそこへ探しに行きます。`class` もこの仕組みの上の書き方で、メソッドはインスタンスではなく `Tool.prototype` に 1 つだけ置かれます。

`{}` にも `Object.prototype` という参照先があります。外から来た文字列をキーにすると、そこにある名前とぶつかります。

```js
const counts = {};
for (const w of ["class", "constructor", "class"]) counts[w] = (counts[w] ?? 0) + 1;
console.log(counts);
// { class: 2, constructor: 'function Object() { [native code] }1' }
```

キーが決まっていない辞書には `Map` か `Object.create(null)` を使います。`Array.prototype` のような組み込みの側へ足すと、同じ実行環境のすべてのコードに影響するので避けます。

### 1 本のスレッドを回すイベントループ

> `await` や `setTimeout` の続きが、いつ、どの順で動くかを読み解く。

```js
setTimeout(() => console.log("5 タイマー"), 0);
Promise.resolve().then(() => console.log("3 then"));
(async () => {
  console.log("1 async 関数の先頭");
  await null;
  console.log("4 await の続き");
})();
console.log("2 最後の行");
// 1 async 関数の先頭
// 2 最後の行
// 3 then
// 4 await の続き
// 5 タイマー
```

JavaScript のコードは 1 本のスレッドで動き、今のコードが最後まで終わってから次の順番待ちに移ります。Promise の続き（マイクロタスク）はすべて片付けてから、タイマーやクリックの処理を 1 つ取り出します。処理が切り替わるのは `await` などの区切りだけなので、変数を守るロックは要りません。

代わりに、長い計算はほかの処理をすべて止めます。

```js
const start = performance.now();
setTimeout(() => console.log(`${Math.round(performance.now() - start)} ms`), 10);
while (performance.now() - start < 200);  // 200 ms 計算し続ける
// 200 ms（10 ms の予定だった）
```

ブラウザなら、この間はクリックも描画も止まります。重い計算は Web Worker（Node.js では `worker_threads`）に移します。

## 一歩進んだ記法

### Proxy で読み書きに割り込む

> 普通の代入 `state.count++` をきっかけに、画面の更新や記録を走らせる。

```js
function observe(target, onChange) {
  return new Proxy(target, {
    get(obj, key, receiver) {
      const value = Reflect.get(obj, key, receiver);
      const nested = typeof value === "object" && value !== null;
      return nested ? observe(value, onChange) : value;   // 入れ子も見張る
    },
    set(obj, key, value, receiver) {
      const before = obj[key];
      const ok = Reflect.set(obj, key, value, receiver);
      if (before !== value) onChange(`${key}: ${before} → ${value}`);
      return ok;
    },
  });
}

const state = observe({ count: 0, filter: { tag: "all" } }, console.log);
state.count++;               // count: 0 → 1
state.filter.tag = "build";  // tag: all → build
state.theme = "dark";        // theme: undefined → dark
console.log(state.filter === state.filter);  // false
```

`Proxy` は元のオブジェクトを包み、読み出し（`get`）や代入（`set`）を自分の関数で受けます。`Reflect` の同名のメソッドは、割り込みがなければ起きるはずだった動作です。あとから足した `theme` のように、前もって知らないプロパティも捕まえられます。[Vue](/entries/vue/) 3 の `reactive` はこの仕組みです。

上の実装は読むたびに新しい Proxy を作るので、同じ値でも `===` が `false` になります。Vue は一度作った Proxy を覚えておき、同じものを返します。見張る項目が 1 つか 2 つなら、`Proxy` ではなくクラスの `set count(v) {}` で足ります。

### 非同期ジェネレーターと for await...of

> ページに分かれた API を、呼ぶ側からは 1 本の並びとして読む。

```js
const pages = [["vite", "rollup"], ["esbuild", "swc"], ["webpack"]];
async function fetchPage(n) {                  // 本来は fetch で取りに行く
  console.log(`GET ?page=${n}`);
  return { items: pages[n], next: n + 1 < pages.length ? n + 1 : null };
}

async function* allTools() {
  let page = 0;
  while (page !== null) {
    const { items, next } = await fetchPage(page);
    yield* items;
    page = next;
  }
}

for await (const name of allTools()) {
  if (name.startsWith("es")) { console.log(name); break; }
}
// GET ?page=0
// GET ?page=1
// esbuild
```

`break` した時点でジェネレーターも終わるので、3 ページ目は取りに行きません。Node.js のファイルや標準入力のストリームも、同じ `for await` で読めます。順番に待つ必要がなく、全部の結果がほしいだけなら `Promise.all` のほうが早く終わります。

`forEach` は、渡した `async` 関数を待ちません。

```js
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const saved = [];
["a", "b"].forEach(async (x) => { await sleep(10); saved.push(x); });
console.log(saved);  // []
for (const x of ["c", "d"]) { await sleep(10); saved.push(x); }
console.log(saved);  // [ 'a', 'b', 'c', 'd' ]
```

### AbortController で途中でやめる

> 取り消しボタンと時間切れを 1 つの合図にまとめ、動いている処理を止める。

```js
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function exportRows(total, { signal }) {
  for (let i = 1; i <= total; i++) {
    signal.throwIfAborted();          // 合図が出ていれば、ここで例外になる
    await sleep(20);                  // 1 行書き出す代わり
  }
  return `${total} 行`;
}

const cancel = new AbortController();
const signal = AbortSignal.any([cancel.signal, AbortSignal.timeout(100)]);

console.log(await exportRows(2, { signal }));        // 2 行
try {
  await exportRows(1000, { signal });
} catch (e) {
  console.log(e.name);                               // TimeoutError
}
```

Promise には外から止める方法がありません。そこで止める側が `AbortController` を持ち、動く側には `signal` だけを渡します。`fetch` も `addEventListener` も同じ `signal` を受け取るので、通信の中止とイベントの解除を `cancel.abort()` の 1 回で済ませられます。このときの例外の名前は `AbortError` です。

`Promise.race` で時間切れを作ると、負けた側は動き続けます。

```js
const slow = async () => { await sleep(50); console.log("まだ動いていた"); };
console.log(await Promise.race([slow(), sleep(10).then(() => "時間切れ")]));
// 時間切れ
// まだ動いていた
```

### 名前付きグループと、g フラグが覚えている位置

> ログや識別子の文字列から、名前を付けて値を抜き出し、関数で置き換える。

```js
const log = `09:00 GET /api/users 200 12ms
09:01 POST /api/login 500 340ms`;

const line = /^(?<time>\S+) (?<method>[A-Z]+) (?<path>\S+) (?<status>\d{3}) (?<ms>\d+)ms$/gm;
for (const { groups: { path, status, ms } } of log.matchAll(line)) {
  console.log(path, Number(status) >= 500 ? "NG" : "OK", Number(ms));
}
// /api/users OK 12
// /api/login NG 340

const toCamel = (s) => s.replace(/_(\w)/g, (_, c) => c.toUpperCase());
console.log(toCamel("created_at_utc"));  // createdAtUtc

const hasTag = /#\w+/g;
console.log(hasTag.test("#js"), hasTag.test("#js"));  // true false
```

`(?<名前>…)` で囲んだ部分は `groups` のプロパティになるので、`matchAll` の結果を `for...of` の中で分割代入できます。`replace` に関数を渡すと、一致するたびに呼ばれ、戻り値に置き換わります。

最後の行は同じ文字列なのに結果が変わります。`g` 付きの正規表現は、次に探し始める位置を `lastIndex` に覚えているためです。あるかどうかを `test` で調べるだけなら `g` を付けません。

### 暗黙の型変換と Symbol.toPrimitive

> 自作のオブジェクトを、`+` や `<`、テンプレートリテラルの中でそのまま使えるようにする。

```js
console.log("5" - 2, "5" + 2, [1, 2] + "!", {} + "!");  // 3 52 1,2! [object Object]!
console.log((new Date("2026-03-01") - new Date("2026-02-01")) / 86_400_000);  // 28

class Duration {
  constructor(ms) { this.ms = ms; }
  [Symbol.toPrimitive](hint) {
    return hint === "string" ? `${this.ms / 1000} 秒` : this.ms;
  }
}

const lint = new Duration(4200);
const test = new Duration(8100);
console.log(`${lint}`, lint + test, lint < test, Math.max(lint, test));
// 4.2 秒 12300 true 8100

const same = new Duration(4200);
console.log(lint <= same, lint >= same, lint == same);  // true true false
```

`-` や `<` はオブジェクトに数値を求め、`${}` は文字列を求めます。求められた種類は `hint` に届き、どちらでもよい `+` では `"default"` になります。フォームの `input.value` は文字列なので、`+` で足す前に `Number()` を通します。

オブジェクト同士の `==` と `===` だけは変換をせず、同じ 1 つのオブジェクトかどうかを見ます。最後の行で `<=` と `>=` が両方 `true` なのに `==` が `false` なのはそのためで、等しいかは `lint.ms === same.ms` と中身で比べます。

## 小さな実装例

### 選んだ CSV をその場で棒グラフにするページ

> ファイルの読み込みから集計、作図までを、HTML 1 枚で済ませる。

CSV の列を 2 つ選ぶと、項目ごとの合計を棒グラフで表示するページです。`chart.html` として保存し、ブラウザで直接開きます。

```html
<!doctype html>
<meta charset="utf-8">
<style>
  .bar { box-sizing: border-box; margin: 4px 0; padding: 4px; }
  .bar { background: #2563eb; color: #fff; }
</style>
<input type="file" id="file" accept=".csv">
<select id="group"></select> ごとの <select id="value"></select> の合計
<div id="chart"></div>

<script type="module">
  const $ = (id) => document.getElementById(id);
  let rows = [];

  function parseCsv(text) {
    const [head, ...lines] = text.trim().split(/\r?\n/).map((line) => line.split(","));
    return lines.map((cells) => Object.fromEntries(head.map((key, i) => [key, cells[i]])));
  }

  function render() {
    const totals = new Map();
    for (const row of rows) {
      const key = row[$("group").value];
      totals.set(key, (totals.get(key) ?? 0) + (Number(row[$("value").value]) || 0));
    }
    const max = Math.max(...totals.values());
    const bars = [...totals].sort((a, b) => b[1] - a[1]).map(([name, total]) => {
      const bar = document.createElement("div");
      bar.className = "bar";
      bar.style.width = `${(total / max) * 100}%`;
      bar.textContent = `${name}: ${total.toLocaleString()}`;
      return bar;
    });
    $("chart").replaceChildren(...bars);
  }

  $("file").addEventListener("change", async (event) => {
    rows = parseCsv(await event.target.files[0].text());
    const columns = Object.keys(rows[0] ?? {});   // データ行がなければ列もグラフも空
    for (const id of ["group", "value"]) {
      $(id).replaceChildren(...columns.map((name) => new Option(name)));
    }
    $("value").selectedIndex = columns.length - 1;
    render();
  });
  for (const id of ["group", "value"]) $(id).addEventListener("change", render);
</script>
```

次の `sales.csv` を選ぶと、棒が 2 本並びます。

```text
store,item,yen
東京,本,1200
大阪,本,900
東京,ペン,300
```

```text
東京: 1,500
大阪: 900
```

ファイルの中身は `file.text()` でページの中に読み込まれるだけで、外へは送られません。画面の書き換えを `render` 1 か所に集め、ファイルや列が変わるたびに同じ関数を呼びます。引用符で囲んだカンマには対応していないので、実際の CSV には Papa Parse などの解析ライブラリを使います。

### 同時 4 件までリンク切れを調べる

> 1 つのイテレーターを 4 つの処理で分け合い、同時に出す通信の数を抑える。

Markdown ファイルから URL を拾い、開けないものを一覧にするコマンドです。`check-links.js` として保存します（ES モジュール）。

```js
import { readFile } from "node:fs/promises";

async function mapLimit(items, limit, fn) {
  const results = [];
  const queue = items.entries();          // 全員で同じイテレーターを使う
  const worker = async () => {
    for (const [i, item] of queue) results[i] = await fn(item);
  };
  await Promise.all(Array.from({ length: limit }, worker));
  return results;                         // 終わった順ではなく、元の順に並ぶ
}

async function check(url) {
  try {
    const res = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(5000) });
    return { url, ok: res.ok, detail: res.status };
  } catch (e) {
    return { url, ok: false, detail: e.cause?.code ?? e.name };
  }
}

const text = await readFile(process.argv[2], "utf8");
const urls = [...new Set(text.match(/https?:\/\/[^\s)>"'`]+/g))];

console.time("時間");
const results = await mapLimit(urls, 4, check);
console.timeEnd("時間");

for (const { url, detail } of results.filter((r) => !r.ok)) console.log(detail, url);
console.log(`${urls.length} 件中 ${results.filter((r) => r.ok).length} 件が正常`);
process.exitCode = results.every((r) => r.ok) ? 0 : 1;
```

リンクが 5 つある `docs.md` を調べた結果です。

```sh
node check-links.js docs.md
```

```text
時間: 695.463ms
404 https://github.com/nodejs/no-such-repo-xyz
ENOTFOUND https://closed-site.example/
5 件中 3 件が正常
```

4 つの `worker` は、同じ `queue` から次の 1 件を取り合います。スレッドは 1 本で、切り替わるのは `await` のところだけなので、同じ URL を 2 つの `worker` が取ることはなく、ロックも要りません。`Promise.all(urls.map(check))` と書くと短くなりますが、URL の数だけ一度にリクエストを出します。

### 保存すると画面が読み込み直される開発サーバー

> サーバーの処理とブラウザの処理を 1 つのファイルに書き、変更をすぐ画面へ届ける。

フォルダーの中身を配信し、ファイルを保存するたびに、開いているページを読み込み直すサーバーです。パッケージは使いません。`dev.js` として保存します（ES モジュール）。

```js
import { watch } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join } from "node:path";

const root = process.argv[2] ?? ".";
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css",
};
const clients = new Set();

function client() {                       // Node.js では呼ばず、ブラウザへ送る
  new EventSource("/__events").onmessage = () => location.reload();
}

watch(root, { recursive: true }, (_, file) => {
  console.log(`変更: ${file}（${clients.size} 画面に通知）`);
  for (const res of clients) res.write(`data: ${file}\n\n`);
});

createServer(async (req, res) => {
  if (req.url === "/__events") {          // つないだままにして、変更のたびに書き足す
    res.writeHead(200, { "Content-Type": "text/event-stream" }).flushHeaders();
    clients.add(res);
    req.on("close", () => clients.delete(res));
    return;
  }
  try {
    const { pathname } = new URL(req.url, "http://localhost");
    const path = pathname.endsWith("/") ? `${pathname}index.html` : pathname;
    const type = types[extname(path)] ?? "application/octet-stream";
    let body = await readFile(join(root, path));
    if (type.startsWith("text/html")) body += `<script>(${client})()</script>`;
    res.writeHead(200, { "Content-Type": type }).end(body);
  } catch {
    res.writeHead(404).end("Not Found");
  }
}).listen(3000, "127.0.0.1", () => console.log("http://localhost:3000"));
```

`site/index.html` を開いた状態で書き換えると、次のように出て、ブラウザの表示も変わります。この例のように、1 回の保存で通知が 2 度届くこともあります。

```sh
node dev.js site
```

```text
http://localhost:3000
変更: index.html（1 画面に通知）
変更: index.html（1 画面に通知）
```

関数を文字列に埋め込むと、その関数のソースコードになります。`client` をそのまま `<script>` に入れて送れるのは、サーバーとブラウザが同じ言語を実行するからです。ただし送られるのは文字だけなので、`client` の中から `clients` のような外側の変数は読めません。更新の通知には、サーバーから一方向に送り続ける Server-Sent Events を使っています。

## ライブラリと組み合わせる

### React 19 で状態から画面を作る

> 画面の書き換え手順を書かず、「この状態ならこの表示」という関数だけを書く。

```sh
npm create vite@latest my-app -- --template react
```

[Vite](/entries/vite/) が作ったひな形の `src/App.jsx` を、次の内容に置き換えます。

```jsx
import { useState } from "react";

const tools = ["vite", "vitest", "eslint"];

export default function App() {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState([]);
  const toggle = (name) =>
    setPicked((prev) => prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]);

  return (
    <>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <ul>
        {tools.filter((name) => name.includes(query)).map((name) => (
          <li key={name}>
            <button onClick={() => toggle(name)}>{picked.includes(name) ? "★" : "☆"} {name}</button>
          </li>
        ))}
      </ul>
      {picked.length > 0 && <p>{picked.length} 件を選択中</p>}
    </>
  );
}
// "vi" と入力して vite を押す → ★ vite / ☆ vitest / 1 件を選択中
```

タグのような部分は JSX という記法で、ビルド時に `jsx("p", { children: … })` という関数呼び出しに変わります。`{}` の中は JavaScript の式なので、専用の構文はなく、繰り返しは `map`、条件は `&&` や三項演算子で書きます。CSV の例では要素を作って入れ替える手順を自分で書きましたが、[React](/entries/react/) では `setPicked` のあとに `App` がもう一度呼ばれ、変わった部分だけが画面に反映されます。

`picked.push(name)` してから `setPicked(picked)` と書いても、同じ配列なので変化なしとみなされ、画面は変わりません。次の例の `count` も、その回の呼び出しで決まった定数です。続けて足しても増えないので、前の値を受け取る関数を渡します。

```jsx
const [count, setCount] = useState(0);
const wrong = () => { setCount(count + 1); setCount(count + 1); };          // 0 → 1
const right = () => { setCount((c) => c + 1); setCount((c) => c + 1); };    // 0 → 2
```

### Express 5 で JSON の API を作る

> URL ごとに関数を並べ、`async` 関数の失敗も 1 か所で受け取る。

```sh
npm install express
```

```js
import express from "express";

const notes = new Map([["1", { title: "買い物" }]]);
const app = express();
app.use(express.json());                      // 本文を JSON として読み、req.body に入れる

app.get("/notes/:id", async (req, res) => {
  const note = notes.get(req.params.id);      // 本来はデータベースを await する
  if (!note) throw Object.assign(new Error("見つかりません"), { status: 404 });
  res.json(note);
});

app.post("/notes", (req, res) => {
  const id = String(notes.size + 1);
  notes.set(id, { title: req.body.title });
  res.status(201).json({ id });
});

app.use((err, req, res, next) => {            // 引数 4 つがエラー処理の目印
  res.status(err.status ?? 500).json({ error: err.message });
});
app.listen(3000);
```

```sh
curl localhost:3000/notes/1    # {"title":"買い物"}
curl localhost:3000/notes/9    # {"error":"見つかりません"}
curl localhost:3000/notes -H "Content-Type: application/json" -d '{"title":"掃除"}'  # {"id":"2"}
```

標準の `node:http` では、関数は 1 つだけで、URL の振り分けも本文の読み取りも自分で書きます。

```js
import { createServer } from "node:http";

createServer(async (req, res) => {
  if (req.method === "POST" && req.url === "/notes") {
    let body = "";
    for await (const chunk of req) body += chunk;
    const { title } = JSON.parse(body);       // 壊れた JSON だとプロセスごと落ちる
    res.writeHead(201, { "Content-Type": "application/json" }).end(JSON.stringify({ title }));
  } else {
    res.writeHead(404).end();
  }
}).listen(3001);
```

[Express](/entries/express/) 5 は、`async` 関数が投げた例外もエラー処理へ回します（4 では `next(err)` に渡し忘れると、サーバーが落ちました）。JavaScript の関数は宣言した引数の数を `length` に持っていて、Express はその数でエラー処理かどうかを見分けます。使わない `next` を消して 3 つにすると普通の処理とみなされ、`/notes/9` は JSON ではなく HTML のエラーページを返します。

### Zod 4 で外から来た値を確かめる

> 環境変数や API の応答を、実行時に調べて使える形へ直す。

```sh
npm install zod
```

```js
import { z } from "zod";

const Env = z.object({
  PORT: z.coerce.number().int().max(65535).default(3000),
  MODE: z.enum(["dev", "prod"]),
  ORIGINS: z.string().transform((s) => s.split(",")).pipe(z.array(z.url())),
});

console.log(Env.parse({ PORT: "8080", MODE: "dev", ORIGINS: "https://a.example,https://b.example" }));
// {
//   PORT: 8080,
//   MODE: 'dev',
//   ORIGINS: [ 'https://a.example', 'https://b.example' ]
// }

const result = Env.safeParse({ PORT: "http", MODE: "test", ORIGINS: "a.example" });
if (!result.success) console.log(z.prettifyError(result.error));
// ✖ Invalid input: expected number, received NaN
//   → at PORT
// ✖ Invalid option: expected one of "dev"|"prod"
//   → at MODE
// ✖ Invalid URL
//   → at ORIGINS[0]

console.log(z.coerce.boolean().parse("false"), z.stringbool().parse("false"));  // true false
```

`JSON.parse` や `process.env` の値が期待した形かどうかは、JavaScript 自身は調べません。素の書き方では項目ごとに `typeof` と `if` を並べますが、[Zod](/entries/zod/) では形を値として 1 つ書き、検査、変換、既定値をまとめて済ませます。[TypeScript](/entries/typescript/) の型は実行時には消えるので、外から来た値にはこの検査が別に要ります。

最後の行のように、`z.coerce.boolean()` は `Boolean("false")` と同じ変換なので `true` になります。環境変数の `"true"` / `"false"` には `z.stringbool()` を使います。

### Vitest で時計を進めてテストする

> `setTimeout` で何秒も待つ処理のテストを、待たずに終わらせる。

```sh
npm install -D vitest
```

```js
// retry.js
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function retry(fn, times = 3) {
  for (let i = 0; ; i++) {
    try {
      return await fn();
    } catch (e) {
      if (i + 1 >= times) throw e;
      await sleep(1000 * 2 ** i);             // 1 秒、2 秒、4 秒と延ばす
    }
  }
}
```

```js
// retry.test.js
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { retry } from "./retry.js";

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

test("2 回失敗しても、3 回目の結果を返す", async () => {
  const fn = vi.fn()
    .mockRejectedValueOnce(new Error("503"))
    .mockRejectedValueOnce(new Error("503"))
    .mockResolvedValue("ok");
  const result = retry(fn);

  await vi.advanceTimersByTimeAsync(1000);
  expect(fn).toHaveBeenCalledTimes(2);
  await vi.advanceTimersByTimeAsync(2000);
  expect(await result).toBe("ok");
});
```

```sh
npx vitest run
```

`retry` は 3 秒待つ作りのままですが、`vi.useFakeTimers()` が `setTimeout` を偽物に差し替えるので、このテストは 1 秒かからずに終わります。[Vitest](/entries/vitest/) を使わずに書くなら、実際に 3 秒待つか、`sleep` を引数で渡せるように `retry` を作り直すことになります。

`Async` の付かない `advanceTimersByTime` に替えると、`expected "vi.fn()" to be called 2 times, but got 1 times` で失敗します。次の `setTimeout` は `await` の続きで登録されるため、時計だけを先に進めても、まだ待っているタイマーがありません。
