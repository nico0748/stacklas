---
name:
  en: Mem0
aliases:
  - mem0ai
  - mem-zero
  - "@mem0/cli"
  - OpenMemory
category:
  main: ai
  sub: framework
tags:
  - oss
  - library
  - freemium
summary:
  ja: AIエージェント・アシスタントに長期記憶を持たせるメモリレイヤー。会話から事実を抽出・保存し、ユーザー・セッション・エージェント単位で意味検索などで取り出せる。Python・TypeScriptライブラリ、セルフホストサーバー、マネージドのMem0 Platform、CLIがある。既定ではOpenAIのLLMと埋め込みを使う。Apache-2.0。
  en: The Memory Layer for your AI Apps.
useCases:
  - チャットボットにユーザーごとの長期記憶を持たせたいとき
  - 会話から重要な事実を抽出して後で検索したいとき
  - 既存のエージェントに後付けで記憶機能を足したいとき
links:
  website: https://mem0.ai/
  repo: https://github.com/mem0ai/mem0
  docs: https://docs.mem0.ai/
sources:
  github: mem0ai/mem0
  pypi: mem0ai
platforms:
  - linux
  - macos
  - windows
languages:
  - python
  - typescript
relations:
  alternatives:
    - letta
  pairs:
    - langgraph
    - qdrant
---

### インストール

Python / TypeScript

```sh
pip install mem0ai
npm install mem0ai
```

### 記憶の保存と検索（Python）

既定は OpenAI のモデルと埋め込みを使う（OPENAI_API_KEY が必要）

```python
from mem0 import Memory

memory = Memory()
memory.add(
    [{"role": "user", "content": "ダークモードと Vim キーバインドが好き"}],
    user_id="alice",
)
results = memory.search(query="alice の好みは？", filters={"user_id": "alice"}, top_k=3)
for r in results["results"]:
    print(r["memory"])
```

### CLI

```sh
npm install -g @mem0/cli
mem0 init
mem0 add "Prefers dark mode and vim keybindings" --user-id alice
mem0 search "What does Alice prefer?" --user-id alice
```
