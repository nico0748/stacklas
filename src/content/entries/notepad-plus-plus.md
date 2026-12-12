---
name:
  en: Notepad++
aliases:
  - notepad-plus-plus
  - npp
category:
  main: devtools
  sub: editor
tags:
  - oss
  - gui
icon: si:notepadplusplus
summary:
  ja: Windows向けの軽量な高機能テキストエディタ（C++製、Scintillaベース、GPL-3.0）。多数の言語の構文ハイライト、タブ、正規表現の検索・置換、フォルダ内一括検索、矩形選択、マクロ、プラグインを備え、メモ帳の代わりとして広く使われる。Stack Overflow 2026年調査でもVS Codeに次ぐ利用率。
  en: Free source code editor and Notepad replacement for Windows.
useCases:
  - Windows のメモ帳代わりに軽い高機能エディタを使いたいとき
  - フォルダ内のファイルを正規表現で一括検索・置換したいとき
  - ログや設定ファイルを IDE を開かずにサッと編集したいとき
links:
  website: https://notepad-plus-plus.org/
  repo: https://github.com/notepad-plus-plus/notepad-plus-plus
  docs: https://npp-user-manual.org/
sources:
  github: notepad-plus-plus/notepad-plus-plus
platforms:
  - windows
languages:
  - cpp
relations:
  alternatives:
    - vscode
    - sublime-text
---

### インストール

```powershell
winget install Notepad++.Notepad++
```

### ショートカット

置換（正規表現は「検索モード」で選択）/ フォルダ内を検索

```text
Ctrl+H / Ctrl+Shift+F
```

行の複製 / 行コメントの切り替え / 矩形選択

```text
Ctrl+D / Ctrl+Q / Alt+ドラッグ
```
