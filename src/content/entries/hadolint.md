---
name:
  en: Hadolint
aliases:
  - hadolint
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: Dockerfileのベストプラクティス違反を検出するLinter。DL3008（aptのバージョン未固定）などのDLルールに加え、RUN命令内のシェルをShellCheckで検査する。Haskell製、GPL-3.0ライセンス。
  en: Dockerfile linter, validate inline bash, written in Haskell.
useCases:
  - Dockerfile のベストプラクティス違反を検出したいとき
  - apt のバージョン未固定などのビルドの不安定要因を見つけたいとき
  - RUN 命令内のシェルスクリプトもまとめて検査したいとき
links:
  repo: https://github.com/hadolint/hadolint
  docs: https://github.com/hadolint/hadolint#readme
sources:
  github: hadolint/hadolint
platforms:
  - linux
  - macos
  - windows
languages:
  - shell
relations:
  depends:
    - shellcheck
  pairs:
    - docker
---

### よく使うコマンド

Dockerfile を検査

```sh
hadolint Dockerfile
```

インストールせずに Docker で実行

```sh
docker run --rm -i hadolint/hadolint < Dockerfile
```

### 設定（.hadolint.yaml）

```yaml
ignored:
  - DL3008
trustedRegistries:
  - docker.io
  - ghcr.io
```

### 個別に抑制

```dockerfile
# hadolint ignore=DL3008
RUN apt-get update && apt-get install -y curl
```
