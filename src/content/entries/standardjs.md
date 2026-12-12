---
name:
  en: StandardJS
aliases:
  - standard
  - JavaScript Standard Style
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: si:standardjs
summary:
  ja: 設定不要のJavaScriptスタイルガイド兼Linter兼フォーマッタ。セミコロンなし・2スペースなどのルールが固定で、設定ファイルを持たない。ESLint 8ベースのまま更新が停滞しており、Flat Config対応のコミュニティ後継としてneostandardがある。
  en: JavaScript Style Guide, with linter & automatic code fixer.
useCases:
  - 設定ファイルを持たずに JavaScript のスタイルを統一したいとき
  - セミコロンなしのスタイルを採用する既存プロジェクトを保守したいとき
  - 小さな npm パッケージで Lint 設定を考えずに済ませたいとき
links:
  website: https://standardjs.com/
  repo: https://github.com/standard/standard
sources:
  github: standard/standard
  npm: standard
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
relations:
  depends:
    - eslint
  alternatives:
    - prettier
---

### よく使うコマンド

インストール

```sh
npm install --save-dev standard
```

チェック

```sh
npx standard
```

自動修正

```sh
npx standard --fix
```

### package.json

グローバル変数や除外パスを指定

```json
{
  "standard": {
    "globals": ["describe", "it"],
    "ignore": ["dist/"]
  }
}
```
