---
name:
  en: Motion
aliases:
  - framer-motion
  - Framer Motion
  - motion/react
  - motion-v
category:
  main: web
  sub: frontend
tags:
  - oss
  - library
icon: devicon:motion/motion-original.svg
summary:
  ja: React・JavaScript・Vue向けのアニメーションライブラリ（旧Framer Motion）。animate・exit・layoutなどのpropsを書くだけで、宣言的にアニメーションやレイアウト遷移、ジェスチャーを付けられる。ハードウェアアクセラレーションを使うハイブリッドエンジンを持つ。
  en: A modern animation library for JavaScript, React and Vue.
useCases:
  - React のコンポーネントに宣言的にアニメーションを付けたいとき
  - 要素の削除時やレイアウト変化をなめらかに見せたいとき
  - ドラッグなどのジェスチャー操作を付けたいとき
links:
  website: https://motion.dev/
  repo: https://github.com/motiondivision/motion
  docs: https://motion.dev/docs
sources:
  github: motiondivision/motion
  npm: motion
platforms:
  - web
languages:
  - typescript
  - javascript
relations:
  pairs:
    - react
  alternatives:
    - gsap
---

### インストール

```sh
npm install motion
```

### React

```tsx
import { motion, AnimatePresence } from 'motion/react';

<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, x: 100 }} transition={{ duration: 0.5 }} />;

<AnimatePresence>
  {open && <motion.div key="modal" exit={{ opacity: 0 }} />}
</AnimatePresence>;
```

### JavaScript

```js
import { animate } from 'motion';

animate('#box', { x: 100, rotate: 45 }, { duration: 0.6 });
```
