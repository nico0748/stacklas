---
name:
  en: yamllint
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:yaml/yaml-original.svg
summary:
  ja: YAMLファイルの構文エラーに加え、キーの重複・インデント・行の長さ・truthy値などのスタイルを検査するPython製Linter。Kubernetesマニフェスト・Ansible・CI設定の検査に広く使われる。GPL-3.0ライセンス。
  en: A linter for YAML files.
useCases:
  - KubernetesマニフェストのYAMLのキー重複やインデント崩れを検出したいとき
  - AnsibleのPlaybookをコミット前に構文チェックしたいとき
  - CI設定ファイルのYAMLの書き方をチームで統一したいとき
links:
  website: https://yamllint.readthedocs.io/
  repo: https://github.com/adrienverge/yamllint
sources:
  github: adrienverge/yamllint
  pypi: yamllint
platforms:
  - linux
  - macos
  - windows
languages:
  - python
  - yaml
relations:
  pairs:
    - pre-commit
---

### よく使うコマンド

インストール

```sh
pip install yamllint
```

カレントディレクトリ以下を検査

```sh
yamllint .
```

GitHub Actions の注釈形式で出力

```sh
yamllint -f github .
```

### 設定（.yamllint）

```yaml
extends: default
rules:
  line-length:
    max: 120
  document-start: disable
```
