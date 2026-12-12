---
name:
  en: RAGFlow
category:
  main: automation
  sub: llm-app
tags:
  - oss
  - self-hosted
  - server
  - gui
summary:
  ja: InfiniFlow製のオープンソースRAGエンジン。PDF・Office・画像・表などをDeepDocでレイアウト解析して分割し、引用付きで答えるナレッジベースと、エージェント・ワークフローのビルダーを備える。Docker Composeでセルフホストし、REST API・Python SDK・MCPサーバーで使える。Apache-2.0。
  en: Open-source RAG engine that fuses RAG with agent capabilities.
useCases:
  - 表や図を含むPDFやOffice文書から精度よくRAGを作りたいとき
  - 引用元を示して回答するナレッジベースを構築したいとき
  - Docker ComposeでRAGエンジンをセルフホストしたいとき
links:
  website: https://ragflow.io/
  repo: https://github.com/infiniflow/ragflow
  docs: https://ragflow.io/docs/dev/
sources:
  github: infiniflow/ragflow
  versionFrom: github
platforms:
  - linux
  - web
languages:
  - python
  - typescript
relations:
  depends:
    - docker
  alternatives:
    - dify
  pairs:
    - ollama
---

### Docker Compose で起動

Elasticsearch を使う場合は先に vm.max_map_count を 262144 以上にする

```sh
sudo sysctl -w vm.max_map_count=262144
git clone https://github.com/infiniflow/ragflow.git
cd ragflow/docker
docker compose -f docker-compose.yml up -d
curl -f http://localhost/api/v1/system/healthz
```

### Python SDK でナレッジベースを作って質問

```python
from ragflow_sdk import RAGFlow

rag = RAGFlow(api_key="ragflow-xxxx", base_url="http://localhost:9380")
dataset = rag.create_dataset(name="manuals")
with open("guide.pdf", "rb") as f:
    docs = dataset.upload_documents([{"display_name": "guide.pdf", "blob": f.read()}])
dataset.async_parse_documents([d.id for d in docs])

assistant = rag.create_chat("Helper", dataset_ids=[dataset.id])
session = assistant.create_session()
print(session.ask("返品の条件は？").content)
```
