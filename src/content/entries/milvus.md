---
name:
  en: Milvus
aliases:
  - pymilvus
  - Milvus Lite
category:
  main: data
  sub: vector
tags:
  - oss
  - server
  - self-hosted
icon: si:milvus
summary:
  ja: 大規模向けのクラウドネイティブなベクトルデータベース。分散構成でKubernetes上に数十億ベクトルまで水平スケールでき、単一マシン用のStandaloneや pip で入るMilvus Liteもある。LF AI & Data Foundation のプロジェクト（主開発はZilliz、マネージド版はZilliz Cloud）。Go/C++製、Apache-2.0。
  en: High-performance, cloud-native vector database built for scalable vector ANN search.
useCases:
  - 数十億ベクトル規模の検索を Kubernetes 上でスケールさせたいとき
  - Milvus Lite で試作した検索を本番の分散構成へ移したいとき
  - 大規模な類似画像検索や推薦の基盤を自前で運用したいとき
links:
  website: https://milvus.io/
  repo: https://github.com/milvus-io/milvus
  docs: https://milvus.io/docs
sources:
  github: milvus-io/milvus
platforms:
  - linux
  - macos
  - windows
languages:
  - go
  - cpp
  - python
relations:
  alternatives:
    - qdrant
  pairs:
    - kubernetes
---

### 起動

Milvus Lite（ローカルファイルで動く。Python のみ）

```sh
pip install -U "pymilvus[milvus-lite]"
```

Docker で Standalone（:19530）

```sh
curl -sfL https://raw.githubusercontent.com/milvus-io/milvus/master/scripts/standalone_embed.sh -o standalone_embed.sh
bash standalone_embed.sh start
bash standalone_embed.sh stop
```

### 基本操作（pymilvus）

```python
from pymilvus import MilvusClient

client = MilvusClient("milvus_demo.db")  # サーバーなら MilvusClient(uri="http://localhost:19530")
client.create_collection(collection_name="demo", dimension=3)
client.insert(collection_name="demo", data=[{"id": 1, "vector": [0.1, 0.2, 0.3], "text": "hello"}])

res = client.search(collection_name="demo", data=[[0.1, 0.2, 0.3]], limit=2, output_fields=["text"])
print(res)
```
