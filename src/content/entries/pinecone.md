---
name:
  en: Pinecone
category:
  main: data
  sub: vector
tags:
  - saas
  - freemium
  - paid
summary:
  ja: フルマネージドのサーバーレス型ベクトルデータベース（SaaS）。インフラ運用なしでベクトル検索・メタデータフィルタ・統合埋め込み/リランキングが使える。本体はプロプライエタリで、無料のStarterプランと従量課金プランがある（SDKはOSS）。
  en: Fully managed vector database for AI applications.
useCases:
  - インフラを運用せずにベクトル検索を本番投入したいとき
  - サーバーレスの従量課金で小さく RAG を始めたいとき
  - 埋め込み生成やリランキングもマネージドに任せたいとき
links:
  website: https://www.pinecone.io/
  docs: https://docs.pinecone.io/
license: Proprietary
platforms:
  - web
languages:
  - python
  - typescript
relations:
  alternatives:
    - qdrant
    - weaviate
---

### Python SDK

```sh
pip install pinecone
```

インデックス作成 → 投入 → 検索（v11 以降の documents API）

```python
from pinecone import DenseVectorQuery, Pinecone

pc = Pinecone()  # PINECONE_API_KEY を使用
pc.indexes.create(
    name="movies",
    schema={"fields": {"vec": {"type": "dense_vector", "dimension": 3, "metric": "cosine"}}},
    deployment={"deployment_type": "managed", "cloud": "aws", "region": "us-east-1"},
)
index = pc.index("movies")

index.documents.upsert(namespace="ja", documents=[{"_id": "m1", "vec": [0.1, 0.2, 0.3], "title": "Arrival"}])
res = index.documents.search(
    namespace="ja", top_k=5,
    score_by=[DenseVectorQuery(field="vec", values=[0.1, 0.2, 0.3])],
    include_fields=["title"],
)
```

### TypeScript SDK

```sh
npm install @pinecone-database/pinecone
```
