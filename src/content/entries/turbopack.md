---
name:
  en: Turbopack
category:
  main: web
  sub: build
tags:
  - oss
summary:
  ja: Vercel製のRust製インクリメンタルバンドラ。Next.jsに同梱され、Next.js 16からdev/buildの既定バンドラ。単体のCLIやnpmパッケージは提供されておらず、Next.js以外では使えない。
  en: An incremental bundler optimized for JavaScript and TypeScript, written in Rust, and built into Next.js.
useCases:
  - Next.js の開発サーバーやビルドを高速化したいとき
  - 大規模な Next.js アプリで HMR の待ち時間を減らしたいとき
links:
  website: https://nextjs.org/docs/app/api-reference/turbopack
  repo: https://github.com/vercel/next.js/tree/canary/turbopack
sources:
  versionFrom: none
license: MIT
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
  - javascript
  - typescript
relations:
  depends:
    - nextjs
  alternatives:
    - webpack
---

### Next.js で使う

開発サーバー / 本番ビルド（Next.js 16 以降は既定で Turbopack）

```sh
next dev
next build
```

webpack に戻す

```sh
next dev --webpack
next build --webpack
```

### 設定（next.config.ts）

```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  turbopack: {
    resolveAlias: { underscore: 'lodash' },
    rules: {
      '*.svg': { loaders: ['@svgr/webpack'], as: '*.js' },
    },
  },
};

export default nextConfig;
```
