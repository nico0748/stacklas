---
name:
  en: Faiss
aliases:
  - faiss-cpu
  - faiss-gpu
  - Facebook AI Similarity Search
category:
  main: data
  sub: vector
tags:
  - oss
  - library
icon: si:meta
summary:
  ja: Meta（FAIR）製の高速な近傍探索・クラスタリングライブラリ。フラット・IVF・HNSW・PQなど多数のインデックスを持ち、GPU（CUDA/cuVS）で数十億ベクトルを扱える。DBではなくライブラリなので永続化やフィルタは自前で組む。C++製でPythonバインディングあり、MITライセンス。
  en: A library for efficient similarity search and clustering of dense vectors.
useCases:
  - 数十億規模のベクトルを GPU で高速に近傍検索したいとき
  - IVF や PQ などのインデックスを比較検証したいとき
  - DB を使わず Python コードに近傍探索を直接組み込みたいとき
links:
  website: https://faiss.ai/
  repo: https://github.com/facebookresearch/faiss
sources:
  github: facebookresearch/faiss
  pypi: faiss-cpu
platforms:
  - linux
  - macos
  - windows
languages:
  - cpp
  - python
relations:
  pairs:
    - numpy
    - pytorch
---

### インストール

pip / conda

```sh
pip install faiss-cpu
conda install -c pytorch -c conda-forge faiss-cpu
```

### 検索の基本

総当たり（L2）インデックス

```python
import faiss
import numpy as np

d = 128
xb = np.random.random((10000, d)).astype("float32")
xq = np.random.random((5, d)).astype("float32")

index = faiss.IndexFlatL2(d)
index.add(xb)
D, I = index.search(xq, 4)  # 距離と近傍 ID
```

### 大規模向けインデックス

IVF（学習が必要）と HNSW

```python
quantizer = faiss.IndexFlatL2(d)
ivf = faiss.IndexIVFFlat(quantizer, d, 100)
ivf.train(xb)
ivf.add(xb)
ivf.nprobe = 10

hnsw = faiss.IndexHNSWFlat(d, 32)
hnsw.add(xb)

faiss.write_index(ivf, "ivf.index")
```
