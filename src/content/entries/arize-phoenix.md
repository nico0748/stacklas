---
name:
  en: Arize Phoenix
aliases:
  - phoenix
  - arize-phoenix
  - openinference
category:
  main: observability
  sub: llm-observability
tags:
  - oss
  - self-hosted
  - server
summary:
  ja: Arize AI 製の LLM アプリ向けトレース・評価・実験ツール。OpenTelemetry と OpenInference 計装に基づき、ローカル1コマンドで起動できる。Elastic License 2.0（ソース公開だがマネージドサービスとしての提供は不可）。
  en: Open-source AI observability and evaluation platform.
useCases:
  - LLMアプリのトレースをローカルで手軽に確認したいとき
  - OpenTelemetryベースでLLMアプリを計装したいとき
  - RAGの回答品質を評価して実験を比較したいとき
links:
  website: https://phoenix.arize.com/
  repo: https://github.com/Arize-ai/phoenix
  docs: https://arize.com/docs/phoenix
sources:
  github: Arize-ai/phoenix
  pypi: arize-phoenix
license: Elastic-2.0
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - python
  - typescript
relations:
  alternatives:
    - opik
  pairs:
    - llamaindex
    - opentelemetry
---

### 起動

ローカルで起動（UI は http://localhost:6006）

```sh
pip install arize-phoenix
phoenix serve

# インストール無しで
uvx arize-phoenix serve
```

Docker（6006: UI / OTLP HTTP、4317: OTLP gRPC）

```sh
docker run -p 6006:6006 -p 4317:4317 arizephoenix/phoenix:latest
```

### トレースの送信（Python）

`phoenix.otel.register` で OpenTelemetry を設定し、OpenInference 計装を自動適用

```sh
pip install arize-phoenix-otel openinference-instrumentation-openai openai
export PHOENIX_COLLECTOR_ENDPOINT=http://localhost:6006
```

```python
from phoenix.otel import register

tracer_provider = register(project_name="my-llm-app", auto_instrument=True)

import openai
openai.OpenAI().chat.completions.create(
    model="gpt-4o-mini", messages=[{"role": "user", "content": "Hello"}]
)
```

### 計装の自動セットアップ

プロジェクトのフレームワークを検出して計装コードを入れる CLI

```sh
npx @arizeai/phoenix-cli setup
```
