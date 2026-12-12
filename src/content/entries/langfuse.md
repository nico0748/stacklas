---
name:
  en: Langfuse
aliases:
  - langfuse
category:
  main: observability
  sub: llm-observability
tags:
  - oss
  - self-hosted
  - saas
  - freemium
summary:
  ja: LLM アプリのトレース・評価・プロンプト管理・データセットを扱うオープンソースのオブザーバビリティ基盤。OpenTelemetry ベースの SDK を持ち、セルフホスト可能。2026 年 1 月に ClickHouse が買収。MIT（ee/ ディレクトリは商用ライセンス）。
  en: Open source LLM engineering platform — observability, metrics, evals, prompt management.
useCases:
  - LLMアプリのトレースや評価基盤をセルフホストしたいとき
  - プロンプトをバージョン管理してアプリから切り替えたいとき
  - OSSのLLMオブザーバビリティで本番の挙動を追いたいとき
links:
  website: https://langfuse.com/
  repo: https://github.com/langfuse/langfuse
  docs: https://langfuse.com/docs
sources:
  github: langfuse/langfuse
  pypi: langfuse
  versionFrom: github
license: MIT (ee/ は商用)
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - typescript
  - python
relations:
  alternatives:
    - langsmith
    - arize-phoenix
    - opik
    - helicone
  pairs:
    - langchain
    - opentelemetry
---

### セルフホスト

Docker Compose でローカル起動（http://localhost:3000）。本番は Helm チャート推奨

```sh
git clone --depth=1 https://github.com/langfuse/langfuse.git
cd langfuse
docker compose up
```

### Python SDK

```sh
pip install langfuse
export LANGFUSE_PUBLIC_KEY=pk-lf-...
export LANGFUSE_SECRET_KEY=sk-lf-...
export LANGFUSE_BASE_URL=https://cloud.langfuse.com   # セルフホストなら http://localhost:3000
```

デコレータで関数をトレース

```python
from langfuse import observe, get_client

@observe()
def answer(question: str) -> str:
    return call_llm(question)

answer("What is Langfuse?")
get_client().flush()   # 短命なスクリプトでは送信を待つ
```

コンテキストマネージャで span / generation を記録

```python
from langfuse import get_client

langfuse = get_client()
with langfuse.start_as_current_observation(as_type="span", name="process-request") as span:
    with langfuse.start_as_current_observation(as_type="generation", name="llm", model="gpt-4o") as gen:
        gen.update(output="Generated response")
    span.update(output="done")
```

### OpenAI のドロップイン計装

```python
from langfuse.openai import openai  # import を差し替えるだけで呼び出しが記録される

openai.chat.completions.create(model="gpt-4o-mini", messages=[{"role": "user", "content": "Hi"}])
```
