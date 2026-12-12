---
name:
  en: Pydantic Logfire
aliases:
  - logfire
  - logfire-cli
category:
  main: observability
  sub: llm-observability
tags:
  - saas
  - freemium
  - library
icon: si:pydantic
summary:
  ja: Pydantic チームによる OpenTelemetry ベースのオブザーバビリティ基盤。FastAPI・DB・HTTP クライアントから OpenAI／Anthropic・Pydantic AI の LLM 呼び出しまで 1 行で計装でき、トレースやログを SQL で検索できる。近年は LLM・エージェントの本番観測に注力している。SDK（Python／TypeScript／Rust）は MIT だが、プラットフォームはクローズドソースの SaaS（セルフホストは Enterprise）。
  en: AI observability platform for production LLM and agent systems.
useCases:
  - FastAPIアプリとLLM呼び出しを1つの画面でトレースしたいとき
  - Pydantic AIのエージェントの本番挙動を観測したいとき
  - トレースやログをSQLで検索して分析したいとき
links:
  website: https://pydantic.dev/logfire
  repo: https://github.com/pydantic/logfire
  docs: https://logfire.pydantic.dev/docs/
license: Proprietary (SDK は MIT)
platforms:
  - web
languages:
  - python
  - typescript
  - rust
relations:
  pairs:
    - pydantic-ai
    - fastapi
    - opentelemetry
  alternatives:
    - langfuse
---

### セットアップ

```sh
pip install logfire
uvx logfire-cli auth    # ブラウザで認証
uvx logfire-cli init    # アプリのディレクトリでプロジェクトを紐付け
```

### 計装

```python
import logfire
from fastapi import FastAPI

logfire.configure()

app = FastAPI()
logfire.instrument_fastapi(app)
logfire.instrument_openai()        # OpenAI SDK の呼び出し（トークン数・コスト）を記録
logfire.instrument_pydantic_ai()   # Pydantic AI のエージェント実行を記録
```

### 手動のログとスパン

```python
import logfire

logfire.info("Hello, {name}!", name="world")

with logfire.span("Asking the user their {question}", question="age"):
    ...
```
