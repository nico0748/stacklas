---
name:
  en: ChatGPT Desktop
aliases:
  - ChatGPT
  - ChatGPT for Mac
  - ChatGPT for Windows
category:
  main: ai
  sub: chat-ui
tags:
  - gui
  - freemium
icon: file:openai-agents-sdk.svg
summary:
  ja: OpenAIのChatGPT公式デスクトップアプリ（macOS・Windows）。ショートカットで呼び出すチャットバー、画面やスクリーンショットの共有、音声会話、VS Code・Xcode・ターミナルなど他のアプリの内容を読んで答える連携を備え、Web版と同じ会話履歴・プロジェクト・GPTsを使える。コネクタで外部サービスにつなげ、開発者モードではリモートMCPサーバーも追加できる。無料プランと有料プランがあり、プロプライエタリ。
  en: The official ChatGPT desktop app for macOS and Windows.
useCases:
  - 作業中にショートカットでChatGPTをすぐ呼び出したいとき
  - VS Codeやターミナルの内容を読ませて質問したいとき
  - Web版と同じ会話履歴やプロジェクトをデスクトップで使いたいとき
links:
  website: https://chatgpt.com/download
  docs: https://help.openai.com/
license: Proprietary
platforms:
  - macos
  - windows
relations:
  alternatives:
    - claude-desktop
  pairs:
    - openai-codex
---

### ショートカット

チャットバーを開く（既定。設定で変更可）

```text
macOS:   Option + Space
Windows: Alt + Space
```

### インストール

macOS は Homebrew でも入る（Windows は Microsoft Store から）

```sh
brew install --cask chatgpt
```
