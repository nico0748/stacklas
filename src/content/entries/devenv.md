---
name:
  en: devenv
aliases:
  - devenv.sh
category:
  main: devtools
  sub: version-manager
tags:
  - oss
  - cli
summary:
  ja: Cachix製の、Nixで宣言的な開発環境を作るツール。devenv.nixに言語・パッケージ・サービス（PostgreSQLなど）・プロセス・タスクを書き、devenv shellで入る。2.0で対話的なTUI・Rust製のプロセスマネージャ・評価キャッシュが入り高速になった。Nixの事前インストールが必要。
  en: Fast, Declarative, Reproducible, and Composable Developer Environments using Nix.
useCases:
  - 言語とPostgreSQLなどのサービスをまとめて開発環境として定義したいとき
  - Nixを使ってチームの開発環境を宣言的に再現したいとき
  - 開発用のプロセスやタスクも含めて環境を1ファイルで管理したいとき
links:
  website: https://devenv.sh/
  repo: https://github.com/cachix/devenv
  docs: https://devenv.sh/getting-started/
sources:
  github: cachix/devenv
platforms:
  - linux
  - macos
languages:
  - rust
relations:
  alternatives:
    - mise
  depends:
    - nix
---

### セットアップ

Nix を入れてから devenv をインストール

```sh
sh <(curl -L https://nixos.org/nix/install) --daemon
nix-env --install --attr devenv -f https://github.com/NixOS/nixpkgs/tarball/nixpkgs-unstable
```

### よく使うコマンド

devenv.nix・devenv.yaml を作る / 環境に入る

```sh
devenv init
devenv shell
```

processes に書いたサービスを起動 / CI 用にチェック

```sh
devenv up
devenv test
```

### devenv.nix の例

```nix
{ pkgs, ... }: {
  packages = [ pkgs.git pkgs.jq ];
  languages.python.enable = true;
  languages.python.version = "3.12";
  services.postgres.enable = true;
}
```
