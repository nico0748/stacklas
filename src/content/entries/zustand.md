---
name:
  en: Zustand
aliases:
  - zustand
category:
  main: web
  sub: frontend
tags:
  - oss
  - library
icon: devicon:zustand/zustand-original.svg
summary:
  ja: フック1つでストアを作れる小さな状態管理ライブラリ。Providerが不要で、セレクターで必要な値だけを購読でき、ボイラープレートが少ない。Reduxより手軽な選択肢としてReactで広く使われている。
  en: Bear necessities for state management in React.
useCases:
  - Provider なしで React の状態を手軽に共有したいとき
  - Redux より少ないコードでストアを作りたいとき
  - セレクターで必要な値だけを購読したいとき
links:
  website: https://zustand.docs.pmnd.rs/
  repo: https://github.com/pmndrs/zustand
  docs: https://zustand.docs.pmnd.rs/learn/getting-started/introduction
sources:
  github: pmndrs/zustand
  npm: zustand
platforms:
  - web
languages:
  - typescript
  - javascript
relations:
  pairs:
    - react
  alternatives:
    - redux
    - jotai
---

### インストール

```sh
npm install zustand
```

### ストアを作る

```ts
import { create } from 'zustand';

type BearState = { bears: number; increase: () => void };

export const useBearStore = create<BearState>()((set) => ({
  bears: 0,
  increase: () => set((state) => ({ bears: state.bears + 1 })),
}));
```

### コンポーネントで使う

セレクターで必要な値だけ購読する

```tsx
const bears = useBearStore((state) => state.bears);
const increase = useBearStore((state) => state.increase);
```

### 永続化

```ts
import { persist } from 'zustand/middleware';

const useStore = create(persist((set) => ({ token: '' }), { name: 'app-storage' }));
```
