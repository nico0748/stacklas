---
name:
  en: aqua
aliases:
  - aquaproj
  - aqua CLI Version Manager
category:
  main: devtools
  sub: version-manager
tags:
  - oss
  - cli
summary:
  ja: Go製の宣言的なCLIバージョンマネージャ。aqua.yamlに書いたツール（gh・terraform・fzfなど）をプロジェクトごとに固定し、初回実行時に遅延インストールする。標準レジストリにより多数のツールをプラグイン無しで扱え、チェックサム検証やRenovateでの自動更新に対応。日本の企業での採用例が多い。
  en: Declarative CLI Version Manager written in Go.
useCases:
  - ghやterraformなどのCLIのバージョンをプロジェクトごとに固定したいとき
  - CIで必要なCLIツールをチェックサム検証付きで導入したいとき
  - Renovateで開発ツールのバージョン更新を自動化したいとき
links:
  website: https://aquaproj.github.io/
  repo: https://github.com/aquaproj/aqua
sources:
  github: aquaproj/aqua
platforms:
  - linux
  - macos
  - windows
languages:
  - go
  - yaml
relations:
  alternatives:
    - mise
    - asdf
  pairs:
    - renovate
---

### セットアップ

インストールして PATH を通す

```sh
brew install aquaproj/aqua/aqua
export PATH="${AQUA_ROOT_DIR:-${XDG_DATA_HOME:-$HOME/.local/share}/aquaproj-aqua}/bin:$PATH"
```

### よく使うコマンド

aqua.yaml を作り、ツールを追加してインストール

```sh
aqua init
aqua g -i cli/cli junegunn/fzf
aqua i
```

### aqua.yaml の例

```yaml
registries:
  - type: standard
    ref: v4.155.1 # renovate: depName=aquaproj/aqua-registry

packages:
  - name: cli/cli@v2.38.0
  - name: junegunn/fzf@0.43.0
```
