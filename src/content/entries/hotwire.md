---
name:
  en: Hotwire
aliases:
  - Turbo
  - Stimulus
  - '@hotwired/turbo'
  - '@hotwired/stimulus'
  - turbo-rails
category:
  main: web
  sub: frontend
tags:
  - oss
  - framework
icon: si:hotwire
summary:
  ja: JSONではなくHTMLをサーバーから送ってページを更新する手法と、そのためのライブラリ群（Turbo・Stimulus）。Turbo Drive/Frames/Streamsで部分更新やリアルタイム更新を行い、Stimulusで小さなJSの振る舞いをHTMLに付ける。Rails 7以降の標準フロントエンド。
  en: An alternative approach to building modern web applications without using much JavaScript by sending HTML instead of JSON over the wire.
useCases:
  - Rails で SPA を作らずに画面の部分更新をしたいとき
  - サーバーから HTML を送ってリアルタイム更新したいとき
  - Stimulus で HTML に小さな振る舞いを付けたいとき
links:
  website: https://hotwired.dev/
  repo: https://github.com/hotwired/turbo
  docs: https://turbo.hotwired.dev/handbook/introduction
sources:
  github: hotwired/turbo
  npm: '@hotwired/turbo'
platforms:
  - web
languages:
  - javascript
relations:
  pairs:
    - rails
  alternatives:
    - htmx
---

### 導入

Rails 7 以降の新規アプリには最初から入っている。他の環境では npm で入れる

```sh
npm install @hotwired/turbo @hotwired/stimulus
```

### Turbo Frames

フレーム内のリンク・フォームの結果で、その部分だけを置き換える

```html
<turbo-frame id="message_1">
  <a href="/messages/1/edit">Edit</a>
</turbo-frame>
```

### Stimulus

コントローラーを生成（Rails）

```sh
bin/rails generate stimulus hello
```

```js
import { Controller } from '@hotwired/stimulus';

export default class extends Controller {
  static targets = ['name'];
  greet() { console.log(`Hello, ${this.nameTarget.value}!`); }
}
```

```html
<div data-controller="hello">
  <input data-hello-target="name">
  <button data-action="click->hello#greet">Greet</button>
</div>
```
