---
name:
  en: gofmt
aliases:
  - go fmt
  - goimports
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:go/go-original.svg
summary:
  ja: Goに標準で付属する公式フォーマッタ。設定項目を持たずGoコードの書式を一つに統一するため、Goではほぼ全員が使う。import文の追加・削除・整列も行うgoimports（golang.org/x/tools）と併用されることが多い。
  en: Gofmt formats Go programs.
useCases:
  - Go のコードを公式の書式に統一したいとき
  - エディタの保存時に Go のコードを自動整形したいとき
  - goimports と併用して import の整理も自動化したいとき
links:
  website: https://pkg.go.dev/cmd/gofmt
  repo: https://github.com/golang/go
  docs: https://go.dev/blog/gofmt
sources:
  endoflife: go
license: BSD-3-Clause
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  depends:
    - go
  pairs:
    - golangci-lint
---

### 整形

パッケージ全体を整形（go コマンド経由）

```sh
go fmt ./...
```

整形が必要なファイルを一覧表示（CI 向け）

```sh
gofmt -l .
```

コードを簡略化しつつ上書き整形

```sh
gofmt -s -w .
```

### goimports

import の過不足を自動で直しつつ整形

```sh
go install golang.org/x/tools/cmd/goimports@latest
goimports -w .
```
