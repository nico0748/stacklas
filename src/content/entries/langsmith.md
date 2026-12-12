---
name:
  en: LangSmith
aliases:
  - langsmith
category:
  main: observability
  sub: llm-observability
tags:
  - saas
  - freemium
icon: si:langchain
summary:
  ja: LangChain 社の LLM アプリ向けトレース・評価・プロンプト管理プラットフォーム。LangChain / LangGraph と環境変数だけで連携し、フレームワーク無しでも SDK で使える。SDK は MIT だがサービスはプロプライエタリ（セルフホストは Enterprise プラン）。
  en: Platform for tracing, evaluating, and monitoring LLM applications and agents.
useCases:
  - LangChainやLangGraphのアプリを環境変数だけでトレースしたいとき
  - 評価用データセットでLLMアプリの回帰テストを回したいとき
  - プロンプトをチームで管理・改善したいとき
links:
  website: https://www.langchain.com/langsmith
  repo: https://github.com/langchain-ai/langsmith-sdk
  docs: https://docs.langchain.com/langsmith
license: Proprietary
platforms:
  - web
languages:
  - python
  - typescript
relations:
  pairs:
    - langchain
    - langgraph
---

### 設定

環境変数を設定すると LangChain / LangGraph の実行が自動でトレースされる

```sh
pip install -U langsmith
export LANGSMITH_TRACING=true
export LANGSMITH_API_KEY=lsv2_...
export LANGSMITH_PROJECT=my-project            # 省略時は default
# EU リージョン: export LANGSMITH_ENDPOINT=https://eu.api.smith.langchain.com
```

### 任意の関数をトレース（Python）

```python
import openai
from langsmith import traceable
from langsmith.wrappers import wrap_openai

client = wrap_openai(openai.Client())   # OpenAI 呼び出しを自動記録

@traceable
def pipeline(question: str) -> str:
    res = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": question}],
    )
    return res.choices[0].message.content

pipeline("Hello, world!")
```

### TypeScript

```ts
import OpenAI from 'openai';
import { traceable } from 'langsmith/traceable';
import { wrapOpenAI } from 'langsmith/wrappers';

const client = wrapOpenAI(new OpenAI());

const pipeline = traceable(async (q: string) => {
  const res = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: q }],
  });
  return res.choices[0].message.content;
}, { name: 'pipeline' });
```
