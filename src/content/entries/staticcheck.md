---
name:
  en: Staticcheck
aliases:
  - staticcheck
  - go-tools
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: Go向けの定番静的解析ツール。バグの可能性（SA）、簡略化（S）、スタイル（ST）、非推奨APIの利用などを誤検知の少ないルールで検出する。go vetより踏み込んだチェックを行い、gopls（Goの言語サーバー）やgolangci-lintにも組み込まれている。
  en: The advanced Go linter.
useCases:
  - go vet より踏み込んだ Go のバグ検出をしたいとき
  - Go の非推奨 API の利用を見つけて置き換えたいとき
  - 誤検知の少ない静的解析を Go の CI に入れたいとき
links:
  website: https://staticcheck.dev/
  repo: https://github.com/dominikh/go-tools
  docs: https://staticcheck.dev/docs/
sources:
  github: dominikh/go-tools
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
    - golangci-lint
---

### よく使うコマンド

インストール

```sh
go install honnef.co/go/tools/cmd/staticcheck@latest
```

モジュール全体を解析

```sh
staticcheck ./...
```

### 設定（staticcheck.conf）

すべてのチェックを有効にし、一部のスタイルチェックだけ外す

```toml
checks = ["all", "-ST1000", "-ST1003"]
```

### 個別に抑制

```go
//lint:ignore SA1019 古い API だが互換性のために使う
resp, err := legacy.Call()
```
