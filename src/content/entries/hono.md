---
name:
  en: Hono
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
icon: si:hono
summary:
  ja: Web標準APIの上に作られた小さく高速なWebフレームワーク。Cloudflare Workers、Deno、Bun、Node.jsなど多くのランタイムで動く。
  en: Small, fast web framework built on Web Standards.
useCases:
  - Cloudflare Workers などエッジ環境で軽量な API を書きたいとき
  - 同じコードを Deno・Bun・Node.js のどれでも動かしたいとき
  - Web 標準の Request/Response で小さなバックエンドを書きたいとき
links:
  website: https://hono.dev/
  repo: https://github.com/honojs/hono
sources:
  github: honojs/hono
  npm: hono
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - javascript
---

### よく使うコマンド

新規プロジェクトを作成

```sh
npm create hono@latest
```
