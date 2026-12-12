---
name:
  en: Microsoft Copilot Studio
aliases:
  - Copilot Studio
  - Power Virtual Agents
category:
  main: automation
  sub: llm-app
tags:
  - saas
  - paid
  - gui
summary:
  ja: Microsoft 365・Power Platform と統合されたローコードの AI エージェント開発サービス（旧 Power Virtual Agents）。指示（Instructions）・ナレッジ（SharePoint・Web サイト・ファイル）・トピック・ツール（Power Automate フロー、コネクタ、MCP）を組み合わせてエージェントを作り、Teams・Microsoft 365 Copilot・Web サイトなどに公開できる。利用量に応じた有料ライセンス（アイコンは Microsoft Copilot のロゴ）。
  en: Low-code platform to build AI agents for Microsoft 365 and beyond.
links:
  website: https://www.microsoft.com/microsoft-copilot/microsoft-copilot-studio
  docs: https://learn.microsoft.com/microsoft-copilot-studio/
license: Proprietary
platforms:
  - web
relations:
  pairs:
    - power-automate
  alternatives:
    - dify
---

### エージェントを作る

1. copilotstudio.microsoft.com で「作成」→ 目的を自然言語で説明するか、指示を手で書く
2. ナレッジに SharePoint サイト・公開 Web サイト・ファイルを追加
3. ツールに Power Automate フロー・コネクタ・MCP サーバーを追加
4. テストパネルで確認 → 公開してチャネル（Teams と Microsoft 365 Copilot、Web サイトなど）を選ぶ

### トピックで使う Power Fx の式

```text
System.User.DisplayName
Concatenate("こんにちは、", System.User.DisplayName, " さん")
If(IsBlank(Topic.OrderId), "注文番号を教えてください", "確認します")
```
