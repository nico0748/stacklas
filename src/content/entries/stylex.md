---
name:
  en: StyleX
aliases:
  - '@stylexjs/stylex'
  - stylexjs
category:
  main: web
  sub: css
tags:
  - oss
  - library
summary:
  ja: Metaが開発し、Facebook・Instagram・WhatsAppなどで使われているスタイリングライブラリ。JavaScriptのオブジェクトでスタイルを書き、ビルド時にアトミックなCSSへコンパイルするためランタイムコストがない。スタイルの合成順が決定的で、型安全なテーマ変数を持つ。
  en: The styling system that powers Meta.
useCases:
  - 大規模な React アプリでスタイルの競合や肥大化を防ぎたいとき
  - ランタイムコストのない型安全なスタイルを書きたいとき
  - 型安全なテーマ変数でデザインシステムを作りたいとき
links:
  website: https://stylexjs.com/
  repo: https://github.com/facebook/stylex
  docs: https://stylexjs.com/docs/learn/
sources:
  github: facebook/stylex
  npm: '@stylexjs/stylex'
platforms:
  - web
languages:
  - typescript
  - javascript
relations:
  pairs:
    - react
  alternatives:
    - vanilla-extract
    - tailwindcss
---

### インストール

ランタイムとバンドラー用プラグイン（Babel / PostCSS / unplugin などから選ぶ）

```sh
npm install @stylexjs/stylex
npm install -D @stylexjs/unplugin
```

### スタイルを定義して適用

```tsx
import * as stylex from '@stylexjs/stylex';

const styles = stylex.create({
  root: { padding: 10, borderRadius: 8 },
  active: { backgroundColor: { default: 'lightgray', ':hover': 'gray' } },
});

export function Card({ isActive }: { isActive: boolean }) {
  return <div {...stylex.props(styles.root, isActive && styles.active)} />;
}
```
