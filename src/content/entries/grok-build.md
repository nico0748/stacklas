---
name:
  en: Grok Build
aliases:
  - grok
  - grok-cli
  - SpaceXAI
category:
  main: ai
  sub: coding-agent
tags:
  - oss
  - cli
  - gui
summary:
  ja: xAI（現SpaceXAI）のコーディングエージェント。ターミナルのフルスクリーンTUIとして動くgrok CLI（Rust製）で、コードベースの把握・ファイル編集・コマンド実行・Web検索・長時間タスクを、対話・ヘッドレス（CI）・Agent Client Protocol経由のエディタ内で扱う。2026年5月に公開され、作業ディレクトリをクラウドにアップロードする挙動が問題になった後の7月にApache-2.0でオープンソース化（アップロード機能は無効化）。11月末にSpaceXが買収したCursorを統合し、デスクトップのAgents Windowも提供する。SpaceXAIアカウントかxAIのAPIキーが必要。
  en: SpaceXAI's terminal-based AI coding agent.
useCases:
  - xAIのモデルでターミナルからコーディングエージェントを使いたいとき
  - CIでヘッドレスにコーディングエージェントを動かしたいとき
  - Agent Client Protocol対応エディタの中からGrokに作業させたいとき
links:
  website: https://x.ai/cli
  repo: https://github.com/xai-org/grok-build
  docs: https://docs.grok.com/build/overview
sources:
  github: xai-org/grok-build
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
relations:
  alternatives:
    - claude-code
    - openai-codex
    - cursor
  pairs:
    - agent-client-protocol
---

### インストール

macOS / Linux / Git Bash

```sh
curl -fsSL https://x.ai/cli/install.sh | bash
grok --version
```

Windows（PowerShell）

```powershell
irm https://x.ai/cli/install.ps1 | iex
```

### 使い方

プロジェクトで起動（初回はブラウザで認証）

```sh
cd /path/to/project
grok
```

セッション内でクレジットの使用量を確認

```text
/usage
```
