---
name:
  en: VitePress
aliases:
  - vitepress
category:
  main: web
  sub: frontend
tags:
  - oss
  - framework
  - cli
icon: si:vitepress
summary:
  ja: VueとViteで動くドキュメント向け静的サイトジェネレーター。Markdown中心で設定が少なく、起動・HMRが速い。Vue・Vite・Vitestなど多くのOSSの公式ドキュメントで使われており、Markdown内でVueコンポーネントも使える。
  en: Vite & Vue powered static site generator.
useCases:
  - Vue や Vite の OSS のような公式ドキュメントを作りたいとき
  - 少ない設定で Markdown 中心のドキュメントを公開したいとき
  - Markdown 内で Vue コンポーネントを使いたいとき
links:
  website: https://vitepress.dev/
  repo: https://github.com/vuejs/vitepress
  docs: https://vitepress.dev/guide/what-is-vitepress
sources:
  github: vuejs/vitepress
  npm: vitepress
platforms:
  - web
languages:
  - typescript
  - javascript
relations:
  depends:
    - vue
    - vite
  alternatives:
    - docusaurus
---

### セットアップ

インストールして対話式で初期化

```sh
npm add -D vitepress
npx vitepress init
```

開発サーバー / ビルド / プレビュー（init が追加するスクリプト）

```sh
npm run docs:dev
npm run docs:build
npm run docs:preview
```

### 設定

`.vitepress/config.mts` でナビゲーションとサイドバーを定義

```ts
import { defineConfig } from 'vitepress';

export default defineConfig({
  title: 'My Docs',
  themeConfig: {
    nav: [{ text: 'Guide', link: '/guide/' }],
    sidebar: [{ text: 'Guide', items: [{ text: 'Intro', link: '/guide/' }] }],
  },
});
```
