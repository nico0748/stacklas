---
name:
  en: Redux
aliases:
  - redux
  - Redux Toolkit
  - RTK
  - '@reduxjs/toolkit'
  - react-redux
category:
  main: web
  sub: frontend
tags:
  - oss
  - library
icon: devicon:redux/redux-original.svg
summary:
  ja: アプリ全体の状態を1つのストアで予測可能に管理する状態管理ライブラリ。現在は公式のRedux Toolkit（createSlice・configureStore・RTK Query）で書くのが標準で、DevToolsによるタイムトラベルデバッグが強み。React以外でも使える。
  en: A predictable state container for JavaScript apps.
useCases:
  - 大規模なアプリの状態を 1 つのストアで予測可能に管理したいとき
  - DevTools のタイムトラベルで状態の変化を追いたいとき
  - RTK Query で API のキャッシュも状態管理に含めたいとき
links:
  website: https://redux.js.org/
  repo: https://github.com/reduxjs/redux
  docs: https://redux-toolkit.js.org/
sources:
  github: reduxjs/redux
  npm: redux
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
npm install @reduxjs/toolkit react-redux
```

### スライスとストア

```ts
import { configureStore, createSlice } from '@reduxjs/toolkit';

const counterSlice = createSlice({
  name: 'counter',
  initialState: { value: 0 },
  reducers: {
    increment: (state) => { state.value += 1; },
  },
});

export const { increment } = counterSlice.actions;
export const store = configureStore({ reducer: { counter: counterSlice.reducer } });
```

### React から使う

```tsx
import { Provider, useDispatch, useSelector } from 'react-redux';

<Provider store={store}><App /></Provider>;

const value = useSelector((s: RootState) => s.counter.value);
const dispatch = useDispatch();
dispatch(increment());
```
