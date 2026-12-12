---
name:
  en: SolidJS
aliases:
  - solid
  - solid-js
  - solidstart
category:
  main: web
  sub: frontend
tags:
  - oss
  - library
icon: devicon:solidjs/solidjs-original.svg
summary:
  ja: 仮想DOMを使わず、シグナルによる細粒度リアクティビティでDOMを直接更新するUIライブラリ。JSXで書けReactに近い書き味だが、コンポーネント関数は一度しか実行されない。2026年に2.0が安定版となり、メタフレームワークはSolidStart。
  en: Simple and performant reactivity for building user interfaces.
useCases:
  - React に近い JSX で仮想 DOM なしの高速な UI を作りたいとき
  - 細粒度のリアクティビティで必要な部分だけ更新したいとき
  - SolidStart でフルスタックアプリを作りたいとき
links:
  website: https://www.solidjs.com/
  repo: https://github.com/solidjs/solid
  docs: https://docs.solidjs.com/
sources:
  github: solidjs/solid
  npm: solid-js
platforms:
  - web
languages:
  - javascript
  - typescript
relations:
  alternatives:
    - react
    - svelte
  pairs:
    - vite
---

### プロジェクト作成

テンプレートから作成（SolidStart / Solid + Vite を選択）

```sh
npm create solid@latest my-app
cd my-app
npm install
npm run dev
```

### シグナル

状態は signal、表示はゲッター呼び出しで追跡される。2.0 では DOM への描画は `@solidjs/web` から読み込む

```tsx
import { createSignal } from 'solid-js';
import { render } from '@solidjs/web';

function Counter() {
  const [count, setCount] = createSignal(0);
  return <button onClick={() => setCount((c) => c + 1)}>{count()}</button>;
}

render(() => <Counter />, document.getElementById('app')!);
```

### リスト描画

配列は `<For>` で描画（要素単位で差分更新）

```tsx
import { For } from 'solid-js';

<For each={items()}>{(item) => <li>{item.name}</li>}</For>
```
