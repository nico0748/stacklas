---
name:
  en: sqlmap
category:
  main: security
  sub: web-assessment
tags:
  - oss
  - cli
summary:
  ja: SQLインジェクションの検出と悪用を自動化するツール。多くのDBMSと手法に対応する。影響が大きいので対象と許可の確認は特に慎重に。
  en: Automatic SQL injection and database takeover tool.
useCases:
  - 許可された診断対象のパラメータに SQL インジェクションがあるか確かめたいとき
  - CTF の SQL インジェクション問題を自動化して解きたいとき
  - 手動で見つけた SQL インジェクションの影響範囲を確認したいとき
links:
  website: https://sqlmap.org/
  repo: https://github.com/sqlmapproject/sqlmap
sources:
  github: sqlmapproject/sqlmap
  pypi: sqlmap
platforms:
  - linux
  - macos
  - windows
languages:
  - python
security:
  caution: true
---

### よく使うコマンド

パラメータを検査

```sh
sqlmap -u "https://target.example/item?id=1" --batch
```

Burpで保存したリクエストを使う

```sh
sqlmap -r request.txt --batch
```

DB一覧を取得

```sh
sqlmap -u "https://target.example/item?id=1" --dbs
```

リスクとレベルを調整

```sh
sqlmap -r request.txt --level 3 --risk 1
```
