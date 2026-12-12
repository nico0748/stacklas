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
  ja: Microsoft 365・Power Platform と統合されたローコードのAIエージェント開発サービス（旧 Power Virtual Agents）。指示・ナレッジ（SharePoint・Web・ファイル）・トピック・ツール（Power Automate・コネクタ・MCP）を組み合わせ、Teams や Web に公開できる。利用量に応じた有料。
  en: Low-code platform to build AI agents for Microsoft 365 and beyond.
useCases:
  - Microsoft 365のデータを使う社内向けAIエージェントをローコードで作りたいとき
  - 作ったエージェントをTeamsに公開したいとき
  - Power Automateのフローをエージェントから呼び出したいとき
links:
  website: https://www.microsoft.com/en-us/microsoft-365-copilot/microsoft-copilot-studio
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
