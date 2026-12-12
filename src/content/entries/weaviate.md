---
name:
  en: Weaviate
category:
  main: data
  sub: vector
tags:
  - oss
  - server
  - self-hosted
  - freemium
summary:
  ja: Go製のオープンソースのベクトルデータベース。オブジェクトとベクトルを一緒に保存し、ベクトル検索とキーワード（BM25）のハイブリッド検索、取り込み時の自動ベクトル化、マルチテナンシーを備える。マネージドのWeaviate Cloudもある。BSD-3-Clause。
  en: Open-source vector database that stores both objects and vectors.
useCases:
  - ベクトル検索とキーワード検索のハイブリッド検索をしたいとき
  - 取り込み時に自動でベクトル化してデータを入れたいとき
  - マルチテナントの SaaS でテナントごとにデータを分けたいとき
links:
  website: https://weaviate.io/
  repo: https://github.com/weaviate/weaviate
  docs: https://docs.weaviate.io/
sources:
  github: weaviate/weaviate
platforms:
  - linux
  - macos
  - windows
languages:
  - go
  - python
  - typescript
relations:
  alternatives:
    - qdrant
    - milvus
---

### Docker で起動

REST :8080 / gRPC :50051

```sh
docker run -p 8080:8080 -p 50051:50051 cr.weaviate.io/semitechnologies/weaviate:1.36.0
```

### Python クライアント（v4）

```sh
pip install -U weaviate-client
```

コレクション作成 → 投入 → 検索（ベクトルは自前で渡す例）

```python
import weaviate
from weaviate.classes.config import Configure, DataType, Property

client = weaviate.connect_to_local()
client.collections.create(
    name="Article",
    properties=[Property(name="content", data_type=DataType.TEXT)],
    vector_config=Configure.Vectors.self_provided(),
)
articles = client.collections.get("Article")
articles.data.insert(properties={"content": "ベクトル検索の基礎"}, vector=[0.1, 0.2, 0.3])

res = articles.query.near_vector(near_vector=[0.1, 0.2, 0.3], limit=1)
print(res.objects[0].properties)
client.close()
```

ハイブリッド検索（キーワード + ベクトル）

```python
articles.query.hybrid(query="ベクトル検索", alpha=0.5, limit=5)
```
