---
name:
  en: Amp
aliases:
  - Amp Code
  - ampcode
  - Sourcegraph Amp
category:
  main: ai
  sub: coding-agent
tags:
  - cli
  - saas
summary:
  ja: Sourcegraph発のコーディングエージェントで、現在は独立したAmp社が開発。最先端モデルを使い切る方針で、トークンを上乗せなしの従量課金で提供する。2026年3月にVS Code・Cursor向けの拡張を終了してCLIに一本化し、5月に作り直した新アーキテクチャでは、CLIで始めたスレッドを ampcode.com から遠隔操作でき、プラグインAPI・自動コンパクションを備える。AGENTS.md の共同提唱者の一社。プロプライエタリ。
  en: Frontier coding agent for your terminal.
useCases:
  - 最先端モデルを上乗せなしの従量課金で使うコーディングエージェントが欲しいとき
  - CLIで始めた作業スレッドをブラウザから確認・操作したいとき
  - 長い作業を自動コンパクション付きでエージェントに任せたいとき
links:
  website: https://ampcode.com/
  docs: https://ampcode.com/manual
sources:
  npm: '@ampcode/cli'
  versionFrom: none
license: Proprietary
platforms:
  - linux
  - macos
  - windows
relations:
  alternatives:
    - claude-code
    - openai-codex
  pairs:
    - agents-md
    - mcp
---

### インストール

直接インストール（推奨）。npm の場合は `@ampcode/cli`（旧 `@sourcegraph/amp`）

```sh
curl -fsSL https://ampcode.com/install.sh | bash
```

### 使い方

対話モードで起動

```sh
amp
```

1回だけ実行して結果を出力（スクリプト・CI 向け）

```sh
amp -x "このディレクトリのテストを実行して失敗を要約して"
```
