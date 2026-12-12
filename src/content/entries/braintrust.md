---
name:
  en: Braintrust
aliases:
  - braintrust.dev
  - autoevals
  - bt
category:
  main: observability
  sub: llm-observability
tags:
  - saas
  - freemium
icon: si:braintrust
summary:
  ja: LLM アプリ・エージェントの評価（Evals）・実験比較・本番トレース・プロンプト管理を行う商用プラットフォーム。データセットとスコアラーで実験を回し、結果を前回との差分で比較できるのが特徴。SDK（Apache-2.0）と評価関数ライブラリ autoevals（MIT）は OSS で、サービスはプロプライエタリで、セルフホスト（ハイブリッド構成）は Enterprise プラン。2026 年 2 月に Series B で 8,000 万ドルを調達。
  en: Platform for evaluating, observing and shipping AI products.
useCases:
  - プロンプト変更の効果を前回との差分で比較したいとき
  - データセットとスコアラーでLLMアプリの評価を継続的に回したいとき
  - 評価から本番トレースまでを商用サービスで一括管理したいとき
links:
  website: https://www.braintrust.dev/
  repo: https://github.com/braintrustdata/braintrust-sdk-python
  docs: https://docs.braintrust.dev/
license: Proprietary
platforms:
  - web
languages:
  - python
  - typescript
relations:
  alternatives:
    - langsmith
    - langfuse
    - arize-phoenix
---

### 評価（Eval）を実行

```sh
pip install braintrust autoevals
```

`eval_tutorial.py`

```python
from autoevals import LevenshteinScorer
from braintrust import Eval

Eval(
    "Say Hi Bot",
    data=lambda: [
        {"input": "Foo", "expected": "Hi Foo"},
        {"input": "Bar", "expected": "Hello Bar"},
    ],
    task=lambda input: "Hi " + input,
    scores=[LevenshteinScorer],
)
```

スタンドアロンの `bt` CLI で実行し、結果を Web UI で前回の実験と比較する

```sh
BRAINTRUST_API_KEY="YOUR_API_KEY" bt eval eval_tutorial.py
```

### 本番のトレースを記録

```python
from braintrust import init_logger, traced, wrap_openai
from openai import OpenAI

logger = init_logger(project="support-bot")
client = wrap_openai(OpenAI())   # LLM 呼び出しを自動でスパン化

@traced
def answer(question: str) -> str:
    res = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": question}],
    )
    return res.choices[0].message.content
```
