---
name:
  en: Vespa
aliases:
  - vespa.ai
  - Vespa Cloud
  - vespa-cli
category:
  main: data
  sub: vector
tags:
  - oss
  - server
  - self-hosted
  - saas
icon: si:vespa
summary:
  ja: 大規模なベクトル検索・全文検索（BM25）・構造化フィルタとランキング（機械学習モデル推論を含む）を1つのエンジンで処理する検索・レコメンド基盤。Yahoo発で、データ更新とクエリをリアルタイムに分散処理し、RAGやハイブリッド検索に使われる。マネージド版は Vespa Cloud。Apache-2.0。
  en: Search, make inferences in and organize vectors, tensors, text and structured data, at serving time and any scale.
useCases:
  - ベクトル検索と BM25 と機械学習ランキングを1つで組みたいとき
  - 大規模なレコメンドや検索をリアルタイム更新で運用したいとき
  - RAG 向けにハイブリッド検索を本番規模で動かしたいとき
links:
  website: https://vespa.ai
  repo: https://github.com/vespa-engine/vespa
  docs: https://docs.vespa.ai
sources:
  github: vespa-engine/vespa
platforms:
  - linux
  - macos
  - windows
languages:
  - java
  - cpp
relations:
  alternatives:
    - weaviate
    - milvus
    - qdrant
---

### ローカルで起動

Docker でコンテナを起動し、Vespa CLI の接続先をローカルにする

```sh
docker run --detach --name vespa --hostname vespa-container \
  --publish 8080:8080 --publish 19071:19071 \
  vespaengine/vespa
vespa config set target local
```

### サンプルアプリをデプロイ

サンプルアプリケーションを取得してデプロイする

```sh
vespa clone album-recommendation myapp && cd myapp
vespa deploy --wait 300
```

### クエリ

YQL で検索する

```sh
vespa query "select * from music where true"
```
