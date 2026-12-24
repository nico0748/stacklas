---
name:
  en: RStudio
aliases:
  - RStudio Desktop
  - RStudio Server
  - Posit
category:
  main: devtools
  sub: editor
tags:
  - oss
  - gui
  - server
icon: devicon:rstudio/rstudio-original.svg
summary:
  ja: Posit（旧RStudio社）のR言語向け統合開発環境。エディタ、Rコンソール、変数・履歴、プロット・ヘルプのペインを1画面にまとめ、R Markdown・Quarto、パッケージ開発、Shinyアプリのプレビュー、デバッガを備える。統計・データ分析の教育や研究で定番。デスクトップ版とブラウザから使うServer版があり、オープンソース版はAGPL-3.0、商用のPro版もある。後継の多言語IDEとしてPositronも開発されている。
  en: An integrated development environment for R and Python.
useCases:
  - R で統計解析やデータ分析をしたいとき
  - R Markdown や Quarto で分析レポートを作りたいとき
  - Shiny アプリや R パッケージを開発したいとき
links:
  website: https://posit.co/products/open-source/rstudio/
  repo: https://github.com/rstudio/rstudio
  docs: https://docs.posit.co/ide/user/
sources:
  github: rstudio/rstudio
  tagPattern: '^v(\d{4}\.\d+\.\d+)\+'
license: AGPL-3.0
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - java
  - cpp
relations:
  alternatives:
    - jupyterlab
---

### ショートカット（Windows/Linux。macOS は Ctrl→Cmd）

現在の行・選択範囲を実行 / ファイル全体を実行（source）

```text
Ctrl+Enter / Ctrl+Shift+Enter
```

代入演算子 `<-` を入力 / パイプを入力 / ドキュメントをレンダリング（Knit）

```text
Alt+- / Ctrl+Shift+M / Ctrl+Shift+K
```

### コンソールの操作

コンソールにフォーカス / エディタにフォーカス / コマンドパレット

```text
Ctrl+2 / Ctrl+1 / Ctrl+Shift+P
```
