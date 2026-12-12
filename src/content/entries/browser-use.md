---
name:
  en: Browser Use
aliases:
  - browser-use
  - browser_use
  - Browser Use Cloud
category:
  main: ai
  sub: framework
tags:
  - oss
  - library
  - cli
  - freemium
summary:
  ja: LLMに実ブラウザを操作させるオープンソースのブラウザエージェント。1.0でモデルがPythonを書いてChrome DevTools Protocolを直接操作する方式に刷新された（0.x系と非互換）。Pythonライブラリ・CLI・ホスト型Browser Use Cloudがあり、自前のLLMとローカルChromeも使える。破壊的変更が多く版固定を推奨。MIT。
  en: "Stealth browser infrastructure for AI agents: the open-source browser agent."
useCases:
  - LLMに実際のブラウザを操作させてWeb作業を自動化したいとき
  - PythonからAIのブラウザエージェントを組み込みたいとき
  - ローカルのChromeと自前のLLMでブラウザ操作を試したいとき
links:
  website: https://browser-use.com/
  repo: https://github.com/browser-use/browser-use
  docs: https://docs.browser-use.com/
sources:
  github: browser-use/browser-use
  pypi: browser-use
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - playwright-mcp
  pairs:
    - pydantic-ai
    - playwright
---

### インストール（Python 3.11+）

版は == で固定する

```sh
uv add 'browser-use==1.0.12'
uv run browser-use login     # Browser Use Cloud のキーを保存
```

### クラウドの既定構成で実行

```python
from browser_use import Agent

result = Agent("Find the number of stars of the browser-use repo").run_sync()
print(result.final_result())
```

### 自前のモデルとローカル Chrome

```python
from browser_use import Agent, Browser, ChatOpenAI

agent = Agent(
    "Find the number of stars of the browser-use repo",
    llm=ChatOpenAI("gpt-6-luna"),      # OPENAI_API_KEY、base_url で互換サーバーも可
    browser=Browser("chromium"),       # 一時プロファイルのローカル Chrome
)
print(agent.run_sync().final_result())
```

### CLI / MCP

コーディングエージェント用スキルの登録、MCP サーバーとして起動

```sh
uv tool install browser-use==1.0.12
browser-use skill install
browser-use --mcp
```
