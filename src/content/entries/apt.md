---
name:
  en: APT
aliases:
  - apt-get
  - Advanced Package Tool
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
icon: si:debian
summary:
  ja: Debian・Ubuntu系Linuxの標準パッケージマネージャ（.debパッケージ）。OSのリポジトリからソフトウェアを依存関係ごとインストール・更新する。対話的にはapt、スクリプトやDockerfileでは出力が安定したapt-getを使うのが定石。ライセンスはGPL-2.0以降。
  en: APT is the main command-line package manager for Debian and its derivatives.
useCases:
  - UbuntuサーバーにNginxなどのソフトを依存関係ごと入れたいとき
  - DockerfileでDebian系イメージに必要なパッケージを追加したいとき
  - Debian系Linuxのパッケージをまとめて最新に更新したいとき
links:
  website: https://wiki.debian.org/Apt
  repo: https://salsa.debian.org/apt-team/apt
  docs: https://manpages.debian.org/apt
sources:
  versionFrom: none
license: GPL-2.0-or-later
platforms:
  - linux
languages:
  - cpp
relations:
  alternatives:
    - homebrew
  pairs:
    - docker
---

### よく使うコマンド

パッケージ一覧を更新してインストール

```sh
sudo apt update
sudo apt install -y build-essential curl
```

更新 / 削除（設定ごと消すなら purge） / 不要な依存の削除

```sh
sudo apt upgrade
sudo apt remove nginx
sudo apt purge nginx
sudo apt autoremove
```

検索 / 情報 / インストール済み一覧

```sh
apt search ripgrep
apt show ripgrep
apt list --installed
```

### Dockerfile での定番の書き方

```dockerfile
RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl \
 && rm -rf /var/lib/apt/lists/*
```
