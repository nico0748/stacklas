---
name:
  en: Qwik
aliases:
  - qwikjs
  - Qwik City
  - '@builder.io/qwik'
  - '@qwik.dev/core'
category:
  main: web
  sub: frontend
tags:
  - oss
  - framework
  - cli
icon: devicon:qwik/qwik-original.svg
summary:
  ja: 「リジューマビリティ」でハイドレーションを省き、操作されたときに必要なJavaScriptだけを遅延ロードするWebフレームワーク。ルーティング・SSRはQwik City（v2ではQwik Router）が担う。v2はパッケージ名が@qwik.dev/coreに変わり、2026年12月時点でRC段階。
  en: Instant-loading web apps, without effort.
useCases:
  - ハイドレーションを省いて初期表示を速くしたいとき
  - 大規模なページでも読み込む JavaScript を最小限にしたいとき
links:
  website: https://qwik.dev/
  repo: https://github.com/QwikDev/qwik
  docs: https://qwik.dev/docs/
sources:
  github: QwikDev/qwik
  npm: '@builder.io/qwik'
platforms:
  - web
languages:
  - typescript
  - javascript
relations:
  alternatives:
    - nextjs
    - astro
  pairs:
    - vite
---

### プロジェクト作成

対話式で作成して開発サーバーを起動

```sh
npm create qwik@latest
cd qwik-app
npm start
```

デプロイ先アダプター・連携を追加

```sh
npm run qwik add
```

### コンポーネント

`useSignal` で状態を持ち、イベントハンドラは `$` 付きで書く

```tsx
import { component$, useSignal } from '@builder.io/qwik';

export default component$(() => {
  const count = useSignal(0);
  return <button onClick$={() => count.value++}>{count.value}</button>;
});
```
