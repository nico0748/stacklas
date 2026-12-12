---
name:
  en: x64dbg
category:
  main: security
  sub: malware-re
tags:
  - oss
  - gui
summary:
  ja: Windows向けのオープンソースのユーザーモードデバッガ。x64/x32のバイナリを動的解析できる。マルウェア解析ではアンパッキングなどに使う。
  en: Open-source x64/x32 debugger for Windows.
useCases:
  - Windows の実行ファイルをステップ実行して動的解析したいとき
  - 解析を許可されたマルウェアのアンパッキングをしたいとき
  - CTF で Windows バイナリの挙動を追いたいとき
links:
  website: https://x64dbg.com/
  repo: https://github.com/x64dbg/x64dbg
  docs: https://help.x64dbg.com/
sources:
  github: x64dbg/x64dbg
platforms:
  - windows
languages:
  - cpp
security:
  caution: true
---

### ショートカット

実行 / ステップイン / ステップオーバー

```text
F9 / F7 / F8
```

ブレークポイント切り替え

```text
F2
```

### コマンド

API にブレークポイント

```text
bp VirtualAlloc
```
