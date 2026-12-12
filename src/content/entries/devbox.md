---
name:
  en: Devbox
aliases:
  - jetify devbox
category:
  main: devtools
  sub: version-manager
tags:
  - oss
  - cli
icon: si:devbox
summary:
  ja: Jetify製の、プロジェクトごとの開発環境をNixパッケージで再現するツール。Nixの言語を書かずにdevbox.jsonへパッケージ（python@3.12など）を並べるだけで、隔離されたシェルを作れる。Dev ContainerやDockerfileの生成にも対応。
  en: Instant, easy, and predictable development environments.
useCases:
  - Nixの言語を覚えずに再現可能な開発環境を作りたいとき
  - プロジェクトごとに隔離されたシェルで必要なツールをそろえたいとき
  - 開発環境の定義からDev ContainerやDockerfileを生成したいとき
links:
  website: https://www.jetify.com/devbox
  repo: https://github.com/jetify-com/devbox
  docs: https://www.jetify.com/docs/devbox/
sources:
  github: jetify-com/devbox
platforms:
  - linux
  - macos
languages:
  - go
relations:
  alternatives:
    - mise
    - asdf
    - devenv
  depends:
    - nix
---

### セットアップ

インストール（Nix が無ければ自動で入る）

```sh
curl -fsSL https://get.jetify.com/devbox | bash
```

### プロジェクトの環境

devbox.json を作ってパッケージを追加

```sh
devbox init
devbox add python@3.12 nodejs@22 postgresql@17
```

隔離されたシェルに入る / スクリプトを実行

```sh
devbox shell
devbox run test
```

devbox.json の例

```json
{
  "packages": ["python@3.12", "nodejs@22"],
  "shell": {
    "init_hook": ["echo ready"],
    "scripts": {
      "test": "pytest"
    }
  }
}
```

### 生成

Dev Container の設定を書き出す

```sh
devbox generate devcontainer
```
