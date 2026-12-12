---
name:
  en: Opik
aliases:
  - comet opik
category:
  main: observability
  sub: llm-observability
tags:
  - oss
  - self-hosted
  - saas
  - freemium
summary:
  ja: Comet 製の LLM アプリ・RAG・エージェント向けトレース／評価／プロンプト最適化プラットフォーム。LLM-as-a-judge の評価指標を内蔵し、セルフホストも Comet のクラウドも使える。Apache-2.0。
  en: Debug, evaluate, and monitor your LLM applications, RAG systems, and agentic workflows.
useCases:
  - 組み込みのLLM-as-a-judge評価指標をすぐに使いたいとき
  - RAGやエージェントのトレースをセルフホストで集めたいとき
  - プロンプトを自動で最適化して改善したいとき
links:
  website: https://www.comet.com/site/products/opik/
  repo: https://github.com/comet-ml/opik
  docs: https://www.comet.com/docs/opik/
sources:
  github: comet-ml/opik
  pypi: opik
  versionFrom: github
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - java
  - python
  - typescript
---

### セルフホスト

ローカルに Opik を起動（UI は http://localhost:5173）

```sh
git clone https://github.com/comet-ml/opik.git
cd opik
./opik.sh
```

### Python SDK

```sh
pip install opik
opik configure          # ローカルのサーバー or Comet の API キー / ワークスペースを設定
```

```python
import opik
from opik import track
from opik.integrations.openai import track_openai
from openai import OpenAI

opik.configure(use_local=True)   # セルフホストに送る場合
client = track_openai(OpenAI())  # OpenAI 呼び出しを自動記録

@track
def answer(question: str) -> str:
    res = client.chat.completions.create(
        model="gpt-4o-mini", messages=[{"role": "user", "content": question}]
    )
    return res.choices[0].message.content

answer("What is Opik?")
```
