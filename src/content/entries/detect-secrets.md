---
name:
  en: detect-secrets
category:
  main: security
  sub: vuln-scan
tags:
  - oss
  - cli
icon: si:yelp
summary:
  ja: Yelp が開発したシークレット検出ツール。現在のコードをスキャンして既知の検出結果を .secrets.baseline に記録し、以後は新たに混入したシークレットだけを pre-commit フックで止める「ベースライン方式」が特徴。audit コマンドで検出を対話的に誤検知・本物に仕分けられ、エントロピーやキーワード、各種 API キー形式のプラグインを持つ。Git 履歴全体の走査は対象外。Apache-2.0。
  en: An enterprise friendly way of detecting and preventing secrets in code.
useCases:
  - 既存のシークレットはベースラインに記録し新たな混入だけ止めたいとき
  - pre-commit フックでシークレットのコミットを防ぎたいとき
  - 検出結果を audit で確認して誤検知を整理したいとき
links:
  repo: https://github.com/Yelp/detect-secrets
sources:
  github: Yelp/detect-secrets
  pypi: detect-secrets
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - gitleaks
  pairs:
    - pre-commit
security:
  caution: false
---

### ベースラインを作って監査

```sh
pip install detect-secrets
detect-secrets scan > .secrets.baseline
detect-secrets audit .secrets.baseline
detect-secrets scan --baseline .secrets.baseline   # ベースラインを更新
```

### pre-commit フック

```yaml
repos:
  - repo: https://github.com/Yelp/detect-secrets
    rev: v1.5.0
    hooks:
      - id: detect-secrets
        args: ['--baseline', '.secrets.baseline']
```

誤検知の行はインラインで除外できる

```python
api_key = "not-a-real-key"  # pragma: allowlist secret
```
