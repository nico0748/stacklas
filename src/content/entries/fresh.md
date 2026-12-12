---
name:
  en: Fresh
aliases:
  - deno fresh
  - '@fresh/core'
category:
  main: web
  sub: frontend
tags:
  - oss
  - framework
icon: si:fresh
summary:
  ja: Deno公式のフルスタックWebフレームワーク。基本はサーバーでHTMLを描画し、islands/ に置いたコンポーネントだけをPreactでハイドレーションする「アイランドアーキテクチャ」でJavaScript送信量を抑える。Fresh 2（2025年）でViteにも対応した。
  en: The simple, approachable, productive web framework for Deno.
useCases:
  - Deno でサーバーレンダリングの Web アプリを作りたいとき
  - 必要な部品だけ Preact で動かして JavaScript を減らしたいとき
  - Deno Deploy に軽量なフルスタックアプリを載せたいとき
links:
  website: https://usefresh.dev/
  repo: https://github.com/denoland/fresh
  docs: https://usefresh.dev/docs/introduction
sources:
  github: denoland/fresh
platforms:
  - web
languages:
  - typescript
relations:
  depends:
    - deno
    - preact
  alternatives:
    - astro
---

### プロジェクト作成

```sh
deno run -Ar jsr:@fresh/init
cd fresh-project
deno task dev
```

本番ビルド

```sh
deno task build
```

### アイランド

`islands/` 配下のコンポーネントだけがクライアントで動く

```tsx
// islands/Counter.tsx
import { useSignal } from '@preact/signals';

export default function Counter() {
  const count = useSignal(0);
  return <button onClick={() => count.value++}>{count}</button>;
}
```
