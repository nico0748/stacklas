---
name:
  en: Node.js
aliases:
  - node
category:
  main: languages
  sub: runtime
tags:
  - oss
  - server
icon: devicon:nodejs/nodejs-original.svg
summary:
  ja: V8エンジン上で動くJavaScriptランタイム。サーバーサイドJavaScriptとフロントエンドのツールチェーンの基盤。
  en: JavaScript runtime built on V8.
useCases:
  - JavaScriptでWebサーバーやAPIを書きたいとき
  - フロントエンドのビルドツールやnpmパッケージを動かしたいとき
  - JavaScriptでCLIツールを作りたいとき
links:
  website: https://nodejs.org/
  repo: https://github.com/nodejs/node
  docs: https://nodejs.org/docs/latest/api/
sources:
  github: nodejs/node
  tagPattern: '^v?(\d+\.\d+\.\d+)$'
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
  - typescript
---

### よく使うコマンド

スクリプトを実行

```sh
node app.js
```

ファイル変更で自動再起動

```sh
node --watch app.js
```

.env を読み込んで実行

```sh
node --env-file=.env app.js
```

組み込みテストランナー

```sh
node --test
```
