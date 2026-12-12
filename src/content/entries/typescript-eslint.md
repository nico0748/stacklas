---
name:
  en: typescript-eslint
aliases:
  - "@typescript-eslint"
  - tseslint
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - library
summary:
  ja: ESLintでTypeScriptを解析・Lintするためのパーサーとルール集。TypeScriptの型情報を使ったルール（未処理のPromiseや危険なanyの検出など）が使えるのが特徴で、TypeScriptプロジェクトでESLintを使う場合の事実上の標準。
  en: Powerful static analysis for JavaScript and TypeScript.
useCases:
  - 既存のESLintプラグイン資産を活かしてTypeScriptを検査したいとき
  - awaitし忘れたPromiseなど型情報が必要なバグをLintで防ぎたいとき
  - anyの乱用をルールで制限して型安全性を保ちたいとき
links:
  website: https://typescript-eslint.io/
  repo: https://github.com/typescript-eslint/typescript-eslint
  docs: https://typescript-eslint.io/getting-started
sources:
  github: typescript-eslint/typescript-eslint
  npm: typescript-eslint
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - javascript
relations:
  depends:
    - eslint
    - typescript
  alternatives:
    - biome
    - oxlint
---

### 導入

```sh
npm install --save-dev eslint @eslint/js typescript typescript-eslint
```

### 設定（eslint.config.mjs）

推奨ルールを有効化

```js
import eslint from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  eslint.configs.recommended,
  tseslint.configs.recommended,
);
```

型情報を使うルール（Typed Linting）を有効化

```js
export default defineConfig(
  eslint.configs.recommended,
  tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
);
```

### 実行

```sh
npx eslint .
```
