---
name:
  en: Vite
category:
  main: web
  sub: build
tags:
  - oss
  - cli
icon: devicon:vite/vite-original.svg
summary:
  ja: 高速な開発サーバーとビルドを提供するフロントエンドツール。ネイティブESMによる即時起動とHMRが特徴。
  en: Next generation frontend tooling.
links:
  website: https://vite.dev/
  repo: https://github.com/vitejs/vite
sources:
  github: vitejs/vite
  npm: vite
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
---

### よく使うコマンド

テンプレートから作成

```sh
npm create vite@latest my-app -- --template react-ts
```

開発サーバー

```sh
npx vite
```

本番ビルドとプレビュー

```sh
npx vite build
npx vite preview
```
