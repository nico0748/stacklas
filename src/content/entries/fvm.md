---
name:
  en: FVM
aliases:
  - Flutter Version Management
  - fvm
category:
  main: devtools
  sub: version-manager
tags:
  - oss
  - cli
summary:
  ja: Flutter SDKのバージョンをプロジェクトごとに固定・切り替えるツール。複数のSDKをキャッシュして共有するので、チャンネル切り替えのたびに再ダウンロードしなくてよい。設定は.fvmrcに保存され、チームやCIでバージョンをそろえられる。リポジトリはbtwld/fvmに移った。
  en: Flutter Version Management. A simple CLI to manage Flutter SDK versions per project.
useCases:
  - プロジェクトごとに異なるFlutter SDKのバージョンを使い分けたいとき
  - チームやCIでFlutterのバージョンをそろえたいとき
  - Flutterのチャンネル切り替えのたびの再ダウンロードを避けたいとき
links:
  website: https://fvm.app/
  repo: https://github.com/btwld/fvm
sources:
  github: btwld/fvm
platforms:
  - linux
  - macos
  - windows
languages:
  - dart
relations:
  alternatives:
    - asdf
  pairs:
    - flutter
---

### セットアップ

インストール

```sh
curl -fsSL https://fvm.app/install.sh | bash
# または
brew tap btwld/fvm
brew install btwld/fvm/fvm
```

### よく使うコマンド

SDK を入れてプロジェクトに固定（.fvmrc が作られる）

```sh
fvm install stable
fvm use 3.27.1
fvm list
```

システム既定のバージョン

```sh
fvm global 3.27.1
```

プロジェクトの SDK で flutter / dart を実行

```sh
fvm flutter doctor
fvm dart pub get
```
