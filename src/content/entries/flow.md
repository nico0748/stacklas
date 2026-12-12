---
name:
  en: Flow
aliases:
  - flow-bin
  - Flow type checker
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: Meta製のJavaScript向け静的型チェッカー。型注釈と型推論で型エラーを検出し、React NativeなどMeta社内のコードベースで使われている。外部ではTypeScriptへの移行が進み新規採用は少ない。OCaml製、MITライセンス。リポジトリはmeta/flowに移管済み。
  en: Adds static typing to JavaScript to improve developer productivity and code quality.
useCases:
  - 既存の Flow 型付き JavaScript コードを保守したいとき
  - React Native の古いコードベースで型チェックを続けたいとき
  - Flow から TypeScript への移行前に型エラーを把握したいとき
links:
  website: https://flow.org/
  repo: https://github.com/meta/flow
sources:
  github: meta/flow
  npm: flow-bin
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
relations:
  alternatives:
    - typescript
---

### 導入

```sh
npm install --save-dev flow-bin
npx flow init
```

### 型チェック

ファイル先頭に注釈を付けたものが検査対象

```js
// @flow
function square(n: number): number {
  return n * n;
}
```

チェックを実行（バックグラウンドサーバーが起動する）

```sh
npx flow
```

サーバーを止める

```sh
npx flow stop
```
