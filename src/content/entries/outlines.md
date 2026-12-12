---
name:
  en: Outlines
aliases:
  - outlines
  - dottxt outlines
  - .txt Outlines
category:
  main: ai
  sub: framework
tags:
  - oss
  - library
summary:
  ja: .txt（dottxt）製の構造化生成ライブラリ。生成中にトークンを制約し、出力が必ずPydanticモデル・JSONスキーマ・正規表現・Literal等の型に合うようにする。transformers・llama.cpp・vLLM・Ollama・OpenAIなど多くのバックエンドで同じコードが動き、vLLM等の構造化出力の土台にもなっている。Apache-2.0。
  en: Structured outputs for LLMs.
useCases:
  - LLMの出力を必ずPydanticモデルやJSONスキーマに合わせたいとき
  - ローカルモデルで形式が崩れない構造化出力を得たいとき
  - 同じコードで複数の推論バックエンドを切り替えたいとき
links:
  website: https://dottxt-ai.github.io/outlines/
  repo: https://github.com/dottxt-ai/outlines
  docs: https://dottxt-ai.github.io/outlines/
sources:
  github: dottxt-ai/outlines
  pypi: outlines
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - guidance
    - baml
  pairs:
    - transformers
    - vllm
---

### インストール

```sh
pip install outlines
```

### モデルを読み込む（transformers）

```python
import outlines
from transformers import AutoTokenizer, AutoModelForCausalLM

MODEL_NAME = "microsoft/Phi-3-mini-4k-instruct"
model = outlines.from_transformers(
    AutoModelForCausalLM.from_pretrained(MODEL_NAME, device_map="auto"),
    AutoTokenizer.from_pretrained(MODEL_NAME),
)
```

### 型を指定して生成

Literal で分類 / Pydantic モデルで JSON

```python
from typing import Literal
from pydantic import BaseModel

sentiment = model(
    "Analyze: 'This product completely changed my life!'",
    Literal["Positive", "Negative", "Neutral"],
)

class Ticket(BaseModel):
    title: str
    priority: Literal["low", "medium", "high"]

ticket_json = model("Create a ticket: the login page is down", Ticket)
ticket = Ticket.model_validate_json(ticket_json)
```
