---
name:
  en: Chroma
aliases:
  - chromadb
  - Chroma DB
category:
  main: data
  sub: vector
tags:
  - oss
  - embedded
  - server
  - freemium
summary:
  ja: AIアプリ向けのオープンソース検索・ベクトルデータベース。Pythonから組み込みで手軽に使え、埋め込み生成・メタデータ/全文フィルタも内蔵。コアはRust製で、クライアント・サーバー構成やマネージドのChroma Cloudもある。Apache-2.0。
  en: Open-source search and retrieval database for AI applications.
useCases:
  - RAG の試作でベクトル DB を Python から手軽に組み込みたいとき
  - 埋め込み生成からメタデータ検索までを1つで済ませたいとき
  - ローカルで作った検索をそのままサーバー構成に移したいとき
links:
  website: https://www.trychroma.com/
  repo: https://github.com/chroma-core/chroma
  docs: https://docs.trychroma.com/
sources:
  github: chroma-core/chroma
  pypi: chromadb
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
  - python
  - typescript
relations:
  alternatives:
    - qdrant
    - pgvector
  pairs:
    - langchain
---

### インストールと起動

Python クライアント / サーバーモード

```sh
pip install chromadb
chroma run --path ./chroma_data
```

Docker（:8000）

```sh
docker run -p 8000:8000 chromadb/chroma
```

### 基本操作（Python）

```python
import chromadb

client = chromadb.PersistentClient(path="./chroma_data")  # サーバーなら chromadb.HttpClient(host="localhost", port=8000)
col = client.get_or_create_collection("docs")

col.add(ids=["d1", "d2"], documents=["猫の飼い方", "犬の散歩"], metadatas=[{"src": "a"}, {"src": "b"}])
res = col.query(query_texts=["ペットの世話"], n_results=1, where={"src": "a"})
print(res["documents"])
```
