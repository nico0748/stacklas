---
name:
  en: textlint
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: テキストやMarkdown向けのプラグイン型Linter。ルールをnpmパッケージとして組み合わせて使い、日本語の技術文書向けプリセット（ja-technical-writing）や表記ゆれ・用語チェック（prh）が充実しているため、日本のドキュメント・技術書・ブログ執筆で広く使われる。
  en: The pluggable natural language linter for text and markdown.
useCases:
  - 日本語の技術文書の表記ゆれや冗長な表現を検出したいとき
  - 技術書やブログ記事の原稿をMarkdownのまま校正したいとき
  - prhの辞書で製品名や用語の表記を統一したいとき
links:
  website: https://textlint.org/
  repo: https://github.com/textlint/textlint
sources:
  github: textlint/textlint
  npm: textlint
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - javascript
relations:
  depends:
    - nodejs
  alternatives:
    - vale
  pairs:
    - markdownlint
---

### 導入

日本語技術文書向けのプリセットと一緒にインストール

```sh
npm install --save-dev textlint textlint-rule-preset-ja-technical-writing
```

インストール済みのルールから .textlintrc.json を作成

```sh
npx textlint --init
```

### チェックと修正

```sh
npx textlint "docs/**/*.md"
```

自動修正できるものを修正

```sh
npx textlint --fix "docs/**/*.md"
```

### 設定（.textlintrc.json）

```json
{
  "rules": {
    "preset-ja-technical-writing": {
      "sentence-length": { "max": 120 }
    }
  }
}
```
