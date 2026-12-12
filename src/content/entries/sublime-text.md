---
name:
  en: Sublime Text
aliases:
  - subl
  - Sublime
category:
  main: devtools
  sub: editor
tags:
  - gui
  - paid
icon: si:sublimetext
summary:
  ja: 軽快さで知られるクロスプラットフォームのテキストエディタ（C++製）。巨大なファイルも素早く開け、マルチカーソル、Goto Anything、コマンドパレットを広めた存在。Pythonでプラグインを書け、Package Controlで拡張を追加する。プロプライエタリで、期限なしの評価利用ができるが継続利用にはライセンス購入が必要。
  en: A sophisticated text editor for code, markup and prose.
useCases:
  - 巨大なログファイルも素早く開いて編集したいとき
  - マルチカーソルで大量の行を一括編集したいとき
  - Electron ベースのエディタより軽いエディタが欲しいとき
links:
  website: https://www.sublimetext.com/
  docs: https://www.sublimetext.com/docs/
license: Proprietary
platforms:
  - linux
  - macos
  - windows
languages:
  - cpp
  - python
relations:
  alternatives:
    - vscode
    - zed
---

### ショートカット（macOS。Windows/Linux は Cmd→Ctrl）

コマンドパレット / Goto Anything（ファイル・シンボル）

```text
Cmd+Shift+P / Cmd+P
```

次の一致を選択に追加（マルチカーソル）/ すべての一致を選択

```text
Cmd+D / Ctrl+Cmd+G
```

### コマンドライン

フォルダを開く / 待機して開く（git のエディタ用）

```sh
subl .
subl -w COMMIT_EDITMSG
```
