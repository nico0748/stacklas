---
name:
  en: OpenHands
aliases:
  - OpenDevin
  - All Hands AI
  - Agent Canvas
category:
  main: ai
  sub: coding-agent
tags:
  - oss
  - self-hosted
  - gui
  - saas
summary:
  ja: オープンソースの自律型AIソフトウェア開発エージェント（旧OpenDevin、MIT）。現在の中心はセルフホスト型の操作画面Agent Canvasで、OpenHands自身のエージェントに加えClaude Code・Codex・OpenCodeなどACP対応エージェントを、ローカル・Docker・VM・クラウドのバックエンドで動かし、Slack・GitHub・Linearと連携した定期実行の自動化も組める。エージェントSDK（Python）とホスト版OpenHands Cloudもある。
  en: Self-hosted developer control center for coding agents and automations.
useCases:
  - 自社環境でAIソフトウェア開発エージェントをセルフホストしたいとき
  - Claude CodeやCodexなど複数のエージェントを1つの画面で動かしたいとき
  - GitHubやSlackと連携した定期実行の開発自動化を組みたいとき
links:
  website: https://openhands.dev/
  repo: https://github.com/OpenHands/OpenHands
  docs: https://docs.openhands.dev/
sources:
  github: OpenHands/OpenHands
  npm: '@openhands/agent-canvas'
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - python
  - typescript
relations:
  depends:
    - docker
  alternatives:
    - claude-code
  pairs:
    - agent-client-protocol
---

### Agent Canvas をローカルで起動

Node.js 24 以上と uv が必要（サンドボックスなし。エージェントはホストのファイルに直接アクセスする）

```sh
npm install -g @openhands/agent-canvas
agent-canvas
```

フロントエンドだけ / バックエンドだけを起動

```sh
agent-canvas --frontend-only
agent-canvas --backend-only
```

### Docker サンドボックスで起動

http://localhost:8000/canvas を開く（イメージのタグは最新リリースに合わせる）

```sh
docker run -it --rm -p 127.0.0.1:8000:8000 \
  -v openhands-state:/home/openhands/.openhands \
  -v "$HOME/projects:/projects" \
  ghcr.io/openhands/agent-canvas:1.53.0
```
