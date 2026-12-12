---
name:
  en: Ghidra
category:
  main: security
  sub: malware-re
tags:
  - oss
  - gui
icon: devicon:ghidra/ghidra-original.svg
summary:
  ja: NSAが公開したソフトウェアリバースエンジニアリングツール。逆アセンブル・デコンパイル・スクリプト（Java/Python）による解析ができる。
  en: Software reverse engineering framework by NSA.
useCases:
  - 無料でバイナリを逆アセンブル・デコンパイルして解析したいとき
  - CTF のリバースエンジニアリング問題を解きたいとき
  - マルウェア検体の処理をスクリプトで自動解析したいとき
links:
  website: https://ghidra-sre.org/
  repo: https://github.com/NationalSecurityAgency/ghidra
sources:
  github: NationalSecurityAgency/ghidra
platforms:
  - linux
  - macos
  - windows
languages:
  - java
relations:
  alternatives:
    - ida-free
  pairs:
    - x64dbg
    - yara
security:
  caution: true
---

### ショートカット

関数名・変数名の変更 / 型の変更

```text
L / Ctrl+L
```

相互参照（XREF）を表示

```text
Ctrl+Shift+F（References to）
```

アドレスへ移動 / 文字列検索

```text
G / Search > For Strings
```

### ヘッドレス解析

スクリプトでバッチ解析

```sh
analyzeHeadless /tmp/proj MyProj -import sample.bin -postScript MyScript.java
```
