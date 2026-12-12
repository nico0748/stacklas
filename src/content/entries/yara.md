---
name:
  en: YARA
category:
  main: security
  sub: malware-re
tags:
  - oss
  - cli
  - library
summary:
  ja: 文字列やバイトパターンのルールでマルウェアを識別・分類するツール。ルール記述は脅威インテリジェンスで共通言語になっている。後継のRust実装YARA-Xもある。
  en: Pattern matching swiss knife for malware researchers.
useCases:
  - 手元のマルウェア検体をルールで分類・識別したいとき
  - 脅威情報として共有されたルールで自社のファイルを検査したいとき
  - インシデント対応で同種の検体を横断的に探したいとき
links:
  website: https://virustotal.github.io/yara/
  repo: https://github.com/VirusTotal/yara
  docs: https://yara.readthedocs.io/
sources:
  github: VirusTotal/yara
platforms:
  - linux
  - macos
  - windows
languages:
  - c
  - python
security:
  caution: true
---

### ルールの例

文字列 + 条件

```text
rule Suspicious_Downloader {
  strings:
    $a = "URLDownloadToFileA" ascii
    $b = { 4D 5A 90 00 }
  condition:
    $b at 0 and $a
}
```

### コマンド

ディレクトリを再帰的にスキャン

```sh
yara -r rules.yar ./samples
```

マッチした文字列も表示

```sh
yara -s rules.yar sample.bin
```
