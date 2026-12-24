---
name:
  en: LibreChat
category:
  main: ai
  sub: chat-ui
tags:
  - oss
  - self-hosted
  - gui
summary:
  ja: OpenAI・Anthropic・Google・Azure・AWS Bedrock・Ollama など複数の LLM を一つの UI で使えるオープンソースの ChatGPT 代替。マルチユーザー認証（OAuth・LDAP など）、エージェント、MCP、コードインタープリター、ファイル検索（RAG）を備え、librechat.yaml でカスタムエンドポイントを追加できる。2025年11月に ClickHouse が買収。MIT。
  en: Enhanced ChatGPT clone with agents, MCP and multi-provider support for self-hosting.
useCases:
  - 社内向けにChatGPT風のチャットを複数LLM対応でセルフホストしたいとき
  - OAuthやLDAPでログインさせるマルチユーザーのAIチャットを立てたいとき
  - librechat.yamlで独自のLLMエンドポイントを追加したいとき
links:
  website: https://www.librechat.ai/
  repo: https://github.com/danny-avila/LibreChat
  docs: https://www.librechat.ai/docs
sources:
  github: danny-avila/LibreChat
  tagPattern: '^v?(\d+\.\d+\.\d+)$'
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - typescript
  - javascript
relations:
  depends:
    - docker
    - mongodb
  alternatives:
    - open-webui
---

### Docker Compose で起動

```sh
git clone https://github.com/danny-avila/LibreChat.git
cd LibreChat
cp .env.example .env
docker compose up -d
```

http://localhost:3080 を開いてアカウントを作成。API キーは .env か UI で設定する

### カスタムエンドポイント（librechat.yaml）

OpenAI 互換 API（Ollama など）を追加する

```yaml
version: 1.3.19
endpoints:
  custom:
    - name: "Ollama"
      apiKey: "ollama"
      baseURL: "http://host.docker.internal:11434/v1/"
      models:
        default: ["llama3.1"]
        fetch: true
      titleConvo: true
      titleModel: "current_model"
```
