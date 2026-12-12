---
name:
  en: MCP Toolbox for Databases
aliases:
  - mcp-toolbox
  - genai-toolbox
  - Gen AI Toolbox for Databases
  - "@toolbox-sdk/server"
  - toolbox-core
category:
  main: ai
  sub: mcp-server
tags:
  - oss
  - server
icon: si:googlecloud
summary:
  ja: Google製の、AIエージェント・IDEをデータベースにつなぐMCPサーバー。--prebuilt で汎用ツールを使え、tools.yaml に定義したSQLだけを公開するカスタムツールも作れる。AlloyDB・BigQuery・Cloud SQL・PostgreSQL・MySQLなど多数対応。旧名 Gen AI Toolbox for Databases。Go製、Apache-2.0。
  en: MCP Toolbox for Databases is an open source MCP server for databases.
useCases:
  - AIエージェントに決められたSQLだけを実行させたいとき
  - BigQueryやCloud SQLのデータをAIから参照させたいとき
  - PostgreSQLやMySQLをMCPでIDEにつなぎたいとき
links:
  website: https://mcp-toolbox.dev/
  repo: https://github.com/googleapis/mcp-toolbox
  docs: https://mcp-toolbox.dev/
sources:
  github: googleapis/mcp-toolbox
platforms:
  - linux
  - macos
  - windows
languages:
  - go
  - yaml
relations:
  pairs:
    - google-adk
    - postgresql
---

### 既製ツールで DB につなぐ

MCP クライアントの設定（接続情報は環境変数で渡す）

```json
{
  "mcpServers": {
    "toolbox-postgres": {
      "command": "npx",
      "args": ["-y", "@toolbox-sdk/server", "--prebuilt=postgres", "--stdio"]
    }
  }
}
```

### カスタムツールを定義（tools.yaml）

公開するのは定義した SQL だけ

```yaml
kind: source
name: my-pg-source
type: postgres
host: 127.0.0.1
port: 5432
database: toolbox_db
user: toolbox_user
password: my-password
---
kind: tool
name: search-hotels-by-name
type: postgres-sql
source: my-pg-source
description: Search for hotels based on name.
parameters:
  - name: name
    type: string
    description: The name of the hotel.
statement: SELECT * FROM hotels WHERE name ILIKE '%' || $1 || '%';
```

サーバーを起動

```sh
npx @toolbox-sdk/server --config tools.yaml
```
