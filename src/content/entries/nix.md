---
name:
  en: Nix
aliases:
  - nixpkgs
  - Nix flakes
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
icon: devicon:nixos/nixos-original.svg
summary:
  ja: 純粋関数型のパッケージマネージャ。パッケージを/nix/storeにハッシュ付きで隔離して入れるため、複数バージョンの共存・ロールバック・再現可能なビルドができる。パッケージ集nixpkgsは最大級の規模。flakesは今も実験的機能扱いで有効化が必要。Linux・macOSで動き、NixOSの土台でもある。
  en: Nix, the purely functional package manager.
useCases:
  - 同じソフトの複数バージョンを衝突させずに共存させたいとき
  - どのマシンでも同じ結果になる再現可能なビルドを作りたいとき
  - パッケージ更新で壊れた環境を以前の状態にロールバックしたいとき
links:
  website: https://nixos.org/
  repo: https://github.com/NixOS/nix
  docs: https://nix.dev/
sources:
  github: NixOS/nix
  tagPattern: '^v?(\d+\.\d+\.\d+)$'
platforms:
  - linux
  - macos
languages:
  - cpp
relations:
  alternatives:
    - homebrew
---

### セットアップ

マルチユーザーでインストール / flakes と新 CLI を有効化

```sh
sh <(curl -L https://nixos.org/nix/install) --daemon
mkdir -p ~/.config/nix
echo "experimental-features = nix-command flakes" >> ~/.config/nix/nix.conf
```

### 一時的に使う

パッケージ入りのシェルに入る / 入れずに実行

```sh
nix shell nixpkgs#nodejs nixpkgs#python3
nix run nixpkgs#hello
nix-shell -p jq
```

### インストールと開発環境

ユーザープロファイルに入れる（Nix 2.30 未満は `nix profile install`）

```sh
nix profile add nixpkgs#ripgrep
```

flake.nix のテンプレートを作る / devShell に入る

```sh
nix flake init
nix develop
```
