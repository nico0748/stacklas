---
name:
  en: Nuclei
category:
  main: security
  sub: vuln-scan
tags:
  - oss
  - cli
summary:
  ja: YAMLテンプレートで脆弱性を検査する高速スキャナ。コミュニティのテンプレートでCVEや設定ミスを幅広くチェックする。能動的に通信するため対象の許可が必要。
  en: Fast, template-based vulnerability scanner.
links:
  website: https://docs.projectdiscovery.io/tools/nuclei/overview
  repo: https://github.com/projectdiscovery/nuclei
sources:
  github: projectdiscovery/nuclei
platforms:
  - linux
  - macos
  - windows
languages:
  - go
  - yaml
relations:
  pairs:
    - subfinder
security:
  caution: true
---

### よく使うコマンド

単一ターゲット

```sh
nuclei -u https://target.example
```

重大度で絞る

```sh
nuclei -l urls.txt -severity high,critical
```

テンプレートを更新

```sh
nuclei -update-templates
```

レート制限

```sh
nuclei -l urls.txt -rate-limit 50
```
