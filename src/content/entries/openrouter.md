---
name:
  en: OpenRouter
aliases:
  - openrouter
  - "@openrouter/sdk"
  - openrouter.ai
category:
  main: ai
  sub: sdk
tags:
  - saas
  - freemium
  - library
icon: si:openrouter
summary:
  ja: 400以上のLLM（OpenAI・Anthropic・Google・オープンウェイト各社など）を1つのAPIキーとOpenAI互換エンドポイントで呼べる統合APIサービス。プロバイダ間の自動フォールバック・ルーティング、利用量の一元課金、無料モデル枠がある。本体はプロプライエタリなSaaSで、公式SDKはApache-2.0。
  en: A unified API to access hundreds of AI models through a single endpoint.
useCases:
  - 1つのAPIキーで多数のLLMを試し比べたいとき
  - プロバイダ障害時に自動で別のプロバイダへ切り替えたいとき
  - 複数社のLLM利用料をまとめて支払いたいとき
links:
  website: https://openrouter.ai/
  repo: https://github.com/OpenRouterTeam/typescript-sdk
  docs: https://openrouter.ai/docs
sources:
  github: OpenRouterTeam/typescript-sdk
  versionFrom: none
license: Proprietary (SDK は Apache-2.0)
platforms:
  - web
languages:
  - typescript
  - python
relations:
  alternatives:
    - litellm
  pairs:
    - openai-sdk
    - vercel-ai-sdk
---

### OpenAI 互換エンドポイントで呼ぶ

curl（モデル ID は `<プロバイダ>/<モデル>` 形式。`openrouter/auto` は自動選択）

```sh
curl https://openrouter.ai/api/v1/chat/completions \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model": "openrouter/auto", "messages": [{"role": "user", "content": "Hello"}]}'
```

### OpenAI SDK から使う

base_url を差し替えるだけ

```python
import os
from openai import OpenAI

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.environ["OPENROUTER_API_KEY"],
)
completion = client.chat.completions.create(
    model="openrouter/auto",
    messages=[{"role": "user", "content": "Hello"}],
)
print(completion.choices[0].message.content)
```

### 公式 SDK

インストール

```sh
pip install openrouter
npm install @openrouter/sdk
```
