---
name:
  en: Dify
category:
  main: automation
  sub: llm-app
tags:
  - self-hosted
  - saas
  - freemium
  - gui
icon: si:dify
summary:
  ja: チャットボット・RAG・AIエージェント・ワークフローを GUI で組み、API として公開できる LLM アプリ開発基盤。ナレッジベース、プラグイン、MCP 連携を備える。Apache-2.0 を改変した独自ライセンスで、マルチテナント SaaS としての提供やロゴ・著作権表示の削除に制限がある。
  en: Production-ready platform for agentic workflow development.
useCases:
  - 社内文書を使うRAGチャットボットをGUIで作りたいとき
  - LLMを使った業務ワークフローをノーコードで組んでAPI公開したいとき
  - 非エンジニアとAIアプリのプロンプトを一緒に調整したいとき
links:
  website: https://dify.ai/
  repo: https://github.com/langgenius/dify
  docs: https://docs.dify.ai/
sources:
  github: langgenius/dify
license: Dify Open Source License (modified Apache-2.0)
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - python
  - typescript
relations:
  depends:
    - docker
  alternatives:
    - flowise
    - langflow
  pairs:
    - ollama
---

### セルフホスト

Docker Compose で起動（http://localhost/install で初期設定）

```sh
git clone https://github.com/langgenius/dify.git
cd dify/docker
cp .env.example .env
docker compose up -d
```

### アプリを API から呼ぶ

チャットアプリにメッセージを送る（API キーはアプリの「API アクセス」で発行）

```sh
curl -X POST 'http://localhost/v1/chat-messages' \
  -H 'Authorization: Bearer app-xxxxxxxx' \
  -H 'Content-Type: application/json' \
  -d '{"inputs":{},"query":"こんにちは","response_mode":"blocking","user":"user-1"}'
```

ワークフローアプリを実行

```sh
curl -X POST 'http://localhost/v1/workflows/run' \
  -H 'Authorization: Bearer app-xxxxxxxx' \
  -H 'Content-Type: application/json' \
  -d '{"inputs":{"topic":"AI"},"response_mode":"blocking","user":"user-1"}'
```
