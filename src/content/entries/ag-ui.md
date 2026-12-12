---
name:
  en: AG-UI (Agent-User Interaction Protocol)
aliases:
  - AG-UI
  - agui
  - ag-ui-protocol
  - "@ag-ui/core"
category:
  main: ai
  sub: protocol
tags:
  - oss
  - spec
summary:
  ja: AIエージェントとユーザー向けフロントエンドをつなぐイベントベースのオープンプロトコル。トークンのストリーミング、ツール呼び出し、共有ステート、人の承認待ちなどを標準イベントとしてHTTP（SSE等）で流す。CopilotKit主導で、LangGraph・CrewAI・Mastra・Google ADKなどが対応し、2026年9月に1.0公開。MIT。
  en: The open protocol that connects any agent to any app.
useCases:
  - エージェントの途中経過をフロントエンドにストリーミング表示したいとき
  - 人の承認待ちを含むエージェントのUIを作りたいとき
  - LangGraphやMastraのエージェントをReactアプリにつなぎたいとき
links:
  website: https://docs.ag-ui.com/
  repo: https://github.com/ag-ui-protocol/ag-ui
  docs: https://docs.ag-ui.com/spec/1.0
sources:
  github: ag-ui-protocol/ag-ui
  npm: "@ag-ui/core"
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - typescript
  - python
  - csharp
relations:
  pairs:
    - a2a
    - mcp
---

### アプリを雛形から作る

CopilotKit（Next.js）やターミナルクライアントと、選んだエージェントフレームワークをつないだ雛形

```sh
npx create-ag-ui-app@latest
```

### 素のプロトコルでエージェントを書く（Python）

RunAgentInput を受け取り、イベントをストリームで返す HTTP エンドポイント

```sh
pip install ag-ui-protocol fastapi uvicorn
```

```python
import uuid
from fastapi import FastAPI, Request
from fastapi.responses import StreamingResponse
from ag_ui.core import (
    PROTOCOL_VERSION, RunAgentInput, RunStartedEvent, RunFinishedEvent,
    TextMessageStartEvent, TextMessageContentEvent, TextMessageEndEvent,
)
from ag_ui.encoder import EventEncoder

app = FastAPI()

@app.post("/")
async def run_agent(input_data: RunAgentInput, request: Request):
    encoder = EventEncoder(accept=request.headers.get("accept"))

    async def events():
        yield encoder.encode(RunStartedEvent(
            thread_id=input_data.thread_id, run_id=input_data.run_id,
            protocol_version=PROTOCOL_VERSION,
        ))
        message_id = str(uuid.uuid4())
        yield encoder.encode(TextMessageStartEvent(message_id=message_id, role="assistant"))
        yield encoder.encode(TextMessageContentEvent(message_id=message_id, delta="Hello from AG-UI!"))
        yield encoder.encode(TextMessageEndEvent(message_id=message_id))
        yield encoder.encode(RunFinishedEvent(thread_id=input_data.thread_id, run_id=input_data.run_id))

    return StreamingResponse(events(), media_type=encoder.get_content_type())
```

```sh
uvicorn server:app --port 8000
```
