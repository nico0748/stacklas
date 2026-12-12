---
name:
  en: Model Context Protocol
aliases:
  - MCP
category:
  main: ai
  sub: protocol
tags:
  - oss
  - spec
icon: si:modelcontextprotocol
summary:
  ja: LLMアプリと外部のツール・データソースをつなぐためのオープンプロトコル。サーバーを1つ作れば対応する多くのクライアントから使える。
  en: Open protocol connecting LLM apps to tools and data.
useCases:
  - 社内ツールやデータを多くのAIクライアントから使えるようにしたいとき
  - LLMアプリに外部ツール連携を標準的な方法で加えたいとき
  - 自作のツールをClaudeやCursorなどで共通に使いたいとき
links:
  website: https://modelcontextprotocol.io/
  repo: https://github.com/modelcontextprotocol/modelcontextprotocol
sources:
  github: modelcontextprotocol/modelcontextprotocol
  versionFrom: none
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - python
---

### 開発ツール

MCP Inspector でサーバーを検証

```sh
npx @modelcontextprotocol/inspector node build/index.js
```

Python SDK をインストール

```sh
pip install "mcp[cli]"
```

TypeScript SDK をインストール

```sh
npm install @modelcontextprotocol/sdk
```
