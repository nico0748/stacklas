---
name:
  en: micro
aliases:
  - micro-editor
category:
  main: devtools
  sub: editor
tags:
  - oss
  - cli
icon: si:microeditor
summary:
  ja: Go製のモダンなターミナル用テキストエディタ（MIT）。Ctrl+S保存・Ctrl+C/Vコピー貼り付け・マウス操作など一般的なGUIエディタと同じ感覚で使え、構文ハイライト、マルチカーソル、分割表示、Luaプラグインを備える。依存のない単一バイナリで導入が簡単。
  en: A modern and intuitive terminal-based text editor.
useCases:
  - Vim の操作を覚えずにターミナルで快適に編集したいとき
  - Ctrl+S や Ctrl+C など普段の操作感でサーバーのファイルを直したいとき
  - 単一バイナリで手軽に入れられるターミナルエディタが欲しいとき
links:
  website: https://micro-editor.github.io/
  repo: https://github.com/zyedidia/micro
sources:
  github: zyedidia/micro
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  alternatives:
    - nano
    - vim
---

### インストール

カレントディレクトリにバイナリを置く / Homebrew / snap

```sh
curl https://getmic.ro | bash
brew install micro
snap install micro --classic
```

### 基本操作

保存 / 終了 / 検索 / コマンドバー（`replace` や `set` を実行）

```text
Ctrl+S / Ctrl+Q / Ctrl+F / Ctrl+E
```

コマンドバーで置換・設定

```text
replace "old" "new"
set tabsize 4
```
