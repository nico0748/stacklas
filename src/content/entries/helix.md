---
name:
  en: Helix
aliases:
  - hx
  - helix-editor
category:
  main: devtools
  sub: editor
tags:
  - oss
  - cli
icon: devicon:helix/helix-original.svg
summary:
  ja: Rust製の「ポストモダン」なモーダルエディタ。Kakoune由来の「選択してから操作する」キー操作で、マルチカーソルが基本。LSPとTree-sitterが組み込まれ、設定やプラグインなしで補完・定義ジャンプ・構文単位の選択が使える。設定はTOMLファイル1つ。MPL-2.0。
  en: A post-modern modal text editor.
useCases:
  - プラグイン設定なしで LSP 付きのモーダルエディタを使いたいとき
  - マルチカーソル中心の選択してから操作する編集を試したいとき
  - Neovim の設定管理に疲れてすぐ使えるエディタが欲しいとき
links:
  website: https://helix-editor.com/
  repo: https://github.com/helix-editor/helix
  docs: https://docs.helix-editor.com/
sources:
  github: helix-editor/helix
  versionScheme: calver
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
relations:
  alternatives:
    - neovim
    - vim
---

### 起動と診断

言語サーバー・Tree-sitter の対応状況を確認

```sh
hx file.rs
hx --health
hx --health rust
```

### 基本操作

単語・行を選択してから削除 / 変更（選択→操作の順）

```text
w d / x d / w c
```

ファイルピッカー / 定義へ移動 / 保存して終了

```text
Space f / gd / :wq
```

### 設定（~/.config/helix/config.toml）

```toml
theme = "onedark"

[editor]
line-number = "relative"
```
