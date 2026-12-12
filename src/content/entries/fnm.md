---
name:
  en: fnm
aliases:
  - Fast Node Manager
category:
  main: devtools
  sub: version-manager
icon: devicon:nodejs/nodejs-original.svg
tags:
  - oss
  - cli
summary:
  ja: Rust製の高速なNode.jsバージョンマネージャ（nvmの代替）。単一バイナリでWindowsにも対応し、.nvmrc / .node-version を読んでディレクトリ移動時に自動で切り替えられる。ライセンスはGPL-3.0。
  en: Fast and simple Node.js version manager, built in Rust.
useCases:
  - nvmより高速にNode.jsのバージョンを切り替えたいとき
  - ディレクトリ移動に合わせてNode.jsのバージョンを自動で切り替えたいとき
  - WindowsでもmacOSと同じ方法でNode.jsのバージョンを管理したいとき
links:
  repo: https://github.com/Schniz/fnm
sources:
  github: Schniz/fnm
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
  - javascript
relations:
  alternatives:
    - nvm
    - mise
---

### セットアップ

インストール（macOS / Linux）

```sh
curl -fsSL https://fnm.vercel.app/install | bash
```

シェルに組み込む（cd時に .nvmrc / .node-version で自動切り替え）

```sh
echo 'eval "$(fnm env --use-on-cd --shell zsh)"' >> ~/.zshrc
```

### よく使うコマンド

インストールと切り替え

```sh
fnm install 22
fnm install --lts
fnm use 22
```

デフォルトを設定 / 一覧

```sh
fnm default 22
fnm list
fnm list-remote
```
