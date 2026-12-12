---
name:
  en: MobX
aliases:
  - mobx
  - mobx-react-lite
category:
  main: web
  sub: frontend
tags:
  - oss
  - library
icon: devicon:mobx/mobx-original.svg
summary:
  ja: 観測可能（observable）な状態を変更すると、それに依存する計算値や描画が自動で更新されるリアクティブな状態管理ライブラリ。クラスやオブジェクトをそのまま状態にでき、Reactとはmobx-react-liteで連携する。
  en: Simple, scalable state management.
useCases:
  - クラスやオブジェクトをそのまま状態としてリアクティブに扱いたいとき
  - 状態の変化に合わせて描画を自動で更新したいとき
  - Redux のボイラープレートを避けて状態を管理したいとき
links:
  website: https://mobx.js.org/
  repo: https://github.com/mobxjs/mobx
  docs: https://mobx.js.org/README.html
sources:
  github: mobxjs/mobx
  npm: mobx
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
    - zustand
---

### インストール

```sh
npm install mobx mobx-react-lite
```

### 状態を observable にする

```ts
import { makeAutoObservable } from 'mobx';

class TodoStore {
  todos: string[] = [];
  constructor() { makeAutoObservable(this); }
  add(todo: string) { this.todos.push(todo); }
  get count() { return this.todos.length; }
}

export const store = new TodoStore();
```

### React で描画

`observer` で包むと参照した値の変更時だけ再描画される

```tsx
import { observer } from 'mobx-react-lite';

const TodoCount = observer(() => <p>{store.count} todos</p>);
```
