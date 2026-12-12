---
name:
  en: Deno
category:
  main: languages
  sub: runtime
tags:
  - oss
  - cli
icon: si:deno
summary:
  ja: Node.jsの作者が開発したセキュアなJavaScript/TypeScriptランタイム。権限は明示的に許可する方式で、フォーマッタやLinterも内蔵。
  en: Secure-by-default JS/TS runtime.
useCases:
  - ファイルやネットワークへのアクセスを権限で制限して実行したいとき
  - フォーマッタやLinterを別途入れずにTypeScriptで開発したいとき
  - TypeScriptのスクリプトを設定なしで実行したいとき
links:
  website: https://deno.com/
  repo: https://github.com/denoland/deno
  docs: https://docs.deno.com/
sources:
  github: denoland/deno
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
  - typescript
relations:
  alternatives:
    - nodejs
---

### よく使うコマンド

ネットワーク許可つきで実行

```sh
deno run --allow-net server.ts
```

整形・Lint・テスト

```sh
deno fmt
deno lint
deno test
```
