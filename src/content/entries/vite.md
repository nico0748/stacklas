---
name:
  en: Vite
category:
  main: web
  sub: build
tags:
  - oss
  - cli
icon: si:vite
summary:
  ja: 高速な開発サーバーとビルドを提供するフロントエンドツール。ネイティブESMによる即時起動とHMRが特徴。
  en: Next generation frontend tooling.
useCases:
  - React や Vue の開発環境を素早く立ち上げたいとき
  - webpack の起動や HMR の遅さを解消したいとき
  - SPA やライブラリを少ない設定でビルドしたいとき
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
