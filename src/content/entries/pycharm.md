---
name:
  en: PyCharm
aliases:
  - PyCharm Professional
  - PyCharm Community Edition
category:
  main: devtools
  sub: editor
tags:
  - gui
  - freemium
icon: devicon:pycharm/pycharm-original.svg
summary:
  ja: JetBrainsのPython向け統合開発環境。型を考慮した補完・リファクタリング・検査、デバッガ、pytest、仮想環境（venv・uv・Poetry・conda）の管理、Jupyterノートブック、Gitを備え、有料のProではDjango・FastAPI・Flaskなどのフレームワーク支援、データベース、リモート開発が使える。2025年にCommunity EditionとProfessionalを1つの配布に統合し、基本機能は無料。JetBrains AIを統合。プロプライエタリ。
  en: The Python IDE for data science and web development.
useCases:
  - Python の仮想環境やテストを IDE でまとめて管理したいとき
  - Django や FastAPI の Web アプリを強力な補完で開発したいとき
  - 大きめの Python コードを型を意識してリファクタリングしたいとき
links:
  website: https://www.jetbrains.com/pycharm/
  docs: https://www.jetbrains.com/help/pycharm/
license: Proprietary（無料のコア機能あり）
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - vscode
    - jupyterlab
  pairs:
    - python
    - uv
    - pytest
---

### 共通ショートカット（Windows/Linux。macOS は括弧内）

どこでも検索 / アクションを検索 / 修正候補（インテンション）

```text
Shift Shift / Ctrl+Shift+A (Cmd+Shift+A) / Alt+Enter (Option+Enter)
```

宣言へ移動 / 名前の変更 / コードの整形

```text
Ctrl+B (Cmd+B) / Shift+F6 / Ctrl+Alt+L (Cmd+Option+L)
```

### Python 向けの操作

現在のファイルを実行 / 選択範囲を Python コンソールで実行 / インタープリターの設定

```text
Ctrl+Shift+F10 (Ctrl+Shift+R) / Alt+Shift+E (Option+Shift+E) / 設定 → Python インタープリター
```

### シェルから開く

Toolbox App の「シェルスクリプト」設定などでコマンドを用意したあと

```sh
pycharm .
pycharm diff old.txt new.txt
```
