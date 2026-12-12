---
name:
  en: Go
aliases:
  - Golang
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:go/go-original.svg
summary:
  ja: Googleが開発したシンプルなコンパイル言語。単一バイナリを出力でき、並行処理（goroutine）が得意。CLIツールやサーバーで多用される。
  en: Simple compiled language with built-in concurrency.
useCases:
  - 単一バイナリで配布できるCLIツールを作りたいとき
  - 並行処理の多いAPIサーバーやネットワークサービスを書きたいとき
  - コンテナで動かす軽量なバックエンドを作りたいとき
links:
  website: https://go.dev/
  repo: https://github.com/golang/go
  docs: https://go.dev/doc/
sources:
  github: golang/go
  endoflife: go
  versionFrom: endoflife
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  alternatives:
    - rust
---

### よく使うコマンド

モジュールを初期化

```sh
go mod init example.com/myapp
```

実行

```sh
go run .
```

ビルド（クロスコンパイル例）

```sh
GOOS=linux GOARCH=amd64 go build -o app .
```

依存を整理

```sh
go mod tidy
```

テスト

```sh
go test ./...
```

CLIツールをインストール

```sh
go install github.com/projectdiscovery/subfinder/v2/cmd/subfinder@latest
```
