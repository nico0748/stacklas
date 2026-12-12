---
name:
  en: Angular
aliases:
  - angular
  - ng
  - '@angular/core'
  - '@angular/cli'
category:
  main: web
  sub: frontend
tags:
  - oss
  - framework
  - cli
icon: devicon:angular/angular-original.svg
summary:
  ja: Googleが開発するTypeScript前提のフルスタックなフロントエンドフレームワーク。ルーティング・フォーム・DI・テストまで公式に揃い、Signalsとスタンドアロンコンポーネントが標準。旧AngularJS（1.x）とは別物。
  en: The web development framework for building modern apps.
useCases:
  - 大規模な業務アプリを公式の構成で統一して作りたいとき
  - ルーティングやフォーム・DI を外部ライブラリなしで揃えたいとき
  - TypeScript 前提でチーム開発のルールを揃えたいとき
links:
  website: https://angular.dev/
  repo: https://github.com/angular/angular
  docs: https://angular.dev/overview
sources:
  github: angular/angular
  npm: '@angular/core'
platforms:
  - web
languages:
  - typescript
relations:
  depends:
    - nodejs
    - typescript
  alternatives:
    - react
    - vue
---

### プロジェクト作成と開発

Angular CLI をインストール

```sh
npm install -g @angular/cli
```

新規作成して開発サーバーを起動

```sh
ng new my-app
cd my-app
ng serve
```

### コード生成とビルド

コンポーネント・サービスを生成

```sh
ng generate component hero
ng generate service hero
```

本番ビルド / テスト

```sh
ng build
ng test
```

### Signals を使ったコンポーネント

状態を signal で持つスタンドアロンコンポーネント

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-counter',
  template: `<button (click)="count.set(count() + 1)">{{ count() }}</button>`,
})
export class Counter {
  count = signal(0);
}
```
