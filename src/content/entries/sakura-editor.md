---
name:
  en: Sakura Editor
  ja: サクラエディタ
aliases:
  - sakura
  - サクラ
category:
  main: devtools
  sub: editor
tags:
  - oss
  - gui
summary:
  ja: 日本製のWindows向けテキストエディタ（C++製、zlibライセンス）。Shift_JIS・EUC-JP・UTF-8などの文字コード自動判別と改行コードの扱いに強く、正規表現の検索・置換、Grep・Grep置換、矩形選択、キーワード強調、アウトライン、マクロを備える。動作が軽く、日本の企業・官公庁の業務端末で古くから広く使われている。
  en: A Japanese text editor for Windows.
useCases:
  - Shift_JIS や EUC-JP の古いファイルを文字化けなく編集したいとき
  - Windows の業務端末で軽い日本語向けエディタを使いたいとき
  - 大量のファイルを Grep 置換で一括修正したいとき
links:
  website: https://sakura-editor.github.io/
  repo: https://github.com/sakura-editor/sakura
sources:
  github: sakura-editor/sakura
license: Zlib
platforms:
  - windows
languages:
  - cpp
relations:
  alternatives:
    - notepad-plus-plus
    - vscode
---

### よく使う操作

検索 / 置換 / Grep（フォルダ内を検索）

```text
Ctrl+F / Ctrl+R / Ctrl+G
```

矩形（ボックス）選択 / 文字コードを指定して開き直す

```text
Alt+ドラッグ / ファイル → 開き直す
```
