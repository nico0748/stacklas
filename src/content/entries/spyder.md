---
name:
  en: Spyder
aliases:
  - Spyder IDE
category:
  main: devtools
  sub: editor
tags:
  - oss
  - gui
icon: devicon:spyder/spyder-original.svg
summary:
  ja: 科学技術計算・データ分析向けのPython IDE（Python製、MIT）。MATLABやRStudioに近い画面構成で、エディタ、IPythonコンソール、変数エクスプローラ（配列・DataFrameの表示）、プロット、プロファイラ、デバッガを備え、`# %%` で区切ったセル単位の実行ができる。Anacondaに同梱され、単体のインストーラーもある。
  en: The Scientific Python Development Environment.
useCases:
  - MATLAB に近い画面で Python の科学技術計算をしたいとき
  - 変数エクスプローラで配列や DataFrame の中身を確かめたいとき
  - セル単位でコードを実行しながら分析を進めたいとき
links:
  website: https://www.spyder-ide.org/
  repo: https://github.com/spyder-ide/spyder
  docs: https://docs.spyder-ide.org/
sources:
  github: spyder-ide/spyder
  pypi: spyder
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - pycharm
    - jupyterlab
  pairs:
    - numpy
    - pandas
---

### インストールと起動

conda / pip

```sh
conda install -c conda-forge spyder
pip install spyder
spyder
```

### 実行（ショートカット）

ファイルを実行 / 選択範囲・現在行を実行 / セルを実行 / セルを実行して次へ

```text
F5 / F9 / Ctrl+Enter / Shift+Enter
```

セルの区切り

```python
# %% データ読み込み
import pandas as pd
df = pd.read_csv("data.csv")
```
