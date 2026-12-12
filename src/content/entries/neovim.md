---
name:
  en: Neovim
aliases:
  - nvim
category:
  main: devtools
  sub: editor
tags:
  - oss
  - cli
icon: devicon:neovim/neovim-original.svg
summary:
  ja: Vimを近代化したモーダルテキストエディタ。Luaによる設定、組み込みLSPクライアント、Tree-sitterを備える。
  en: Hyperextensible Vim-based text editor.
useCases:
  - Lua で設定を書いてエディタを自分好みに作り込みたいとき
  - ターミナル上で LSP の補完や定義ジャンプを使いたいとき
  - Vim のキー操作のままモダンなプラグイン環境に移りたいとき
links:
  website: https://neovim.io/
  repo: https://github.com/neovim/neovim
  docs: https://neovim.io/doc/
sources:
  github: neovim/neovim
platforms:
  - linux
  - macos
  - windows
languages:
  - c
  - lua
relations:
  alternatives:
    - vscode
---

### 基本操作

保存して終了 / 保存せず終了

```text
:wq / :q!
```

単語置換（確認つき）

```text
:%s/old/new/gc
```

行の削除・コピー・貼り付け

```text
dd / yy / p
```

ヘルスチェック

```text
:checkhealth
```
