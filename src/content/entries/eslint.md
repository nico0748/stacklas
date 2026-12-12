---
name:
  en: ESLint
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:eslint/eslint-original.svg
summary:
  ja: JavaScript/TypeScriptの定番Linter。ルールとプラグインでバグや好ましくない書き方を検出する。v9からFlat Config（eslint.config.js）が標準。
  en: Pluggable JavaScript linter.
useCases:
  - JavaScript や TypeScript のバグになりやすい書き方を検出したいとき
  - React などのフレームワーク向けルールをプラグインで追加したいとき
  - チーム独自のコーディングルールを自作して強制したいとき
links:
  website: https://eslint.org/
  repo: https://github.com/eslint/eslint
sources:
  github: eslint/eslint
  npm: eslint
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
  - typescript
relations:
  pairs:
    - prettier
    - typescript
---

### よく使うコマンド

設定を対話的に作成

```sh
npm init @eslint/config@latest
```

実行と自動修正

```sh
npx eslint .
npx eslint . --fix
```
