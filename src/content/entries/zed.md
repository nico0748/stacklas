---
name:
  en: Zed
aliases:
  - Zed Editor
  - zed-industries
category:
  main: devtools
  sub: editor
tags:
  - oss
  - gui
  - freemium
icon: devicon:zed/zed-original.svg
summary:
  ja: AtomとTree-sitterの作者らによる、Rust製の高速なコードエディタ。独自のGPU描画UIフレームワーク（GPUI）で軽快に動き、リアルタイム共同編集、組み込みのLSP・デバッガ・Git、Vimモードを備える。AI機能はエディタ内のエージェント、編集予測（Zeta）に加え、Agent Client Protocol（Zedが提唱）でClaude Code・Codex・Gemini CLIなど外部エージェントも動かせ、AI機能を全部オフにする設定もある。2026年4月に1.0。macOS・Linux・Windows対応。GPL-3.0-or-later（一部Apache-2.0）で、ホスト型AIは有料プランあり。
  en: A high-performance, multiplayer code editor from the creators of Atom and Tree-sitter.
useCases:
  - 大きなコードベースでも軽快に動くエディタを使いたいとき
  - ペアプログラミングでリアルタイム共同編集をしたいとき
  - Claude Code などの外部エージェントをエディタ内で動かしたいとき
links:
  website: https://zed.dev/
  repo: https://github.com/zed-industries/zed
  docs: https://zed.dev/docs
sources:
  github: zed-industries/zed
license: GPL-3.0-or-later
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
relations:
  alternatives:
    - vscode
    - cursor
  pairs:
    - agent-client-protocol
---

### インストール

macOS / Linux

```sh
brew install --cask zed
curl -f https://zed.dev/install.sh | sh
```

### シェルから開く

```sh
zed .
zed file.rs:42
```

### ショートカット（macOS。Linux/Windows は Cmd→Ctrl）

コマンドパレット / ファイル検索 / プロジェクト全体検索

```text
Cmd+Shift+P / Cmd+P / Cmd+Shift+F
```

エージェントパネルを開く

```text
Cmd+?
```

### 設定（settings.json）

Vim モードを有効化 / AI 機能をすべて無効化

```json
{
  "vim_mode": true,
  "disable_ai": true
}
```
