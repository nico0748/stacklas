---
name:
  en: pandas
category:
  main: ml
  sub: data-processing
tags:
  - oss
  - library
icon: devicon:pandas/pandas-original.svg
summary:
  ja: 表形式データを扱うPythonの定番ライブラリ。DataFrameで読み込み・集計・結合・可視化前処理を行う。
  en: Data analysis and manipulation library for Python.
useCases:
  - CSVやExcelのデータを読み込んで集計したいとき
  - 機械学習の前処理として表データを整形・結合したいとき
  - Jupyterで表データを対話的に探索したいとき
links:
  website: https://pandas.pydata.org/
  repo: https://github.com/pandas-dev/pandas
  docs: https://pandas.pydata.org/docs/
sources:
  github: pandas-dev/pandas
  pypi: pandas
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  depends:
    - numpy
  alternatives:
    - polars
---

### よく使うコード

読み込みと概要

```python
import pandas as pd
df = pd.read_csv("data.csv")
df.info(); df.describe()
```

絞り込みと集計

```python
df[df["age"] >= 20].groupby("dept")["salary"].agg(["mean", "count"])
```

結合

```python
pd.merge(a, b, on="id", how="left")
```
