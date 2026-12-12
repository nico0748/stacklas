---
name:
  en: OpenLLMetry
aliases:
  - traceloop-sdk
  - Traceloop
category:
  main: observability
  sub: llm-observability
tags:
  - oss
  - library
summary:
  ja: Traceloop が開発する OpenTelemetry ベースの LLM アプリ計装ライブラリ群。OpenAI・Anthropic・Bedrock などの LLM、LangChain・LlamaIndex、ベクトル DB の呼び出しを自動でスパン化し、Jaeger・Datadog・Honeycomb など任意の OTel 対応バックエンドに送れる。2026 年 3 月に Traceloop が ServiceNow に買収されたが、OpenLLMetry は OSS のまま継続すると表明している。Apache-2.0。
  en: Open-source observability for your GenAI or LLM application, based on OpenTelemetry.
useCases:
  - LLM呼び出しを既存のOpenTelemetry基盤で監視したいとき
  - DatadogやHoneycombにLLMアプリのトレースを送りたいとき
  - LangChainやベクトルDBの呼び出しを自動でスパン化したいとき
links:
  website: https://www.traceloop.com/openllmetry
  repo: https://github.com/traceloop/openllmetry
  docs: https://www.traceloop.com/docs/openllmetry/introduction
sources:
  github: traceloop/openllmetry
  pypi: traceloop-sdk
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  depends:
    - opentelemetry
  pairs:
    - langchain
    - llamaindex
  alternatives:
    - arize-phoenix
---

### SDK の初期化

```sh
pip install traceloop-sdk
```

```python
from traceloop.sdk import Traceloop
from traceloop.sdk.decorators import task, workflow

Traceloop.init(app_name="support-bot", disable_batch=True)  # 開発中は即時送信

@task(name="retrieve_docs")
def retrieve(question: str) -> list[str]:
    ...

@workflow(name="answer_question")
def answer(question: str) -> str:
    docs = retrieve(question)
    ...
```

### 送信先を変える

OTLP エンドポイントを指定すれば任意の OpenTelemetry 対応基盤へ送れる

```sh
export TRACELOOP_BASE_URL=http://otel-collector:4318
export TRACELOOP_HEADERS="Authorization=Bearer <token>"
```

### 個別の計装だけを使う

```sh
pip install opentelemetry-instrumentation-openai
```

```python
from opentelemetry.instrumentation.openai import OpenAIInstrumentor

OpenAIInstrumentor().instrument()
```
