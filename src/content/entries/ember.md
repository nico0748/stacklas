---
name:
  en: Ember.js
aliases:
  - ember
  - ember-cli
  - ember-source
category:
  main: web
  sub: frontend
tags:
  - oss
  - framework
  - cli
icon: devicon:ember/ember-original.svg
summary:
  ja: 「設定より規約」のフルスタックなSPAフレームワーク。ルーター・データ層（EmberData）・テスト・CLIが揃い、新規アプリはViteでビルドする。LTSリリースと後方互換を重視するため、長期運用の大規模アプリで使われ続けている。
  en: A framework for ambitious web developers.
useCases:
  - 長期運用する大規模な SPA を規約に沿って作りたいとき
  - 既存の Ember アプリを LTS に沿って保守したいとき
  - ルーターやデータ層が揃ったフレームワークで統一したいとき
links:
  website: https://emberjs.com/
  repo: https://github.com/emberjs/ember.js
  docs: https://guides.emberjs.com/
sources:
  github: emberjs/ember.js
  npm: ember-source
platforms:
  - web
languages:
  - javascript
  - typescript
relations:
  depends:
    - nodejs
  alternatives:
    - angular
    - react
---

### プロジェクト作成

CLI を入れて新規作成し、開発サーバー（Vite）を起動

```sh
npm install -g ember-cli
ember new my-app
cd my-app
npm start
```

### コード生成

```sh
ember generate route about
ember generate component user-card
ember generate service session
```

### テスト・ビルド

新規アプリでは package.json のスクリプト経由で Vite と Testem を動かす

```sh
npm test
npm run build
```
