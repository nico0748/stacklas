---
name:
  en: Jotai
aliases:
  - jotai
category:
  main: web
  sub: frontend
tags:
  - oss
  - library
summary:
  ja: 「atom」単位で状態を定義して組み合わせるReact向けの軽量状態管理ライブラリ。useStateに近い書き味で、派生atomや非同期atomも作れ、使われているatomの変更だけが再描画される。Zustandと同じpmndrs製。
  en: Primitive and flexible state management for React.
useCases:
  - React で useState に近い書き味のまま状態を共有したいとき
  - 状態を小さな atom 単位で組み合わせて管理したいとき
  - 必要な部分だけを再描画させたいとき
links:
  website: https://jotai.org/
  repo: https://github.com/pmndrs/jotai
  docs: https://jotai.org/docs/introduction
sources:
  github: pmndrs/jotai
  npm: jotai
platforms:
  - web
languages:
  - typescript
  - javascript
relations:
  depends:
    - react
---

### インストール

```sh
npm install jotai
```

### atom を作って使う

```tsx
import { atom, useAtom } from 'jotai';

const countAtom = atom(0);

function Counter() {
  const [count, setCount] = useAtom(countAtom);
  return <button onClick={() => setCount((c) => c + 1)}>{count}</button>;
}
```

### 派生 atom

他の atom から計算される読み取り専用 atom

```ts
import { useAtomValue } from 'jotai';

const doubledAtom = atom((get) => get(countAtom) * 2);
const doubled = useAtomValue(doubledAtom);
```
