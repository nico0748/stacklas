---
name:
  en: Kilo Code
aliases:
  - kilo
  - kilocode
  - Kilo CLI
category:
  main: ai
  sub: coding-agent
tags:
  - oss
  - cli
  - gui
  - freemium
summary:
  ja: VS Code・JetBrains・CLIで使えるオープンソースのコーディングエージェント（MIT）。Cline／Roo Codeの流れをくむVS Code拡張として始まり、同じエージェントをCLI・クラウドエージェント・PRの自動レビューでも使える。Kiloのアカウント経由で多数のモデルを従量課金で使えるほか、自前のAPIキーやローカルモデルも指定できる。2026年5月にRoo Codeが終了した際の移行先の一つ。
  en: Open-source AI coding agent for VS Code, JetBrains and the CLI.
useCases:
  - Roo Codeから移行できるVS Code向けエージェントを探しているとき
  - 1つのアカウントで多数のモデルを従量課金で試したいとき
  - 同じエージェントをIDE・CLI・PRレビューで使い分けたいとき
links:
  website: https://kilo.ai/
  repo: https://github.com/Kilo-Org/kilocode
  docs: https://kilo.ai/docs
sources:
  github: Kilo-Org/kilocode
  npm: '@kilocode/cli'
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - typescript
relations:
  alternatives:
    - cline
    - claude-code
  pairs:
    - vscode
    - mcp
---

### CLI のインストールと起動

npm / インストーラー / Homebrew

```sh
npm install -g @kilocode/cli
curl -fsSL https://kilo.ai/cli/install | bash
brew install Kilo-Org/tap/kilo
```

プロジェクトで起動

```sh
cd /path/to/repo
kilo
```

### エディタ拡張

VS Code 拡張を CLI から入れる

```sh
code --install-extension kilocode.Kilo-Code
```
