---
name:
  en: golangci-lint
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: 多数のGo向けLinterを並列実行してまとめるランナー。キャッシュで高速、v2からgofmt・goimportsなどのフォーマッタも統合。GPL-3.0ライセンス。
  en: Fast linters runner for Go.
links:
  website: https://golangci-lint.run/
  repo: https://github.com/golangci/golangci-lint
sources:
  github: golangci/golangci-lint
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  depends:
    - go
---

### よく使うコマンド

インストール（macOS / Linux）

```sh
brew install golangci-lint
```

全パッケージを検査 / 自動修正

```sh
golangci-lint run ./...
golangci-lint run --fix
```

フォーマッタを実行

```sh
golangci-lint fmt
```

v1 の設定を v2 形式に移行

```sh
golangci-lint migrate
```

### 設定（.golangci.yml）

```yaml
version: "2"
linters:
  enable:
    - gosec
    - revive
formatters:
  enable:
    - gofumpt
```
