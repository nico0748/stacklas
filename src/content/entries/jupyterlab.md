---
name:
  en: JupyterLab
aliases:
  - Jupyter
  - ipynb
category:
  main: ml
  sub: notebook
tags:
  - oss
  - gui
icon: devicon:jupyter/jupyter-original.svg
summary:
  ja: ブラウザで動くノートブック環境。コード・実行結果・グラフ・メモを1つのノートブックにまとめられる。
  en: Web-based interactive development environment for notebooks.
useCases:
  - データ分析の試行錯誤をコードと結果を並べて進めたいとき
  - グラフや説明付きで分析結果を共有したいとき
  - 機械学習の実験をブラウザ上で対話的に回したいとき
links:
  website: https://jupyter.org/
  repo: https://github.com/jupyterlab/jupyterlab
  docs: https://jupyterlab.readthedocs.io/
sources:
  github: jupyterlab/jupyterlab
  pypi: jupyterlab
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - python
relations:
  pairs:
    - pandas
---

### よく使うコマンド

起動

```sh
jupyter lab
```

ノートブックをスクリプト/HTMLに変換

```sh
jupyter nbconvert --to script analysis.ipynb
jupyter nbconvert --to html analysis.ipynb
```

仮想環境をカーネルとして登録

```sh
python -m ipykernel install --user --name myenv
```

### キーボード操作

セル実行 / 下にセル追加 / コマンドモード

```text
Shift+Enter / B（コマンドモード） / Esc
```
