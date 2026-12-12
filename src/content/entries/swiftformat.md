---
name:
  en: SwiftFormat
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: Nick Lockwood製のSwiftコードフォーマッタ。インデントや空白だけでなく、冗長なselfの削除など多数のルールでコードを書き換える。CLI・Xcodeソース拡張・SPMプラグインで使え、Apple公式のswift-format（Swift 6ツールチェーンに同梱）とは別物。
  en: A command-line tool and Xcode Extension for formatting Swift code.
useCases:
  - Swift コードの書式や冗長な self をまとめて整えたいとき
  - Xcode のソース拡張からその場で Swift を整形したいとき
  - SPM プラグインで iOS プロジェクトの整形を自動化したいとき
links:
  repo: https://github.com/nicklockwood/SwiftFormat
  docs: https://github.com/nicklockwood/SwiftFormat/blob/main/Rules.md
sources:
  github: nicklockwood/SwiftFormat
platforms:
  - macos
  - linux
languages:
  - swift
relations:
  pairs:
    - swift
---

### よく使うコマンド

インストール

```sh
brew install swiftformat
```

カレントディレクトリ以下を整形

```sh
swiftformat .
```

変更せずに違反だけ報告（CI 向け）

```sh
swiftformat --lint .
```

### 設定（.swiftformat）

```text
--swiftversion 6.0
--indent 4
--maxwidth 120
--exclude Pods,.build
```
