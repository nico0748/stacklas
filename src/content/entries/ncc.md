---
name:
  en: ncc
aliases:
  - "@vercel/ncc"
  - vercel-ncc
category:
  main: web
  sub: build
tags:
  - oss
  - cli
icon: devicon:vercel/vercel-original.svg
summary:
  ja: Vercel製の、Node.jsプロジェクトを依存パッケージごと1つのJavaScriptファイルにまとめるコンパイラ。node_modulesを同梱せずに配布できるため、JavaScriptで書くGitHub Actionsのビルドやサーバーレス関数で定番。内部ではwebpackを使う。
  en: Compile a Node.js project into a single file.
useCases:
  - JS 製の GitHub Actions を node_modules なしで配布したいとき
  - サーバーレス関数を依存ごと 1 ファイルにまとめたいとき
  - Node.js の CLI を単一ファイルで配りたいとき
links:
  repo: https://github.com/vercel/ncc
  docs: https://github.com/vercel/ncc#readme
sources:
  github: vercel/ncc
  npm: "@vercel/ncc"
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
  - typescript
relations:
  depends:
    - nodejs
  pairs:
    - github-actions
---

### よく使うコマンド

1 ファイルにまとめて dist/index.js に出力

```sh
npx @vercel/ncc build index.js -o dist
```

圧縮・ソースマップ・依存のライセンス一覧も出力（GitHub Actions 向け）

```sh
npx @vercel/ncc build src/index.ts -o dist --minify --source-map --license licenses.txt
```

ビルドしてそのまま実行

```sh
npx @vercel/ncc run index.js
```
