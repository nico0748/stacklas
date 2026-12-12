---
name:
  en: GSAP
aliases:
  - gsap
  - GreenSock
  - ScrollTrigger
category:
  main: web
  sub: frontend
tags:
  - library
icon: si:gsap
summary:
  ja: タイムライン制御に強いJavaScriptアニメーションライブラリ。CSS・SVG・Canvasなど何でも動かせ、ScrollTriggerなどのプラグインでスクロール連動演出も作れる。Webflow傘下となり2025年から全プラグイン込みで商用も無料だが、OSSではなく独自ライセンス。
  en: A wildly robust JavaScript animation library built for professionals.
useCases:
  - タイムラインで複雑なアニメーションを細かく制御したいとき
  - スクロールに連動した演出を作りたいとき
  - SVG や Canvas の要素をなめらかに動かしたいとき
links:
  website: https://gsap.com/
  repo: https://github.com/greensock/GSAP
  docs: https://gsap.com/docs/v3/
sources:
  github: greensock/GSAP
  npm: gsap
license: GSAP Standard License
platforms:
  - web
languages:
  - javascript
---

### インストール

```sh
npm install gsap
```

### 基本のアニメーション

```js
import { gsap } from 'gsap';

gsap.to('.box', { x: 200, rotation: 360, duration: 1 });
gsap.from('.item', { opacity: 0, y: 40, stagger: 0.1 });
```

### タイムライン

```js
const tl = gsap.timeline({ defaults: { duration: 0.5 } });
tl.to('.a', { x: 100 }).to('.b', { y: 50 }, '<');
```

### スクロール連動

```js
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

gsap.to('.panel', { x: 300, scrollTrigger: { trigger: '.panel', scrub: true } });
```
