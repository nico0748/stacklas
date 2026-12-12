---
name:
  en: Tailwind CSS
aliases:
  - tailwind
category:
  main: web
  sub: css
tags:
  - oss
  - framework
icon: devicon:tailwindcss/tailwindcss-original.svg
summary:
  ja: ユーティリティクラスを組み合わせてスタイリングするCSSフレームワーク。使ったクラスだけを出力するので軽量。
  en: Utility-first CSS framework.
useCases:
  - CSS ファイルを書かずに HTML 上で直接スタイリングしたいとき
  - デザインシステムの余白や色をユーティリティで統一したいとき
  - 使ったクラスだけを出力して CSS を軽くしたいとき
links:
  website: https://tailwindcss.com/
  repo: https://github.com/tailwindlabs/tailwindcss
  docs: https://tailwindcss.com/docs
sources:
  github: tailwindlabs/tailwindcss
  npm: tailwindcss
platforms:
  - web
languages:
  - javascript
relations:
  pairs:
    - vite
---

### Vite プロジェクトに導入（v4）

インストール

```sh
npm install tailwindcss @tailwindcss/vite
```

CSS に読み込み

```css
@import "tailwindcss";
```
