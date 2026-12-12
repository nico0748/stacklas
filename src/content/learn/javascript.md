---
intro: JavaScript の基本文法を、ブラウザのコンソールと Node.js の両方で動かしながら上から順に読めるようにまとめています。DOM の節以外は Node.js でそのまま実行できます。
requires: Node.js 22 以降、またはブラウザ（Chrome / Firefox / Safari / Edge の最新版）
playground: https://developer.mozilla.org/en-US/play
resources:
  - { label: MDN JavaScript ガイド（日本語）, url: https://developer.mozilla.org/ja/docs/Web/JavaScript/Guide }
  - { label: JavaScript Primer, url: https://jsprimer.net/ }
---

### はじめの一歩

いちばん手軽なのはブラウザの開発者ツール（F12 キー）の「コンソール」タブです。1 行打つとすぐ結果が出ます。ファイルにして動かすときは `hello.js` を作り、Node.js で実行します。

```js
console.log("Hello, World!");
const name = "Nico";
console.log(`こんにちは、${name} さん`);
```

```sh
node hello.js
```

文の終わりのセミコロン `;` は省略しても動きますが、付ける書き方が一般的です。ブロックは `{}` で囲み、インデントは見た目のためだけに使います。

### 変数の宣言（let と const）

基本は `const`（再代入しない）で宣言し、値を変える必要があるときだけ `let` を使います。古いコードに出てくる `var` はスコープの挙動が分かりにくいので、新しく書くときは使いません。

```js
const PI = 3.14;        // 再代入できない
let count = 0;          // 再代入できる
count += 1;

const user = { name: "Ann" };
user.name = "Bob";      // const でも中身の変更はできる
// user = {};           // TypeError: Assignment to constant variable.

{
  let inner = "ブロックの中だけ";
}
// console.log(inner);  // ReferenceError: inner is not defined
```

### 値と型

型は値が持っていて、変数には何でも入ります。`typeof` で確認できます。数値は整数も小数も `number` の 1 種類です。

```js
console.log(typeof 42, typeof 1.5, typeof "a", typeof true);  // number number string boolean
console.log(typeof undefined, typeof null, typeof []);         // undefined object object
console.log(7 / 2, Math.floor(7 / 2), 7 % 2, 2 ** 10);         // 3.5 3 1 1024
console.log(0.1 + 0.2);                                        // 0.30000000000000004
console.log(Number("42") + 1, String(42) + "!", Number("abc")); // 43 42! NaN
console.log(2n ** 64n);                                        // 18446744073709551616n（BigInt）
console.log(1 == "1", 1 === "1");                              // true false
```

比較は型変換をしない `===` / `!==` を使います。`false`、`0`、`""`、`null`、`undefined`、`NaN` は条件式で偽として扱われます（falsy）。値がないときの既定値には `??`、途中が空かもしれないプロパティの参照には `?.` が便利です。

```js
const config = { port: 0, db: null };
console.log(config.port || 3000);  // 3000（0 は falsy なので置き換わる）
console.log(config.port ?? 3000);  // 0（null / undefined のときだけ置き換わる）
console.log(config.db?.host);      // undefined（db が null でもエラーにならない）
```

### 文字列とテンプレートリテラル

バッククォート `` ` `` で囲むテンプレートリテラルでは `${...}` に式を埋め込めて、改行もそのまま書けます。文字列は変更できないので、メソッドは新しい文字列を返します。

```js
const lang = "javascript";
console.log(`${lang.toUpperCase()} は ${lang.length} 文字`);  // JAVASCRIPT は 10 文字
console.log((3.14159).toFixed(2), String(42).padStart(5), (1234567).toLocaleString("ja-JP"));
// 3.14    42 1,234,567

const s = "  a,b,c  ";
console.log(s.trim().split(","));        // [ 'a', 'b', 'c' ]
console.log(["x", "y", "z"].join("-"));  // x-y-z
console.log(lang.includes("script"), lang.startsWith("java"), lang.replaceAll("a", "A"));
// true true jAvAscript
console.log(lang[0], lang.at(-1), lang.slice(1, 4));  // j t ava

const html = `<ul>
  <li>${lang}</li>
</ul>`;                                  // 複数行もそのまま書ける
```

### 条件分岐とループ

```js
const score = 72;
let grade;
if (score >= 80) {
  grade = "A";
} else if (score >= 60) {
  grade = "B";
} else {
  grade = "C";
}

const label = score >= 60 ? "合格" : "不合格";  // 条件（三項）演算子

switch (grade) {
  case "A":
  case "B":
    console.log("よくできました");
    break;                  // break を忘れると次の case に進んでしまう
  default:
    console.log("もう少し");
}

for (let i = 0; i < 3; i++) console.log(i);            // 0 1 2
for (const fruit of ["apple", "banana"]) console.log(fruit);
for (const [i, fruit] of ["apple", "banana"].entries()) console.log(i, fruit);
for (const key in { a: 1, b: 2 }) console.log(key);    // a b（オブジェクトのキー）

let n = 0;
while (n < 3) n++;
```

配列の要素を回すときは `for...of`、オブジェクトのキーを回すときは `for...in` か、後述の `Object.entries()` を使います。

### 関数とアロー関数

関数は `function` 宣言のほか、`=>` を使うアロー関数でも書けます。アロー関数は本体が式 1 つなら `{}` と `return` を省略できます。

```js
function greet(name, greeting = "こんにちは") {
  return `${greeting}、${name}`;
}
console.log(greet("Nico"));          // こんにちは、Nico
console.log(greet("Nico", "やあ"));  // やあ、Nico

const square = (x) => x * x;
const toUser = (name) => ({ name });   // オブジェクトを返すときは () で囲む
const sum = (...nums) => nums.reduce((a, b) => a + b, 0);  // 残余引数
console.log(square(4), toUser("Ann"), sum(1, 2, 3));      // 16 { name: 'Ann' } 6

function makeCounter() {
  let count = 0;
  return () => ++count;                // クロージャ: 外側の count を覚えている
}
const next = makeCounter();
console.log(next(), next(), next());   // 1 2 3
```

関数も値なので、変数に入れたり引数として渡したりできます。キーワード引数のように名前で渡したいときは、`function connect({ host, port = 80 })` のようにオブジェクトを受け取って分割代入します。

### 配列の操作（map / filter / reduce）

ループを書かずに、配列のメソッドをつなげて処理するのが JavaScript らしい書き方です。`map`・`filter` などは元の配列を変えずに新しい配列を返します。

```js
const tools = [
  { name: "vite", stars: 70000, tags: ["build"] },
  { name: "eslint", stars: 26000, tags: ["lint"] },
  { name: "prettier", stars: 50000, tags: ["format"] },
];

console.log(tools.map((t) => t.name));                      // [ 'vite', 'eslint', 'prettier' ]
console.log(tools.filter((t) => t.stars >= 50000).length);  // 2
console.log(tools.reduce((sum, t) => sum + t.stars, 0));    // 146000
console.log(tools.find((t) => t.name === "eslint")?.stars); // 26000
console.log(tools.some((t) => t.tags.includes("lint")));    // true

const nums = [10, 1, 5];
nums.push(2);                                    // 末尾に追加（元の配列が変わる）
console.log(nums.toSorted((a, b) => a - b));     // [ 1, 2, 5, 10 ]（元の配列は変えない）
console.log(nums.length, nums.at(-1));           // 4 2
console.log([[1, 2], [3]].flat(), Array.from({ length: 3 }, (_, i) => i * 2));
// [ 1, 2, 3 ] [ 0, 2, 4 ]
```

`sort()` は引数なしだと要素を文字列として並べるため、`[10, 1, 5].sort()` は `[1, 10, 5]` になります。数値を並べるときは比較関数 `(a, b) => a - b` を渡します。

### オブジェクトと分割代入・スプレッド構文

```js
const user = { name: "Ann", age: 20 };
user.email = "ann@example.com";               // あとからプロパティを追加できる
console.log(user["name"], user.phone ?? "未登録");  // Ann 未登録
console.log(Object.keys(user));               // [ 'name', 'age', 'email' ]
for (const [key, value] of Object.entries(user)) console.log(key, value);

const { name, age: years, role = "member" } = user;  // 分割代入（別名・既定値つき）
const [first, ...rest] = [1, 2, 3, 4];
console.log(name, years, role, first, rest);         // Ann 20 member 1 [ 2, 3, 4 ]

const updated = { ...user, age: 21 };         // コピーして一部だけ上書き
const merged = [...[1, 2], ...[3]];           // 配列の連結 → [ 1, 2, 3 ]
console.log(user.age, updated.age);           // 20 21

const key = "lang";
const obj = { [key]: "js", greet() { return "hi"; } };  // 計算されたキーとメソッドの省略記法
console.log(JSON.stringify(obj), JSON.parse('{"a":1}').a);  // {"lang":"js"} 1
```

スプレッド構文のコピーは 1 段目だけ（浅いコピー）です。入れ子まで丸ごと複製したいときは `structuredClone(obj)` を使います。

### Map と Set

キーに文字列以外も使いたい辞書や、追加・削除を頻繁にする辞書には `Map`、重複のない集まりには `Set` を使います。

```js
const counts = new Map();
counts.set("js", 1).set("ts", 2);
console.log(counts.get("ts"), counts.has("py"), counts.size);  // 2 false 2
for (const [lang, n] of counts) console.log(lang, n);

const tags = new Set(["web", "cli", "web"]);   // 重複は 1 つにまとまる
tags.add("ai");
console.log([...tags], tags.has("cli"));       // [ 'web', 'cli', 'ai' ] true
console.log([...new Set([3, 1, 3, 2, 1])]);    // [ 3, 1, 2 ]（配列の重複を除く定番）
```

### クラス

```js
class Counter {
  #value;                    // # で始まるフィールドはクラスの外から触れない
  static created = 0;        // クラス自体が持つ値

  constructor(start = 0) {
    this.#value = start;
    Counter.created++;
  }

  increment(step = 1) {
    this.#value += step;
    return this;
  }

  get value() {              // ゲッター: c.value で読める
    return this.#value;
  }

  toString() {
    return `Counter(${this.#value})`;
  }
}

const c = new Counter().increment().increment(5);
console.log(c.value, `${c}`, Counter.created);  // 6 Counter(6) 1

class StepCounter extends Counter {
  constructor(step) {
    super(0);                // 親のコンストラクタを呼ぶ
    this.step = step;
  }

  increment() {
    return super.increment(this.step);
  }
}

console.log(new StepCounter(10).increment().increment().value);  // 20
```

### モジュール（import / export）

ファイルごとに `export` した値を、別のファイルから `import` して使います。Node.js で ES モジュールとして扱うには、`package.json` に `"type": "module"` を書きます（または拡張子を `.mjs` にします）。

```json
{
  "type": "module"
}
```

```js
// utils.js
export function slugify(text) {
  return text.trim().toLowerCase().split(/\s+/).join("-");
}

export const VERSION = "1.0.0";

export default function hello(name) {   // default export は 1 ファイルに 1 つ
  return `Hello, ${name}`;
}
```

```js
// main.js
import hello, { slugify, VERSION } from "./utils.js";
import { readFile } from "node:fs/promises";   // Node.js の標準モジュール

console.log(slugify("Hello Stacklas"), VERSION, hello("JS"));  // hello-stacklas 1.0.0 Hello, JS

const pkg = JSON.parse(await readFile("package.json", "utf8"));  // モジュールではトップレベルで await できる
console.log(pkg.type);  // module
```

ブラウザでは `<script type="module" src="main.js"></script>` と書くと同じ構文が使えます。外部ライブラリは `npm install` で入れて、パッケージ名で `import` します。

```sh
npm init -y
npm install dayjs
```

### 例外処理

`throw` で投げた例外は `try...catch` で受け取ります。投げるのは `Error`（やその仲間の `TypeError`、`RangeError` など）のオブジェクトにします。

```js
function parsePort(text) {
  const port = Number(text);
  if (!Number.isInteger(port)) {
    throw new TypeError(`数値ではありません: ${JSON.stringify(text)}`);
  }
  if (port <= 0 || port >= 65536) {
    throw new RangeError(`範囲外のポート番号: ${port}`);
  }
  return port;
}

try {
  parsePort("http");
} catch (e) {
  console.log(`${e.name}: ${e.message}`);  // TypeError: 数値ではありません: "http"
} finally {
  console.log("必ず実行");
}
```

独自の例外は `Error` を継承して作ります。`cause` に元の例外を入れておくと、原因をたどれます。

```js
class ConfigError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "ConfigError";
  }
}

try {
  try {
    parsePort("99999");
  } catch (e) {
    throw new ConfigError("設定の読み込みに失敗", { cause: e });
  }
} catch (e) {
  console.log(e.name, e.message, "/", e.cause.message);
  // ConfigError 設定の読み込みに失敗 / 範囲外のポート番号: 99999
}
```

### Promise と async / await

時間のかかる処理（タイマー、ファイル、通信）は結果を `Promise` で返します。`async` 関数の中で `await` を付けると、結果が出るまで待ってから次の行に進みます。待っている間も他の処理は止まりません。

```js
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function task(name, ms) {
  await sleep(ms);
  return `${name} 完了`;
}

const results = await Promise.all([task("A", 1000), task("B", 1000), task("C", 1000)]);
console.log(results);  // [ 'A 完了', 'B 完了', 'C 完了' ]（約 1 秒で 3 つとも終わる）

task("D", 100).then((msg) => console.log(msg));  // then でも結果を受け取れる
console.log("こちらが先に表示される");
```

関数の外で `await` を書けるのは ES モジュールの中だけです（前の節の `"type": "module"` か `.mjs`）。`Promise.all` は 1 つでも失敗するとまとめて失敗します。全部の結果（成功・失敗）がほしいときは `Promise.allSettled` を使います。

### fetch で API を呼ぶ

`fetch` はブラウザでも Node.js でも使える HTTP クライアントです。404 や 500 が返っても例外にはならないので、`res.ok` を自分で確認します。

```js
async function getRepo(name) {
  const res = await fetch(`https://api.github.com/repos/${name}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();                     // 本文を JSON として読む（これも Promise）
}

try {
  const repo = await getRepo("nodejs/node");
  console.log(repo.full_name, repo.stargazers_count);
} catch (e) {
  console.error("取得に失敗:", e.message);
}

const res = await fetch("https://httpbin.org/post", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ name: "Ann" }),
  signal: AbortSignal.timeout(5000),     // 5 秒で打ち切る
});
```

### DOM の基本

ブラウザでは `document` から HTML の要素を取得・作成して画面を書き換えます。次の HTML と JavaScript を同じフォルダに置き、HTML をブラウザで開きます（モジュールを読み込むため、`npx serve` などのローカルサーバー経由で開いてください）。

```html
<button id="add">追加</button>
<ul id="list"></ul>
<script type="module" src="app.js"></script>
```

```js
// app.js
const button = document.querySelector("#add");
const list = document.querySelector("#list");
let count = 0;

button.addEventListener("click", () => {
  count++;
  const li = document.createElement("li");
  li.textContent = `項目 ${count}（クリックで削除）`;
  li.classList.add("item");
  list.append(li);
});

list.addEventListener("click", (event) => {   // イベント委譲: 親でまとめて受け取る
  if (event.target.matches(".item")) event.target.remove();
});
```

文字を入れるときは `textContent` を使います。`innerHTML` に利用者の入力をそのまま入れると、タグやスクリプトとして解釈されてしまい XSS（クロスサイトスクリプティング）の原因になります。

### 練習問題

ツールの一覧からタグごとの件数を数え、多い順に上位 3 件を `[タグ, 件数]` の配列で返す関数 `topTags(tools)` を書いてみましょう。

<details>
<summary>解答例</summary>

```js
function topTags(tools, n = 3) {
  const counts = new Map();
  for (const tag of tools.flatMap((t) => t.tags)) {
    counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, n);
}

const tools = [
  { name: "vite", tags: ["build", "dev-server"] },
  { name: "esbuild", tags: ["build", "bundler"] },
  { name: "rollup", tags: ["bundler", "build"] },
  { name: "eslint", tags: ["lint"] },
];

console.log(topTags(tools));
// [ [ 'build', 3 ], [ 'bundler', 2 ], [ 'dev-server', 1 ] ]
```

</details>
