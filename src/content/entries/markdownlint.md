---
name:
  en: markdownlint
aliases:
  - markdownlint-cli2
  - markdownlint-cli
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
  - library
summary:
  ja: Markdownの書き方（見出しレベルの飛び、リスト記号の不統一、末尾空白など）を検査するLinter。MD001〜のルールを設定ファイルで個別に調整でき、VS Code拡張やCLI（markdownlint-cli2・markdownlint-cli）から使う。
  en: A Node.js style checker and lint tool for Markdown/CommonMark files.
useCases:
  - Markdown の見出しやリスト記号の書き方を統一したいとき
  - ドキュメントサイトの原稿を CI で自動検査したいとき
  - VS Code で Markdown の書式の乱れをその場で直したいとき
links:
  repo: https://github.com/DavidAnson/markdownlint
  docs: https://github.com/DavidAnson/markdownlint/blob/main/doc/Rules.md
sources:
  github: DavidAnson/markdownlint
  npm: markdownlint
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
relations:
  pairs:
    - prettier
    - vscode
---

### よく使うコマンド（markdownlint-cli2）

node_modules を除くすべての Markdown を検査

```sh
npx markdownlint-cli2 "**/*.md" "#node_modules"
```

自動修正

```sh
npx markdownlint-cli2 --fix "**/*.md" "#node_modules"
```

### 設定（.markdownlint.jsonc）

```jsonc
{
  "default": true,
  // 行の長さ制限を無効化
  "MD013": false,
  // 同じ見出し名は兄弟要素の間だけ禁止
  "MD024": { "siblings_only": true }
}
```

### 一部だけ無効化

```markdown
<!-- markdownlint-disable-next-line MD033 -->
<img src="logo.png" width="64">
```
