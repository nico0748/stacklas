---
name:
  en: Annoy
aliases:
  - Approximate Nearest Neighbors Oh Yeah
  - annoylib
category:
  main: data
  sub: vector
tags:
  - oss
  - library
icon: si:spotify
summary:
  ja: Spotify製の近似最近傍探索（ANN）ライブラリ。ランダム射影の木で作ったインデックスを読み取り専用ファイルとして保存し、mmapで複数プロセスから共有できる。C++製でPythonバインディングあり。最終リリースは2023年の1.17.3で、Spotifyは後継としてHNSWベースのVoyagerを公開している。Apache-2.0。
  en: Approximate Nearest Neighbors in C++/Python optimized for memory usage and loading/saving to disk.
useCases:
  - 読み取り専用の近傍探索インデックスを複数プロセスで共有したいとき
  - 既存の Annoy ベースの推薦システムを保守したいとき
  - 静的なベクトル集合をファイルに保存して素早く近傍検索したいとき
links:
  repo: https://github.com/spotify/annoy
sources:
  github: spotify/annoy
  pypi: annoy
platforms:
  - linux
  - macos
  - windows
languages:
  - cpp
  - python
relations:
  alternatives:
    - faiss
---

### インストール

PyPI から入れる（C++ は annoylib.h を include するだけ）

```sh
pip install annoy
```

### インデックスの構築と保存

ベクトルを追加して木を構築し、ファイルに保存する（構築後は追加不可）

```python
from annoy import AnnoyIndex
import random

f = 40
t = AnnoyIndex(f, 'angular')  # angular / euclidean / manhattan / hamming / dot
for i in range(1000):
    t.add_item(i, [random.gauss(0, 1) for _ in range(f)])
t.build(10)  # 木の本数
t.save('test.ann')
```

### 読み込みと検索

mmap で即座に読み込み、近傍を取得する

```python
u = AnnoyIndex(40, 'angular')
u.load('test.ann')
print(u.get_nns_by_item(0, 10))
print(u.get_nns_by_vector([0.0] * 40, 10, include_distances=True))
```
