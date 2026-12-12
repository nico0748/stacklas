---
name:
  en: Visual Studio Code
aliases:
  - VS Code
  - vscode
category:
  main: devtools
  sub: editor
tags:
  - oss
  - gui
icon: devicon:vscode/vscode-original.svg
summary:
  ja: Microsoft製の軽量で拡張性の高いコードエディタ。豊富な拡張機能、統合ターミナル、デバッガ、リモート開発を備える。
  en: Lightweight, extensible code editor.
useCases:
  - 1つのエディタで多くの言語を拡張機能で扱いたいとき
  - Dev Containers や SSH のリモート環境で開発したいとき
  - 統合ターミナルとデバッガを1画面で使いたいとき
links:
  website: https://code.visualstudio.com/
  repo: https://github.com/microsoft/vscode
  docs: https://code.visualstudio.com/docs
sources:
  github: microsoft/vscode
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - typescript
---

### ショートカット（Windows/Linux。macOS は Ctrl→Cmd）

コマンドパレット / ファイルを開く

```text
Ctrl+Shift+P / Ctrl+P
```

複数カーソル（次の一致を追加）

```text
Ctrl+D
```

定義へ移動 / シンボル名の変更

```text
F12 / F2
```

ターミナル表示

```text
Ctrl+`
```

### CLI

フォルダを開く / 差分表示

```sh
code .
code --diff a.txt b.txt
```

拡張機能をインストール

```sh
code --install-extension charliermarsh.ruff
```
