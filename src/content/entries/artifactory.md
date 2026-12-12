---
name:
  en: JFrog Artifactory
aliases:
  - Artifactory
  - jf
  - JFrog CLI
category:
  main: devtools
  sub: package-manager
tags:
  - paid
  - saas
  - self-hosted
icon: si:jfrog
summary:
  ja: JFrog製のユニバーサルなアーティファクトリポジトリ。npm・PyPI・Maven・NuGet・Dockerイメージ・Helmチャートなど多数の形式を1か所でホスト・プロキシ（キャッシュ）し、ビルド成果物の管理や配布に使う。商用製品で、クラウド版とセルフホスト版がある。操作はJFrog CLI（jf）から行える。
  en: Universal artifact repository manager for all your binaries and packages.
useCases:
  - npm・Maven・Dockerイメージなどの社内成果物を1か所で管理したいとき
  - 外部レジストリをプロキシしてビルドの依存取得を安定させたいとき
  - 商用サポート付きのリポジトリ基盤をクラウドで使いたいとき
links:
  website: https://jfrog.com/artifactory/
  docs: https://docs.jfrog.com/artifactory/
sources:
  versionFrom: none
license: Proprietary
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - java
relations:
  alternatives:
    - nexus-repository
---

### JFrog CLI のセットアップ

インストールしてサーバーを登録

```sh
curl -fL https://install-cli.jfrog.io | sh
jf c add
```

### npm を Artifactory 経由で使う

リポジトリを設定してインストール・公開

```sh
jf npm-config --server-id-resolve=my-server --repo-resolve=npm-virtual \
  --server-id-deploy=my-server --repo-deploy=npm-local
jf npm install
jf npm publish
```

### ファイルのアップロード / ダウンロード

```sh
jf rt upload "dist/*.zip" generic-local/myapp/1.0.0/
jf rt download "generic-local/myapp/1.0.0/*.zip" ./out/
```
