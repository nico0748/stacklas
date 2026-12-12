---
name:
  en: Positron
aliases:
  - Positron IDE
category:
  main: devtools
  sub: editor
tags:
  - gui
summary:
  ja: Posit（RStudioの開発元）による、PythonとRのデータサイエンス向け次世代IDE。Code OSS（VS Codeのオープンソース部分）をベースに、言語ごとのコンソール、変数ビュー、データエクスプローラ、プロットペイン、Quarto・Jupyterノートブック、Shiny・Streamlitなどのアプリ実行を統合し、VS Code互換の拡張（Open VSX）も使える。AIアシスタントも内蔵。ソース公開型のElastic License 2.0で、無料で使える。
  en: A next-generation data science IDE for Python and R.
useCases:
  - Python と R の両方でデータ分析を1つの IDE で行いたいとき
  - 変数ビューやデータエクスプローラで DataFrame を確かめたいとき
  - RStudio の使い勝手と VS Code の拡張を両立したいとき
links:
  website: https://positron.posit.co/
  repo: https://github.com/posit-dev/positron
sources:
  github: posit-dev/positron
license: Elastic License 2.0
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - python
relations:
  alternatives:
    - rstudio
    - vscode
    - jupyterlab
---

### コードの実行（Windows/Linux。macOS は Ctrl→Cmd）

現在の行・選択範囲をコンソールで実行 / ファイル全体を実行

```text
Ctrl+Enter / Ctrl+Shift+Enter
```

### インタープリターの切り替え

使う Python / R のバージョン・環境を選ぶ

```text
画面右上のインタープリターセレクタ → Python / R の環境を選択
```

### コマンドパレット

```text
Ctrl+Shift+P
```
