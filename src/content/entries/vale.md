---
name:
  en: Vale
aliases:
  - vale
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: 文章（プローズ）向けのGo製Linter。Microsoft・Googleのライティングスタイルガイドなどをルール集（スタイル）として取り込み、用語・文体・冗長表現をMarkdown・AsciiDoc・reStructuredTextなどで検査する。ドキュメントチームのdocs-as-codeでよく使われる。
  en: A markup-aware linter for prose built with speed and extensibility in mind.
useCases:
  - 英語ドキュメントをMicrosoftやGoogleのスタイルガイドに沿わせたいとき
  - docs-as-codeでドキュメントの文体チェックをCIに組み込みたいとき
  - AsciiDocやreStructuredTextの文章も同じルールで検査したいとき
links:
  website: https://vale.sh/
  repo: https://github.com/vale-cli/vale
  docs: https://vale.sh/docs
sources:
  github: vale-cli/vale
platforms:
  - linux
  - macos
  - windows
languages:
  - go
---

### 設定（.vale.ini）

Microsoft のスタイルガイドを使う例

```ini
StylesPath = styles
MinAlertLevel = suggestion
Packages = Microsoft

[*.md]
BasedOnStyles = Vale, Microsoft
```

### よく使うコマンド

インストール（macOS）

```sh
brew install vale
```

設定にあるスタイルパッケージをダウンロード

```sh
vale sync
```

文書を検査

```sh
vale README.md docs/
```
