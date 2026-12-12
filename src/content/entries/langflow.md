---
name:
  en: Langflow
category:
  main: automation
  sub: llm-app
tags:
  - oss
  - self-hosted
  - gui
icon: si:langflow
summary:
  ja: Python 製のビジュアルな AI エージェント・RAG 構築ツール。コンポーネントを Python で拡張でき、フローは API・MCP サーバーとして公開できる。DataStax 経由で現在は IBM 傘下。MIT ライセンス。
  en: Low-code tool for building and deploying AI-powered agents and workflows.
useCases:
  - ビジュアルにAIエージェントやRAGのフローを組みたいとき
  - Pythonで独自コンポーネントを書いてフローに組み込みたいとき
  - 作ったフローをAPIやMCPサーバーとして公開したいとき
links:
  website: https://www.langflow.org/
  repo: https://github.com/langflow-ai/langflow
  docs: https://docs.langflow.org/
sources:
  github: langflow-ai/langflow
  pypi: langflow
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
    - python
  pairs:
    - langchain
---

### インストールと起動

uv で入れて起動（http://localhost:7860）

```sh
uv pip install langflow
uv run langflow run
```

Docker で起動

```sh
docker run -p 7860:7860 langflowai/langflow:latest
```

### フローを API で実行

```sh
curl -X POST http://localhost:7860/api/v1/run/<flow-id> \
  -H 'Content-Type: application/json' \
  -H 'x-api-key: <LANGFLOW_API_KEY>' \
  -d '{"input_value":"Hello","input_type":"chat","output_type":"chat"}'
```
