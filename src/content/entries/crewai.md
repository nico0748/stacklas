---
name:
  en: CrewAI
aliases:
  - crewai
  - CrewAI Flows
category:
  main: ai
  sub: framework
tags:
  - oss
  - framework
  - cli
icon: si:crewai
summary:
  ja: 役割・目標を持つ複数のエージェントを「Crew」として協調させるPython製マルチエージェントフレームワーク。イベント駆動で処理を制御する「Flows」も備え、LangChainには依存しない。MITライセンス（商用のAMPプラットフォームは別）。
  en: Framework for orchestrating role-playing, autonomous AI agents.
useCases:
  - 役割と目標を持つ複数のエージェントに分担させて作業したいとき
  - LangChainに依存せずにPythonでマルチエージェントを組みたいとき
  - Flowsでイベント駆動の処理とエージェントを組み合わせたいとき
links:
  website: https://www.crewai.com/
  repo: https://github.com/crewAIInc/crewAI
  docs: https://docs.crewai.com/
sources:
  github: crewAIInc/crewAI
  pypi: crewai
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - langgraph
    - autogen
  pairs:
    - mcp
---

### インストール

uv のツールとして CLI を入れる

```sh
uv tool install crewai
uv tool install crewai --upgrade
```

### プロジェクト

Crew プロジェクトを作成（agents/*.jsonc と crew.jsonc が生成される）

```sh
crewai create crew my_crew
```

依存をインストールして実行

```sh
cd my_crew
crewai install
crewai run
```

### コードで定義（Python）

エージェントとタスクを組み合わせて実行

```python
from crewai import Agent, Crew, Task

researcher = Agent(role="リサーチャー", goal="最新動向を調べる", backstory="技術調査の専門家")
task = Task(description="{topic} の最新動向を3点にまとめる", expected_output="箇条書き3点", agent=researcher)

crew = Crew(agents=[researcher], tasks=[task])
result = crew.kickoff(inputs={"topic": "AIエージェント"})
print(result)
```
