---
name:
  en: W&B Weave
aliases:
  - weave
  - Weights & Biases Weave
category:
  main: observability
  sub: llm-observability
tags:
  - saas
  - freemium
  - library
summary:
  ja: Weights & Biases の LLM アプリ・エージェント向けトレース・評価ツールキット。`@weave.op` を付けた関数の入出力・コスト・レイテンシを自動記録し、データセットとスコアラーで評価（Evaluation）を回して比較できる。OpenAI・Anthropic などの SDK 呼び出しは自動でトレースされる。W&B は 2025 年に CoreWeave が買収。SDK は Apache-2.0、プラットフォームは SaaS（専用クラウド・オンプレは Enterprise）。
  en: Toolkit for tracing and evaluating AI-powered applications, built by Weights & Biases.
useCases:
  - 関数にデコレータを付けるだけでLLM呼び出しを記録したいとき
  - W&Bで実験管理しているチームがLLMアプリも評価したいとき
  - 評価を回してモデルやプロンプトの性能を比較したいとき
links:
  website: https://wandb.ai/site/weave/
  repo: https://github.com/wandb/weave
  docs: https://docs.wandb.ai/weave
license: Proprietary (SDK は Apache-2.0)
platforms:
  - web
languages:
  - python
  - typescript
relations:
  alternatives:
    - langsmith
    - langfuse
    - braintrust
---

### トレース

```sh
pip install weave openai
export WANDB_API_KEY=...
```

```python
import weave
from openai import OpenAI

weave.init("my-team/support-bot")
client = OpenAI()

@weave.op
def extract_name(text: str) -> str:
    res = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": f"Extract the person's name: {text}"}],
    )
    return res.choices[0].message.content

extract_name("My name is Alice.")
```

### 評価（Evaluation）

スコアラーはデータセットの列名と `output` を引数に取る

```python
import asyncio
import weave

@weave.op
def exact_match(expected: str, output: str) -> dict:
    return {"correct": expected.strip() == output.strip()}

evaluation = weave.Evaluation(
    dataset=[
        {"text": "My name is Alice.", "expected": "Alice"},
        {"text": "Bob here.", "expected": "Bob"},
    ],
    scorers=[exact_match],
)
asyncio.run(evaluation.evaluate(extract_name))
```
