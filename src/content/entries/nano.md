---
name:
  en: GNU nano
aliases:
  - nano
icon: si:gnu
category:
  main: devtools
  sub: editor
tags:
  - oss
  - cli
summary:
  ja: 小さく覚えやすいターミナル用テキストエディタ（C製、GPL-3.0）。画面下部に操作キーが常に表示され、モードのないシンプルな操作で設定ファイルの編集やコミットメッセージの入力に向く。多くのLinuxディストリビューションで既定のエディタとして入っている。構文ハイライト、検索・置換、取り消しに対応。
  en: GNU nano, a small and friendly text editor.
useCases:
  - サーバーの設定ファイルを最小限の操作でサッと直したいとき
  - Git のコミットメッセージをモードなしのエディタで書きたいとき
  - ターミナル初心者がまず使えるエディタが必要なとき
links:
  website: https://www.nano-editor.org/
  docs: https://www.nano-editor.org/docs.php
license: GPL-3.0
platforms:
  - linux
  - macos
languages:
  - c
relations:
  alternatives:
    - vim
---

### 基本操作（^ = Ctrl, M- = Alt）

保存 / 終了 / 検索 / 置換

```text
^O / ^X / ^W / ^\
```

取り消し / やり直し / 行番号を指定して移動

```text
M-U / M-E / ^_
```

### 起動オプションと設定

行番号を表示して開く / 既定エディタにする

```sh
nano -l /etc/hosts
export EDITOR=nano
```

~/.nanorc の例

```text
set linenumbers
set tabsize 4
set tabstospaces
```
