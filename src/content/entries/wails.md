---
name:
  en: Wails
category:
  main: desktop
  sub: cross-platform
tags:
  - oss
  - framework
icon: si:wails
summary:
  ja: GoのバックエンドとWebフロントエンドでデスクトップアプリを作るフレームワーク。Tauriに近い発想のGo版。
  en: Build desktop apps using Go and web technologies.
useCases:
  - Go のバックエンドと Web フロントでデスクトップアプリを作りたいとき
  - Go で書いた CLI ツールに GUI を付けたいとき
  - Rust を使わずに OS の WebView ベースの軽量アプリを作りたいとき
links:
  website: https://wails.io/
  repo: https://github.com/wailsapp/wails
sources:
  github: wailsapp/wails
platforms:
  - linux
  - macos
  - windows
languages:
  - go
  - typescript
relations:
  depends:
    - go
  alternatives:
    - electron
---

### よく使うコマンド

インストール

```sh
go install github.com/wailsapp/wails/v2/cmd/wails@latest
```

プロジェクト作成

```sh
wails init -n myapp -t react-ts
```

開発モード / ビルド

```sh
wails dev
wails build
```
