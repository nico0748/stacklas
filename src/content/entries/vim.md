---
name:
  en: Vim
aliases:
  - vi
  - gvim
  - MacVim
category:
  main: devtools
  sub: editor
tags:
  - oss
  - cli
icon: devicon:vim/vim-original.svg
summary:
  ja: viを拡張したモーダルテキストエディタの定番。ノーマル・挿入・ビジュアルなどのモードとキー操作の組み合わせで素早く編集でき、ほぼすべてのUnix系環境に入っているためサーバー作業でも欠かせない。Vim9 scriptによる設定・プラグイン、GUI版（gVim・MacVim）もある。作者のBram Moolenaarが2023年に亡くなった後はコミュニティが開発を継続。Vimライセンス（GPL互換のチャリティウェア）。
  en: The ubiquitous, highly configurable text editor.
useCases:
  - SSH 先のサーバーで追加インストールなしにファイルを編集したいとき
  - キーボードだけで素早くテキストを編集したいとき
  - 最小限の環境やコンテナ内で設定ファイルを直したいとき
links:
  website: https://www.vim.org/
  repo: https://github.com/vim/vim
  docs: https://vimhelp.org/
sources:
  github: vim/vim
license: Vim License
platforms:
  - linux
  - macos
  - windows
languages:
  - c
relations:
  alternatives:
    - neovim
---

### 基本操作

挿入モードへ / ノーマルモードへ戻る / 保存して終了 / 保存せず終了

```text
i / Esc / :wq / :q!
```

行の削除・コピー・貼り付け / 取り消し・やり直し

```text
dd / yy / p / u / Ctrl+r
```

### 検索と置換

前方検索 / 次・前の一致 / ファイル全体を確認つきで置換

```text
/pattern / n / N / :%s/old/new/gc
```

### 練習・設定

対話式チュートリアル

```sh
vimtutor
```

~/.vimrc の例

```vim
set number
set expandtab shiftwidth=2
syntax on
```
