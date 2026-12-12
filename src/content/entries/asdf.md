---
name:
  en: asdf
aliases:
  - asdf-vm
category:
  main: devtools
  sub: version-manager
tags:
  - oss
  - cli
summary:
  ja: プラグイン方式で多言語のランタイムを1つのCLIと.tool-versionsで管理するバージョンマネージャ。v0.16.0でBash実装からGo実装に書き直され、`asdf global`/`asdf local`が`asdf set`に置き換わる・シェルの読み込み方法が変わるなど互換性のない変更があるので、古い記事の手順に注意。
  en: Manage multiple runtime versions with a single CLI tool, extendable via plugins.
useCases:
  - Node・Ruby・Pythonなど複数言語のバージョンを1つのツールで管理したいとき
  - .tool-versionsでチームのランタイムバージョンをそろえたいとき
  - 既存のasdfプラグインを活かしてマイナーなツールも管理したいとき
links:
  website: https://asdf-vm.com/
  repo: https://github.com/asdf-vm/asdf
sources:
  github: asdf-vm/asdf
platforms:
  - linux
  - macos
languages:
  - go
  - shell
relations:
  alternatives:
    - mise
    - pyenv
    - nvm
    - rbenv
    - proto
    - sdkman
---

### セットアップ（v0.16 以降）

シムを PATH に追加（~/.zshrc など）

```sh
export PATH="${ASDF_DATA_DIR:-$HOME/.asdf}/shims:$PATH"
```

### プラグインとインストール

プラグインを追加して、バージョンを入れる

```sh
asdf plugin add nodejs
asdf list all nodejs
asdf install nodejs latest
```

.tool-versions に書かれたものを一括インストール

```sh
asdf install
```

### バージョンの指定

カレントディレクトリの .tool-versions に書く（旧 `asdf local`）

```sh
asdf set nodejs 22.11.0
```

ホームの .tool-versions に書く（旧 `asdf global`）

```sh
asdf set -u nodejs 22.11.0
```
