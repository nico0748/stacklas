---
name:
  en: Serena
aliases:
  - serena-agent
  - oraios/serena
  - Serena MCP
category:
  main: ai
  sub: mcp-server
tags:
  - oss
  - cli
  - server
summary:
  ja: コーディングエージェントにIDE並みの意味的なコード検索・編集機能を与えるMCPツールキット。言語サーバー（40以上の言語）またはJetBrainsプラグインで、シンボル単位の参照・定義ジャンプ・編集を提供し、大きなコードベースでもファイル全体を読ませずに済む。uvで導入。GPL-3.0-or-later（SolidLSPはMIT）。
  en: A powerful MCP toolkit for coding, providing semantic retrieval and editing capabilities - the IDE for your agent.
useCases:
  - 大規模なコードベースでAIにシンボル単位で検索・編集させたいとき
  - ファイル全体を読ませずにトークンを節約したいとき
  - 言語サーバーの定義ジャンプや参照検索をエージェントに使わせたいとき
links:
  website: https://oraios.github.io/serena/
  repo: https://github.com/oraios/serena
  docs: https://oraios.github.io/serena/02-usage/000_intro.html
sources:
  github: oraios/serena
  pypi: serena-agent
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
    - mcp
---

### インストールと初期化

uv で入れる（言語サーバーバックエンドが既定。JetBrains を使うなら `-b JetBrains`）

```sh
uv tool install -p 3.13 serena-agent
serena init
```

### Claude Code に登録

全プロジェクト共通（カレントディレクトリをプロジェクトとして扱う）

```sh
claude mcp add --scope user serena -- serena start-mcp-server --context claude-code --project-from-cwd
```

このプロジェクトだけに登録

```sh
claude mcp add serena -- serena start-mcp-server --context claude-code --project "$(pwd)"
```

起動が遅いときは MCP のタイムアウトを延ばす

```sh
export MCP_TIMEOUT=60000
```
