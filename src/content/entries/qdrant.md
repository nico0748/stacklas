---
name:
  en: Qdrant
category:
  main: data
  sub: vector
tags:
  - oss
  - server
  - freemium
icon: si:qdrant
summary:
  ja: Rust製のベクトルデータベース。フィルタつき近傍検索が得意で、セルフホストとクラウド版がある。
  en: Vector database and similarity search engine written in Rust.
useCases:
  - メタデータで絞り込みながらベクトル検索をしたいとき
  - Docker で手軽にセルフホストできるベクトル DB が欲しいとき
  - セルフホストとマネージドクラウドを状況で使い分けたいとき
links:
  website: https://qdrant.tech/
  repo: https://github.com/qdrant/qdrant
  docs: https://qdrant.tech/documentation/
sources:
  github: qdrant/qdrant
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
  - python
relations:
  pairs:
    - llamaindex
---

### Docker で起動

ローカル起動（ダッシュボードは :6333/dashboard）

```sh
docker run -p 6333:6333 -p 6334:6334 qdrant/qdrant
```
