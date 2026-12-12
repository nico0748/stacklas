---
name:
  en: ScaNN
aliases:
  - Scalable Nearest Neighbors
  - scann
category:
  main: data
  sub: vector
tags:
  - oss
  - library
icon: si:google
summary:
  ja: Google Research製のベクトル類似検索ライブラリ。異方性ベクトル量子化（AVQ）と木による絞り込みで、内積・ユークリッド距離の近似最近傍探索を高速に行う。Python（任意でTensorFlow）API。PyPIのwheelはLinux（x86はAVX/FMA必須、ARM）向けのみ。google-researchモノレポ内で公開、Apache-2.0。
  en: Scalable Nearest Neighbor search library.
useCases:
  - Linux 環境で内積ベースの近似最近傍探索を高速化したいとき
  - Faiss と精度・速度を比べて ANN ライブラリを選びたいとき
  - TensorFlow の推薦モデルと組み合わせて類似検索したいとき
links:
  repo: https://github.com/google-research/google-research/tree/master/scann
  docs: https://github.com/google-research/google-research/blob/master/scann/docs/algorithms.md
sources:
  pypi: scann
license: Apache-2.0
platforms:
  - linux
languages:
  - cpp
  - python
relations:
  alternatives:
    - faiss
    - annoy
  pairs:
    - numpy
    - tensorflow
---

### インストール

Linux 向け wheel を入れる（TensorFlow 連携は extra）

```sh
pip install scann
pip install "scann[tf]"
```

### サーチャーの構築

木（パーティショニング）＋非対称ハッシュ＋再ランキングの構成で構築する

```python
import numpy as np
import scann

normalized = dataset / np.linalg.norm(dataset, axis=1)[:, np.newaxis]
searcher = scann.scann_ops_pybind.builder(normalized, 10, "dot_product").tree(
    num_leaves=2000, num_leaves_to_search=100, training_sample_size=250000
).score_ah(2, anisotropic_quantization_threshold=0.2).reorder(100).build()
```

### 検索

クエリをまとめて検索し、近傍 ID と距離を得る

```python
neighbors, distances = searcher.search_batched(queries)
neighbors, distances = searcher.search(queries[0], final_num_neighbors=5)
```
