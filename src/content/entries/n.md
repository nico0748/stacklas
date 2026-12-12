---
name:
  en: n
aliases:
  - tj/n
  - n-install
category:
  main: devtools
  sub: version-manager
tags:
  - oss
  - cli
summary:
  ja: Bashだけで書かれたシンプルなNode.jsバージョンマネージャ。サブシェルやシェル設定の書き換えを使わず、選んだバージョンを/usr/local（N_PREFIXで変更可）に直接インストールして切り替える。macOS・Linux向けで、Windowsはネイティブ非対応（WSLなら可）。
  en: Node.js version management, no subshells, no profile setup, no convoluted API, just simple.
useCases:
  - macOSやLinuxでNode.jsのバージョンを手軽に切り替えたいとき
  - シェルの設定を書き換えずにNode.jsのバージョンを管理したいとき
links:
  repo: https://github.com/tj/n
sources:
  github: tj/n
  npm: n
platforms:
  - linux
  - macos
languages:
  - shell
  - javascript
relations:
  alternatives:
    - nvm
    - fnm
    - volta
  pairs:
    - nodejs
---

### セットアップ

npm 経由で入れる（既存の Node.js がある場合）

```sh
npm install -g n
```

Node.js が無い環境で LTS ごと入れる

```sh
curl -fsSL https://raw.githubusercontent.com/tj/n/master/bin/n | bash -s install lts
```

sudo を避けたいときはインストール先を変える

```sh
export N_PREFIX="$HOME/.n"
export PATH="$N_PREFIX/bin:$PATH"
```

### よく使うコマンド

インストールして切り替える（最新 LTS / 最新 / 指定バージョン）

```sh
n lts
n latest
n 22
```

対話的に選ぶ / インストール済み一覧 / リモートの一覧

```sh
n
n ls
n ls-remote lts
```

切り替えずに別バージョンで実行

```sh
n run 20 app.js
n exec 20 npm test
```

古いバージョンを削除

```sh
n rm 18.20.4
n prune
```
