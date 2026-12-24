---
name:
  en: Warp
aliases:
  - Warp Terminal
  - warpdotdev
category:
  main: ai
  sub: coding-agent
tags:
  - oss
  - gui
  - freemium
icon: si:warp
summary:
  ja: Rust製のモダンなターミナルから発展した「エージェント型開発環境」。コマンドをブロック単位で扱う高速なターミナルに、組み込みのコーディングエージェント、コード編集・差分レビュー、チームで共有できるWarp Drive、クラウドエージェントを統合し、Claude Code・Codex・Gemini CLIなど他社のCLIエージェントも中で動かせる。2026年にクライアントをオープンソース化（AGPL-3.0、UIフレームワークはMIT）。無料プランと有料プランがある。
  en: Agentic development environment, born out of the terminal.
useCases:
  - コマンドと出力をブロック単位で扱える高機能なターミナルが欲しいとき
  - ターミナルの中でAIエージェントにコード編集を頼みたいとき
  - よく使うコマンドや手順をWarp Driveでチームと共有したいとき
links:
  website: https://www.warp.dev/
  repo: https://github.com/warpdotdev/warp
  docs: https://docs.warp.dev/
sources:
  github: warpdotdev/warp
  versionScheme: calver
license: AGPL-3.0（UI フレームワークは MIT）
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
relations:
  pairs:
    - claude-code
    - openai-codex
---

### インストール

macOS（Homebrew）/ Windows（winget）。Linux は公式サイトから .deb / .rpm / AppImage

```sh
brew install --cask warp
winget install Warp.Warp
```

### ソースからビルド

```sh
./script/bootstrap
cargo run
```

### 不具合報告

ログと環境情報を添えて GitHub Issue を作成（Warp 内で実行）

```text
/feedback
```
