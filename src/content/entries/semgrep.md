---
name:
  en: Semgrep
category:
  main: security
  sub: vuln-scan
tags:
  - oss
  - cli
  - freemium
summary:
  ja: コードのパターンをルールで検索する高速な静的解析ツール。セキュリティ脆弱性やバグのパターンを多言語で検出し、CIに組み込める。
  en: Lightweight static analysis for many languages.
links:
  website: https://semgrep.dev/
  repo: https://github.com/semgrep/semgrep
  docs: https://semgrep.dev/docs/
sources:
  github: semgrep/semgrep
  pypi: semgrep
platforms:
  - linux
  - macos
languages:
  - python
  - javascript
  - typescript
  - go
  - java
relations:
  alternatives:
    - trivy
  pairs:
    - github-actions
security:
  caution: false
---

### よく使うコマンド

推奨ルールセットでスキャン

```sh
semgrep scan --config auto
```

OWASP Top 10 ルール

```sh
semgrep scan --config p/owasp-top-ten
```

その場でパターン検索

```sh
semgrep -e 'eval($X)' --lang python .
```
