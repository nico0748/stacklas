---
name:
  en: AWS MCP Servers
aliases:
  - awslabs/mcp
  - awslabs.aws-api-mcp-server
  - awslabs.aws-documentation-mcp-server
  - AWS MCP Server
  - Agent Toolkit for AWS
category:
  main: ai
  sub: mcp-server
tags:
  - oss
  - server
icon: devicon:amazonwebservices/amazonwebservices-original.svg
summary:
  ja: AWS Labsが公開しているAWS用MCPサーバー群（awslabs/mcp）。AWS API・ドキュメント・DB・サーバーレス・コスト・Bedrock AgentCoreなど数十種があり、多くはuvxで起動する。2026年5月に後継の Agent Toolkit for AWS が公開され、一部は非推奨化済み。AWSホストのマネージド版 AWS MCP Server もある。Apache-2.0。
  en: Open source MCP servers for AWS.
useCases:
  - AIエージェントからAWSのドキュメントやAPIを扱わせたいとき
  - AWSのコストやリソース状況をAIに調べさせたいとき
  - Bedrock AgentCoreなどAWS向けの開発をAIに手伝わせたいとき
links:
  docs: https://docs.aws.amazon.com/aws-mcp/latest/userguide/what-is-mcp-server.html
  repo: https://github.com/awslabs/mcp
sources:
  github: awslabs/mcp
  versionFrom: none
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  depends:
    - uv
  pairs:
    - strands-agents
---

### ローカルの MCP サーバーを登録

AWS ドキュメント / AWS API（認証情報とリージョンは環境変数で渡す）

```json
{
  "mcpServers": {
    "awslabs.aws-documentation-mcp-server": {
      "command": "uvx",
      "args": ["awslabs.aws-documentation-mcp-server@latest"],
      "env": { "FASTMCP_LOG_LEVEL": "ERROR", "AWS_DOCUMENTATION_PARTITION": "aws" }
    },
    "awslabs.aws-api-mcp-server": {
      "command": "uvx",
      "args": ["awslabs.aws-api-mcp-server@latest"],
      "env": { "AWS_REGION": "us-east-1" }
    }
  }
}
```

### マネージドの AWS MCP Server（プレビュー）

ローカルのプロキシ経由で AWS ホストのサーバーに接続

```sh
uvx mcp-proxy-for-aws@latest https://aws-mcp.us-east-1.api.aws/mcp
```

### 後継の Agent Toolkit for AWS

```sh
aws configure agent-toolkit
```

Claude Code ではプラグインとして入れる

```text
/plugin install aws-core@claude-plugins-official
```
