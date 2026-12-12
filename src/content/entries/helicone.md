---
name:
  en: Helicone
aliases:
  - helicone
category:
  main: observability
  sub: llm-observability
tags:
  - oss
  - saas
  - self-hosted
  - freemium
summary:
  ja: LLM API の呼び出しをプロキシ（AI Gateway）経由で記録し、コスト・レイテンシ・セッションを可視化するツール。baseURL を差し替えるだけで導入できる。Apache-2.0。2026 年に Mintlify に買収されメンテナンスモードに入っているため、新規採用は注意。
  en: Open-source LLM observability platform and AI gateway.
useCases:
  - baseURLを差し替えるだけでLLM APIの呼び出しを記録したいとき
  - Heliconeで記録済みのLLM呼び出しのコストやレイテンシを分析するとき
links:
  website: https://www.helicone.ai/
  repo: https://github.com/Helicone/helicone
  docs: https://docs.helicone.ai/
sources:
  github: Helicone/helicone
platforms:
  - linux
  - web
languages:
  - typescript
relations:
  alternatives:
    - litellm
---

### AI Gateway 経由で呼び出す

OpenAI 互換クライアントの baseURL を変えるだけで、リクエストが記録される

```ts
import OpenAI from 'openai';

const client = new OpenAI({
  baseURL: 'https://ai-gateway.helicone.ai',
  apiKey: process.env.HELICONE_API_KEY,
});

const res = await client.chat.completions.create({
  model: 'gpt-4o-mini',
  messages: [{ role: 'user', content: 'Hello!' }],
});
```

```python
from openai import OpenAI
import os

client = OpenAI(base_url="https://ai-gateway.helicone.ai", api_key=os.environ["HELICONE_API_KEY"])
```

### セルフホスト

```sh
git clone https://github.com/Helicone/helicone.git
cd helicone/docker
cp .env.example .env
./helicone-compose.sh helicone up
```
