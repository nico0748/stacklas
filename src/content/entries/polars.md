---
name:
  en: Polars
category:
  main: ml
  sub: data-processing
tags:
  - oss
  - library
icon: si:polars
summary:
  ja: Rust製の高速なDataFrameライブラリ。遅延評価とマルチスレッドで大きなデータを速く処理できる。
  en: Fast DataFrame library written in Rust.
useCases:
  - pandasでは時間がかかる大きな表データを速く処理したいとき
  - 遅延評価でクエリを最適化してデータ処理を回したいとき
  - マルチコアを活かしてデータ集計を高速化したいとき
links:
  website: https://pola.rs/
  repo: https://github.com/pola-rs/polars
  docs: https://docs.pola.rs/
sources:
  github: pola-rs/polars
  pypi: polars
platforms:
  - linux
  - macos
  - windows
languages:
  - python
  - rust
---

### よく使うコード

遅延評価で集計

```python
import polars as pl
(pl.scan_csv("data.csv")
   .filter(pl.col("age") >= 20)
   .group_by("dept").agg(pl.col("salary").mean())
   .collect())
```
