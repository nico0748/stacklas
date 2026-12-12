---
name:
  en: Ragas
aliases:
  - ragas
category:
  main: observability
  sub: llm-observability
tags:
  - oss
  - library
  - cli
summary:
  ja: RAG・LLM アプリの評価ライブラリ。忠実性（faithfulness）・コンテキストの適合率／再現率・回答関連性などの RAG 向け指標を LLM-as-a-judge で計算し、評価用データセットの自動生成や独自メトリクスの定義もできる。API の変更が多いのでバージョンごとのドキュメントに注意。リポジトリの所有者は explodinggradients から vibrantlabsai に変わった。Apache-2.0。
  en: Supercharge your LLM application evaluations.
useCases:
  - RAGの検索結果と回答の品質を指標で評価したいとき
  - RAG評価用の質問データセットを自動生成したいとき
  - 独自の評価メトリクスをLLM-as-a-judgeで定義したいとき
links:
  website: https://www.ragas.io/
  repo: https://github.com/vibrantlabsai/ragas
  docs: https://docs.ragas.io/
sources:
  github: vibrantlabsai/ragas
  pypi: ragas
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - deepeval
  pairs:
    - langchain
    - llamaindex
---

### インストールとプロジェクト雛形

```sh
pip install ragas
ragas quickstart                          # 利用できるテンプレートの一覧
ragas quickstart rag_eval -o ./my-project # RAG 評価プロジェクトを生成
```

### 独自メトリクスで採点

```python
import asyncio
from openai import AsyncOpenAI
from ragas.llms import llm_factory
from ragas.metrics import DiscreteMetric

llm = llm_factory("gpt-4o", client=AsyncOpenAI())

metric = DiscreteMetric(
    name="summary_accuracy",
    allowed_values=["accurate", "inaccurate"],
    prompt="""Evaluate if the summary is accurate and captures key information.

Response: {response}

Answer with only 'accurate' or 'inaccurate'.""",
)

async def main():
    score = await metric.ascore(llm=llm, response="The product launch was delayed due to supply issues.")
    print(score.value, score.reason)

asyncio.run(main())
```
