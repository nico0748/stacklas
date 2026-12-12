---
name:
  en: EditorConfig
aliases:
  - .editorconfig
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - spec
summary:
  ja: インデントの種類・幅、改行コード、文字コード、末尾の改行などをエディタ間で統一するための設定ファイル（.editorconfig）の仕様。JetBrains IDE・Visual Studio・Neovimなどは標準対応し、VS Codeは拡張機能で対応する。Prettierやshfmtなど多くのフォーマッタも読み取る。
  en: Helps maintain consistent coding styles across various editors and IDEs.
useCases:
  - インデントや改行コードをエディタの違いを超えて統一したいとき
  - チームメンバーが違う IDE を使っていても基本の書式を揃えたいとき
  - フォーマッタとエディタで同じインデント設定を共有したいとき
links:
  website: https://editorconfig.org/
  repo: https://github.com/editorconfig/editorconfig
  docs: https://spec.editorconfig.org/
sources:
  github: editorconfig/editorconfig
  versionFrom: none
platforms:
  - linux
  - macos
  - windows
relations:
  pairs:
    - vscode
    - prettier
---

### 設定（.editorconfig）

リポジトリのルートに置く

```ini
root = true

[*]
charset = utf-8
end_of_line = lf
indent_style = space
indent_size = 2
insert_final_newline = true
trim_trailing_whitespace = true

[*.py]
indent_size = 4

[Makefile]
indent_style = tab

[*.md]
trim_trailing_whitespace = false
```
