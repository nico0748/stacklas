---
name:
  en: MCP TypeScript SDK
aliases:
  - "@modelcontextprotocol/server"
  - "@modelcontextprotocol/client"
  - "@modelcontextprotocol/sdk"
  - modelcontextprotocol/typescript-sdk
category:
  main: ai
  sub: mcp-server
tags:
  - oss
  - library
icon: si:modelcontextprotocol
summary:
  ja: Model Context Protocol公式のTypeScript実装。MCPサーバー（stdio・Streamable HTTP）とクライアントを提供。v2でパッケージが @modelcontextprotocol/server と /client に分割され、スキーマはZod v4等で書く。v1（@modelcontextprotocol/sdk、MIT）は当面保守継続、v2はApache-2.0。
  en: Model Context Protocol implementation for TypeScript.
useCases:
  - TypeScriptでMCPサーバーを作りたいとき
  - Node.jsアプリからMCPサーバーに接続するクライアントを書きたいとき
  - Zodでスキーマを定義したツールをMCPで公開したいとき
links:
  website: https://modelcontextprotocol.io/
  repo: https://github.com/modelcontextprotocol/typescript-sdk
sources:
  github: modelcontextprotocol/typescript-sdk
  npm: "@modelcontextprotocol/server"
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  depends:
    - mcp
  pairs:
    - mcp-inspector
    - nodejs
---

### インストール（v2）

```sh
npm install @modelcontextprotocol/server zod
npm install @modelcontextprotocol/client
```

### stdio のサーバー

```typescript
import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";

const server = new McpServer({ name: "greeting-server", version: "1.0.0" });

server.registerTool(
  "greet",
  {
    description: "Greet someone by name",
    inputSchema: z.object({ name: z.string() }),
  },
  async ({ name }) => ({
    content: [{ type: "text", text: `Hello, ${name}!` }],
  }),
);

await server.connect(new StdioServerTransport());
```

### Inspector で確認

```sh
npx @modelcontextprotocol/inspector node build/index.js
```
