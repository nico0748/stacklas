---
name:
  en: mise
aliases:
  - rtx
  - mise-en-place
category:
  main: devtools
  sub: version-manager
tags:
  - oss
  - cli
summary:
  ja: Rust製のポリグロットなツールバージョン管理（asdfの代替）。Node・Python・Goなどを1つのmise.tomlで管理し、環境変数やタスクも扱える。
  en: Polyglot tool version manager, env and task runner.
useCases:
  - Node・Python・Goなどのバージョンを1つの設定ファイルで管理したいとき
  - asdfから移行してより高速なバージョン管理を使いたいとき
  - ディレクトリごとに環境変数やタスクも合わせて切り替えたいとき
links:
  website: https://mise.jdx.dev/
  repo: https://github.com/jdx/mise
sources:
  github: jdx/mise
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
relations:
  alternatives:
    - pyenv
    - nvm
---

### よく使うコマンド

このプロジェクトで使うバージョンを指定

```sh
mise use node@22 python@3.13
```

グローバルに指定

```sh
mise use -g node@lts
```

mise.toml のツールを一括インストール

```sh
mise install
```

タスクを実行

```sh
mise run build
```

シェルに組み込む（zsh）

```sh
echo 'eval "$(mise activate zsh)"' >> ~/.zshrc
```
