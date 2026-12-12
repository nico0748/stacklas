---
name:
  en: Lapce
category:
  main: devtools
  sub: editor
tags:
  - oss
  - gui
icon: si:lapce
summary:
  ja: Rust製の軽量・高速なネイティブGUIコードエディタ（Apache-2.0）。自前のUIツールキットFloemとGPU描画で起動・入力が速く、Vim風のモーダル編集を組み込みで切り替えられる。LSP、Tree-sitterによる構文ハイライト、SSH・WSLへのリモート開発、WASIで書くプラグインに対応。まだ1.0前のプレリリース段階。
  en: Lightning-fast and powerful code editor written in Rust.
useCases:
  - Rust 製の軽量なネイティブ GUI エディタを試したいとき
  - Vim 風のモーダル編集を GUI エディタで使いたいとき
  - SSH や WSL のリモート環境を軽いエディタで編集したいとき
links:
  website: https://lap.dev/lapce/
  repo: https://github.com/lapce/lapce
  docs: https://docs.lapce.dev/
sources:
  github: lapce/lapce
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
relations:
  alternatives:
    - zed
    - vscode
    - helix
---

### インストール

macOS（Homebrew）

```sh
brew install --cask lapce
```

### 基本操作（macOS。Windows/Linux は Cmd→Ctrl）

コマンドパレット / ファイル検索

```text
Cmd+Shift+P / Cmd+P
```

Vim 風のモーダル編集を切り替える

```text
設定 → Editor → Modal Editing
```
