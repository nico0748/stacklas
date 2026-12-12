---
name:
  en: JavaScript
aliases:
  - JS
  - ECMAScript
category:
  main: languages
  sub: language
tags:
  - spec
icon: devicon:javascript/javascript-original.svg
summary:
  ja: ブラウザが標準で実行するスクリプト言語で、Node.js・Deno・Bunによりサーバーやツールでも使われる。言語仕様はEcma InternationalのTC39がECMAScriptとして策定し、毎年6月ごろに新しい版（ES2025など）が承認される。型が欲しい場合はTypeScriptで書いてJavaScriptへ変換するのが一般的。
  en: The programming language of the web, standardized as ECMAScript.
useCases:
  - ブラウザで動くWebページに動きや対話性を加えたいとき
  - フロントエンドとサーバーを同じ言語で書きたいとき
  - ビルドなしで手早く動くスクリプトを書きたいとき
links:
  website: https://tc39.es/ecma262/
  repo: https://github.com/tc39/ecma262
  docs: https://developer.mozilla.org/ja/docs/Web/JavaScript
sources:
  github: tc39/ecma262
  versionFrom: none
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - javascript
relations:
  pairs:
    - typescript
    - nodejs
    - deno
    - bun
---

### 実行

ファイルを実行（変更を監視して再実行するなら `--watch`）

```sh
node app.js
node --watch app.js
```

1行だけ評価する

```sh
node -e 'console.log([1, 2, 3].map((n) => n * 2))'
```

### 変数と分割代入

再代入しないものは `const`、するものは `let`（`var` は使わない）

```js
const user = { name: "Alice", age: 30, role: "admin" };
const { name, age = 0, ...rest } = user;   // 分割代入・既定値・残り
const updated = { ...user, age: 31 };      // コピーして一部を上書き
const [first, ...others] = [1, 2, 3];
```

### null / undefined の扱い

`?.` で途中が null でも止め、`??` で null / undefined のときだけ既定値を使う

```js
const city = user.address?.city ?? "不明";
const len = list?.length ?? 0;
options.timeout ??= 3000;   // 未設定のときだけ代入
```

### 配列とオブジェクト

よく使う配列メソッド（`toSorted` などは元の配列を変更しない）

```js
const items = [
  { name: "apple", type: "fruit", price: 120 },
  { name: "carrot", type: "vegetable", price: 80 },
];
const names = items.map((i) => i.name);
const cheap = items.filter((i) => i.price < 100);
const total = items.reduce((sum, i) => sum + i.price, 0);
const sorted = items.toSorted((a, b) => a.price - b.price);
const last = items.at(-1);
const byType = Object.groupBy(items, (i) => i.type);
```

オブジェクトを配列に変換して加工し、オブジェクトに戻す

```js
const prices = { apple: 120, carrot: 80 };
const taxed = Object.fromEntries(
  Object.entries(prices).map(([k, v]) => [k, Math.round(v * 1.1)]),
);
```

Set の集合演算（ES2025）

```js
const a = new Set([1, 2, 3]);
const b = new Set([2, 3, 4]);
a.union(b);        // Set {1, 2, 3, 4}
a.intersection(b); // Set {2, 3}
a.difference(b);   // Set {1}
```

### 非同期処理

`async` / `await` と `fetch` で JSON を取得する

```js
async function getUser(id) {
  const res = await fetch(`/api/users/${id}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
```

複数の処理を並列に待つ（`await` は async 関数の中かモジュールのトップレベルで使える）

```js
const [u1, u2] = await Promise.all([getUser(1), getUser(2)]);
```

### モジュール（ES Modules）

名前付き export と default export

```js
// math.js
export function add(a, b) {
  return a + b;
}
export default class Calculator {}
```

import と、必要になったときに読み込む動的 import

```js
import Calculator, { add } from "./math.js";

const { format } = await import("./format.js");
```

ブラウザでモジュールとして読み込む（HTML の解析を止めず、解析後に実行される）

```html
<script type="module" src="/main.js"></script>
```
