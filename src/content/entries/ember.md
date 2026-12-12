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
  ja: 「設定より規約」のフルスタックなSPAフレームワーク。ルーター・データ層（Ember Data）・テスト・CLIが揃い、LTSリリースと後方互換を重視するため長期運用の大規模アプリで使われ続けている。
  en: A framework for ambitious web developers.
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

CLI を入れて新規作成・起動

```sh
npm install -g ember-cli
ember new my-app
cd my-app
ember serve
```

### コード生成

```sh
ember generate route about
ember generate component user-card
ember generate service session
```

### テスト・ビルド

```sh
ember test
ember build --environment=production
```
