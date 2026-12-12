---
name:
  en: XState
aliases:
  - xstate
  - '@xstate/react'
  - Stately
category:
  main: web
  sub: frontend
tags:
  - oss
  - library
icon: si:xstate
summary:
  ja: 有限状態機械とステートチャート（アクターモデル）で複雑なUIロジックやワークフローを記述するライブラリ。状態遷移を図として可視化・編集できるStately Studioがあり、フロントエンドでもNode.jsでも使える。
  en: Actor-based state management and orchestration for complex app logic.
useCases:
  - 複雑な画面遷移やワークフローを状態機械で整理したいとき
  - 状態遷移を図で可視化してチームで共有したいとき
  - 起こりえない状態の組み合わせを防ぎたいとき
links:
  website: https://stately.ai/
  repo: https://github.com/statelyai/xstate
  docs: https://stately.ai/docs/xstate
sources:
  github: statelyai/xstate
  npm: xstate
platforms:
  - web
languages:
  - typescript
  - javascript
relations:
  pairs:
    - react
---

### インストール

```sh
npm install xstate @xstate/react
```

### 状態機械を定義して動かす

```ts
import { createMachine, createActor } from 'xstate';

const toggleMachine = createMachine({
  id: 'toggle',
  initial: 'inactive',
  states: {
    inactive: { on: { TOGGLE: 'active' } },
    active: { on: { TOGGLE: 'inactive' } },
  },
});

const actor = createActor(toggleMachine).start();
actor.subscribe((s) => console.log(s.value));
actor.send({ type: 'TOGGLE' });
```

### React で使う

```tsx
import { useMachine } from '@xstate/react';

const [state, send] = useMachine(toggleMachine);
<button onClick={() => send({ type: 'TOGGLE' })}>{String(state.value)}</button>;
```
