---
name:
  en: XO
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: si:xo
summary:
  ja: Sindre Sorhus製の、厳しめの設定済みESLintラッパー。TypeScript対応やeslint-plugin-unicornなどのプラグインが最初から組み込まれ、設定なしで使える。Flat Config（xo.config.js）に対応し、Prettierとの併用もオプションで切り替えられる。
  en: JavaScript/TypeScript linter (ESLint wrapper) with great defaults.
useCases:
  - 設定を考えずに厳しめのESLintルールをすぐ導入したいとき
  - 個人のnpmパッケージで一貫したコードスタイルを手早く整えたいとき
  - unicornなどのプラグイン込みのESLint設定を一から組みたくないとき
links:
  repo: https://github.com/xojs/xo
  docs: https://github.com/xojs/xo#readme
sources:
  github: xojs/xo
  npm: xo
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
  - typescript
relations:
  depends:
    - eslint
  alternatives:
    - standardjs
    - biome
---

### よく使うコマンド

プロジェクトに追加して xo.config.js を作成

```sh
npm init xo
```

チェック

```sh
npx xo
```

自動修正

```sh
npx xo --fix
```

### 設定（xo.config.js）

```js
/** @type {import('xo').FlatXoConfig} */
const xoConfig = [
  {
    space: true,
    semicolon: false,
    prettier: true,
  },
];

export default xoConfig;
```
