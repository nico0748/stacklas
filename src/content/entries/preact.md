---
name:
  en: Preact
aliases:
  - preactjs
  - preact/compat
category:
  main: web
  sub: frontend
tags:
  - oss
  - library
icon: si:preact
summary:
  ja: React互換APIを持つ約3KBの軽量UIライブラリ。preact/compat経由で多くのReact向けライブラリをそのまま使え、状態管理にはSignals（@preact/signals）も使える。バンドルサイズを抑えたい場面や埋め込みウィジェットで定番。
  en: Fast 3kB React alternative with the same modern API.
useCases:
  - React に近い書き方でバンドルサイズを小さくしたいとき
  - 他社サイトに埋め込む軽量なウィジェットを作りたいとき
  - Signals で細かく状態を更新したいとき
links:
  website: https://preactjs.com/
  repo: https://github.com/preactjs/preact
  docs: https://preactjs.com/guide/v11/getting-started
sources:
  github: preactjs/preact
  npm: preact
platforms:
  - web
languages:
  - javascript
  - typescript
relations:
  alternatives:
    - react
  pairs:
    - vite
---

### プロジェクト作成

Vite ベースのテンプレートで作成

```sh
npm init preact
```

既存の Vite テンプレートから作る場合

```sh
npm create vite@latest my-app -- --template preact-ts
```

### コンポーネント

フックは `preact/hooks` から読み込む

```jsx
import { render } from 'preact';
import { useState } from 'preact/hooks';

function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}

render(<Counter />, document.getElementById('app'));
```

### Signals

値の変更箇所だけを再描画する

```jsx
import { signal } from '@preact/signals';

const count = signal(0);

export const Counter = () => <button onClick={() => count.value++}>{count}</button>;
```
