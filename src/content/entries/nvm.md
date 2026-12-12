---
name:
  en: nvm
category:
  main: devtools
  sub: version-manager
tags:
  - oss
  - cli
icon: si:nvm
summary:
  ja: Node.jsのバージョンを切り替えるシェルスクリプト製のツール。.nvmrcでプロジェクトのバージョンを固定できる。
  en: Node Version Manager.
links:
  repo: https://github.com/nvm-sh/nvm
sources:
  github: nvm-sh/nvm
platforms:
  - linux
  - macos
languages:
  - javascript
relations:
  depends:
    - nodejs
---

### よく使うコマンド

LTS をインストールして使う

```sh
nvm install --lts
nvm use --lts
```

.nvmrc のバージョンを使う

```sh
nvm use
```

インストール済み一覧

```sh
nvm ls
```
