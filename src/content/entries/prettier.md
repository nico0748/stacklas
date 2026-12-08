---
name:
  en: Prettier
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: si:prettier
summary:
  ja: 主張の強いコードフォーマッタ。JS/TS・CSS・HTML・Markdown・YAMLなどを一貫したスタイルに整形する。
  en: Opinionated code formatter.
links:
  website: https://prettier.io/
  repo: https://github.com/prettier/prettier
sources:
  github: prettier/prettier
  npm: prettier
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
  - typescript
---

### よく使うコマンド

整形して上書き

```sh
npx prettier . --write
```

整形済みかチェック（CI向け）

```sh
npx prettier . --check
```
