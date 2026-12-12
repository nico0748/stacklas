---
name:
  en: gofumpt
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:go/go-original.svg
summary:
  ja: gofmtより厳しいGoフォーマッタ。gofmtの結果と互換を保ったまま、空行や複合リテラル、変数宣言などに追加のルールを適用する。gopls・golangci-lintのフォーマッタとしても有効化できる。BSD-3-Clauseライセンス。
  en: A stricter gofmt.
useCases:
  - gofmt より厳しいルールで Go の書式をさらに揃えたいとき
  - 空行や変数宣言の書き方まで Go のコードを統一したいとき
  - gopls や golangci-lint の設定で厳格なフォーマッタを有効にしたいとき
links:
  repo: https://github.com/mvdan/gofumpt
  docs: https://github.com/mvdan/gofumpt#readme
sources:
  github: mvdan/gofumpt
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  depends:
    - go
  alternatives:
    - gofmt
---

### よく使うコマンド

インストール

```sh
go install mvdan.cc/gofumpt@latest
```

整形が必要なファイルを表示しつつ上書き整形

```sh
gofumpt -l -w .
```

### エディタ（gopls）で有効化

VS Code の settings.json

```json
{
  "gopls": {
    "formatting.gofumpt": true
  }
}
```

### golangci-lint v2 で有効化（.golangci.yml）

```yaml
version: "2"
formatters:
  enable:
    - gofumpt
```
