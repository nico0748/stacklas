---
name:
  en: Tauri
category:
  main: desktop
  sub: cross-platform
tags:
  - oss
  - framework
icon: devicon:tauri/tauri-original.svg
summary:
  ja: Web技術でUIを作り、Rustのバックエンドで動く軽量デスクトップ・モバイルアプリフレームワーク。OSのWebViewを使うのでバイナリが小さい。
  en: Build small, secure desktop and mobile apps with a web frontend.
useCases:
  - Web 技術でバイナリの小さいデスクトップアプリを作りたいとき
  - Electron よりメモリ使用量を抑えたアプリを配布したいとき
  - Rust のバックエンド処理を持つデスクトップアプリを作りたいとき
links:
  website: https://tauri.app/
  repo: https://github.com/tauri-apps/tauri
sources:
  github: tauri-apps/tauri
  crates: tauri
platforms:
  - linux
  - macos
  - windows
  - ios
  - android
languages:
  - rust
  - typescript
relations:
  depends:
    - rust
  alternatives:
    - wails
---

### よく使うコマンド

プロジェクト作成

```sh
npm create tauri-app@latest
```

開発モード

```sh
npm run tauri dev
```

配布用ビルド

```sh
npm run tauri build
```
