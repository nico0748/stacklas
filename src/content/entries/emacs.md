---
name:
  en: GNU Emacs
aliases:
  - Emacs
  - emacs
category:
  main: devtools
  sub: editor
tags:
  - oss
  - gui
  - cli
icon: devicon:emacs/emacs-original.svg
summary:
  ja: GNUプロジェクトの拡張可能なテキストエディタ。Emacs Lispでほぼすべての挙動を書き換えられ、エディタというより作業環境として使われる。Org mode（アウトライン・タスク管理・文書作成）、Magit（Git操作）、組み込みのLSPクライアントEglot、Tree-sitter対応などを備える。ターミナルとGUIの両方で動く。GPL-3.0-or-later。
  en: An extensible, customizable, free/libre text editor — and more.
useCases:
  - エディタの挙動を Lisp で自分好みに作り込みたいとき
  - Org mode でタスク管理やメモ・文書作成をまとめたいとき
  - Magit で Git 操作をキーボード中心に素早く行いたいとき
links:
  website: https://www.gnu.org/software/emacs/
  repo: https://github.com/emacs-mirror/emacs
  docs: https://www.gnu.org/software/emacs/manual/
sources:
  github: emacs-mirror/emacs
  tagPattern: '^emacs-(\d+\.\d+)$'
license: GPL-3.0-or-later
platforms:
  - linux
  - macos
  - windows
languages:
  - c
relations:
  alternatives:
    - vim
    - neovim
---

### 基本操作（C = Ctrl, M = Alt/Meta）

ファイルを開く / 保存 / 終了 / 操作の中断

```text
C-x C-f / C-x C-s / C-x C-c / C-g
```

コマンドを名前で実行 / 取り消し / バッファ切り替え

```text
M-x / C-/ / C-x b
```

### 起動

ターミナル内で起動 / サーバーに接続して開く

```sh
emacs -nw file.txt
emacsclient -c file.txt
```

### LSP（Eglot）

言語サーバーに接続

```text
M-x eglot
```
