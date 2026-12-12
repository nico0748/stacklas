---
name:
  en: Elm
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:elm/elm-original.svg
summary:
  ja: ブラウザで動くWebアプリのための純粋関数型言語。JavaScriptにコンパイルされ、型検査により実行時例外がほぼ起きないことと、親切なエラーメッセージで知られる。The Elm Architectureは後のReduxなどにも影響を与えた。2019年の0.19.1以降は長く更新が止まっていたが、2026年7月の0.19.2でビルドが高速化し、1.0に向けた小さなリリースが再開された。
  en: A delightful language for reliable web applications that compiles to JavaScript.
useCases:
  - 実行時例外がほぼ起きない安全なWebフロントエンドを作りたいとき
  - 親切なエラーメッセージに導かれて関数型でUIを書きたいとき
  - The Elm Architectureの状態管理を学びたいとき
links:
  website: https://elm-lang.org/
  repo: https://github.com/elm/compiler
  docs: https://guide.elm-lang.org/
sources:
  github: elm/compiler
  versionFrom: github
license: BSD-3-Clause
platforms:
  - web
languages:
  - elm
relations:
  pairs:
    - javascript
  alternatives:
    - typescript
    - react
---

### コンパイラの導入

npm で入れてバージョンを確認

```sh
npm install -g elm
elm --version
```

### プロジェクトとビルド

`elm.json` を作り、開発用サーバーで確認

```sh
elm init
elm reactor          # http://localhost:8000 でファイルを選んで表示
```

JavaScript にコンパイル（本番は `--optimize` を付けて圧縮ツールにかける）

```sh
elm make src/Main.elm --output=main.js
elm make src/Main.elm --optimize --output=main.js
```

### パッケージと REPL

公式のパッケージを追加（`elm.json` の dependencies が更新される）

```sh
elm install elm/http
elm install elm/json
```

対話環境（Node.js が必要。`:exit` で終了）

```sh
elm repl
```
