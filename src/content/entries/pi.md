---
name:
  en: Pi
aliases:
  - pi coding agent
  - pi-mono
  - pi.dev
category:
  main: ai
  sub: coding-agent
tags:
  - oss
  - cli
summary:
  ja: Mario Zechner が作った、最小構成で拡張しやすいターミナル型のエージェントハーネス（TypeScript製、MIT）。サブエージェントやプランモードなどをあえて持たず、拡張・スキル・プロンプトテンプレート・パッケージで自分用に組み立てる思想で、対話モードのほかprint/JSONモード、RPC、SDKとして組み込める。OpenClawのエージェント基盤として知られ、2026年に1.0を公開、現在はEarendil社が開発。
  en: A minimal, extensible agent harness that you can make your own.
useCases:
  - 最小構成のエージェントを拡張で自分好みに組み立てたいとき
  - RPCやSDKでコーディングエージェントを自作ツールに組み込みたいとき
  - JSONモードでエージェントの出力をスクリプトから扱いたいとき
links:
  website: https://pi.dev/
  repo: https://github.com/earendil-works/pi
  docs: https://pi.dev/docs/latest
sources:
  github: earendil-works/pi
  npm: '@earendil-works/pi-coding-agent'
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  alternatives:
    - claude-code
    - opencode
---

### インストール

インストーラー（依存を固定し `pi update` で更新）/ npm（Node.js 22.19 以上）

```sh
curl -fsSL https://pi.dev/install.sh | sh
npm install -g --ignore-scripts @earendil-works/pi-coding-agent
```

### 使い方

作業ディレクトリで起動し、`/login` でサブスクリプションか API キーを接続

```sh
cd /path/to/project
pi
```

```text
/login
```

本体の更新

```sh
pi update
```
