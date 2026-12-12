---
name:
  en: Lit
aliases:
  - lit-element
  - lit-html
  - LitElement
category:
  main: web
  sub: frontend
tags:
  - oss
  - library
icon: si:lit
summary:
  ja: Google発の、標準のWeb Components（カスタム要素・Shadow DOM）を手軽に作るための軽量ライブラリ。フレームワークに依存しない部品を作れるため、デザインシステムや複数フレームワーク混在の環境で使われる。BSD-3-Clause。
  en: Simple. Fast. Web Components.
useCases:
  - フレームワークに依存しない Web Components を作りたいとき
  - 複数フレームワークで共有するデザインシステムの部品を作りたいとき
  - React に依存しない埋め込み用 UI 部品を作りたいとき
links:
  website: https://lit.dev/
  repo: https://github.com/lit/lit
  docs: https://lit.dev/docs/
sources:
  github: lit/lit
  npm: lit
platforms:
  - web
languages:
  - typescript
  - javascript
relations:
  alternatives:
    - react
  pairs:
    - vite
---

### インストール

```sh
npm i lit
```

Vite のテンプレートから作る場合

```sh
npm create vite@latest my-element -- --template lit-ts
```

### カスタム要素を定義

```ts
import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('my-greeting')
export class MyGreeting extends LitElement {
  static styles = css`p { color: steelblue; }`;
  @property() name = 'World';

  render() {
    return html`<p>Hello, ${this.name}!</p>`;
  }
}
```

### 使う

どのフレームワークからでも普通の HTML タグとして使える

```html
<my-greeting name="Lit"></my-greeting>
```
