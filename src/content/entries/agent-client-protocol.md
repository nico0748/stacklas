---
name:
  en: Agent Client Protocol (ACP)
aliases:
  - ACP
  - agent-client-protocol
  - "@agentclientprotocol/sdk"
  - Zed ACP
category:
  main: ai
  sub: protocol
tags:
  - oss
  - spec
summary:
  ja: コードエディタとAIコーディングエージェントの通信を標準化するプロトコル（エージェント版のLSP）。Zedが2025年に始め、現在は独立したagentclientprotocol組織が管理。エディタがエージェントをサブプロセスとして起動しJSON-RPC over stdioで通信して、差分表示・ツール呼び出し・権限確認を扱う。Zed・JetBrains・Neovim・Emacsなどと、Gemini CLI、アダプタ経由のCodex CLI・Claude Agent SDKなどが対応。IBM発の旧Agent Communication Protocolとは別物。Apache-2.0。
  en: The Agent Client Protocol standardizes communication between code editors and coding agents.
links:
  website: https://agentclientprotocol.com/
  repo: https://github.com/agentclientprotocol/agent-client-protocol
sources:
  github: agentclientprotocol/agent-client-protocol
  versionFrom: none
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
  - typescript
  - python
  - kotlin
  - java
relations:
  pairs:
    - mcp
    - claude-agent-sdk
---

### 公式 SDK

```sh
npm install @agentclientprotocol/sdk          # TypeScript
cargo add agent-client-protocol               # Rust
```

### エージェントの起動コマンド例

クライアント（エディタ）側にはエージェントを起動するコマンドを設定する

```sh
opencode acp       # OpenCode
auggie --acp       # Augment Code
gemini --acp       # Gemini CLI
```

### プロトコルの流れ（JSON-RPC over stdio）

クライアントが initialize でバージョンと機能を交換し、セッションを作ってプロンプトを送る

```json
{"jsonrpc": "2.0", "id": 0, "method": "initialize",
 "params": {"protocolVersion": 1, "clientCapabilities": {"fs": {"readTextFile": true, "writeTextFile": true}}}}
```
