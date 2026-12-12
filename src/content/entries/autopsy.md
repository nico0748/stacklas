---
name:
  en: Autopsy
category:
  main: security
  sub: forensics
tags:
  - oss
  - gui
summary:
  ja: The Sleuth KitをベースにしたGUIのデジタルフォレンジックプラットフォーム。ディスクイメージからファイル・履歴・タイムラインを調査する。
  en: Digital forensics platform built on The Sleuth Kit.
useCases:
  - インシデント対応でディスクイメージからファイルや履歴を調べたいとき
  - 削除されたファイルや操作のタイムラインを GUI で確認したいとき
  - コマンドに慣れていなくてもフォレンジック調査を始めたいとき
links:
  website: https://www.autopsy.com/
  repo: https://github.com/sleuthkit/autopsy
sources:
  github: sleuthkit/autopsy
platforms:
  - windows
  - linux
  - macos
languages:
  - java
relations:
  pairs:
    - volatility
security:
  caution: true
---
