---
name:
  en: Stylelint
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: si:stylelint
summary:
  ja: CSS/SCSS/Lessなどのスタイルシート向けLinter。エラーや規約違反を検出し、多くのルールは自動修正できる。共有設定とプラグインで拡張可能。
  en: A mighty CSS linter that helps you avoid errors and enforce conventions.
links:
  website: https://stylelint.io/
  repo: https://github.com/stylelint/stylelint
sources:
  github: stylelint/stylelint
  npm: stylelint
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
relations:
  pairs:
    - prettier
  depends:
    - nodejs
---

### セットアップ

標準設定で初期化

```sh
npm init stylelint
```

```json
{
  "extends": ["stylelint-config-standard"]
}
```

### 実行

検査と自動修正

```sh
npx stylelint "**/*.css"
npx stylelint "**/*.css" --fix
```
