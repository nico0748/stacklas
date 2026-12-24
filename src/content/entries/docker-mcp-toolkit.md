---
name:
  en: Docker MCP Toolkit / MCP Gateway
aliases:
  - docker mcp
  - docker-mcp
  - MCP Gateway
  - Docker MCP Catalog
  - mcp-gateway
category:
  main: ai
  sub: mcp-server
tags:
  - oss
  - cli
icon: si:docker
summary:
  ja: Docker DesktopのMCP Toolkitと、その中核の docker mcp CLIプラグイン（MCP Gateway）。Docker MCP Catalogのサーバーを分離されたコンテナで動かし、1つのゲートウェイに束ねてClaude・Cursor・VS Codeから使える。シークレット・OAuth管理、ツール単位の有効化に対応。プラグインはMIT。
  en: Docker MCP CLI plugin and MCP Gateway.
useCases:
  - MCPサーバーをコンテナで分離して安全に動かしたいとき
  - 複数のMCPサーバーを1つのゲートウェイにまとめてAIツールにつなぎたいとき
  - MCPサーバーのシークレットやOAuthをまとめて管理したいとき
links:
  website: https://docs.docker.com/ai/mcp-catalog-and-toolkit/toolkit/
  repo: https://github.com/docker/mcp-gateway
  docs: https://docs.docker.com/ai/mcp-catalog-and-toolkit/
sources:
  github: docker/mcp-gateway
  tagPattern: '^v?(\d+\.\d+\.\d+)$'
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  depends:
    - docker
  pairs:
    - mcp
---

### プロファイルにサーバーをまとめる

カタログを取得し、プロファイルを作ってクライアントに接続

```sh
docker mcp catalog pull mcp/docker-mcp-catalog
docker mcp profile create --name dev-tools \
  --server catalog://mcp/docker-mcp-catalog/github \
  --connect cursor
docker mcp profile server add dev-tools \
  --server catalog://mcp/docker-mcp-catalog/notion
docker mcp profile list
```

### ゲートウェイを起動

stdio（既定プロファイル）/ プロファイル指定 / ストリーミング HTTP

```sh
docker mcp gateway run
docker mcp gateway run --profile dev-tools
docker mcp gateway run --port 8080 --transport streaming
```

### ツールを絞る・設定する

```sh
docker mcp profile tools <profile-id> --enable github.create_issue --enable github.list_repos
docker mcp profile config <profile-id> --set github.timeout=30
```

Docker Desktop 以外（Docker CE・WSL2 など）で使う場合

```sh
export DOCKER_MCP_IN_CONTAINER=1
docker mcp feature enable profiles
```
