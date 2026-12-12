---
name:
  en: proto
aliases:
  - moonrepo proto
category:
  main: devtools
  sub: version-manager
tags:
  - oss
  - cli
icon: si:moonrepo
summary:
  ja: moonrepo製のRustで書かれた多言語対応バージョンマネージャ。Node・Bun・Deno・Python・Go・Rustなどを.prototoolsで管理し、WASMプラグインで対応ツールを拡張できる。チェックサム検証に対応し、モノレポツールmoonのツールチェーン基盤にもなっている。
  en: A pluggable multi-language version manager.
useCases:
  - BunやDenoを含む複数ランタイムのバージョンを固定したいとき
  - moonのモノレポでツールチェーンのバージョンをそろえたいとき
  - WASMプラグインで独自ツールのバージョン管理を追加したいとき
links:
  website: https://moonrepo.dev/proto
  repo: https://github.com/moonrepo/proto
  docs: https://moonrepo.dev/docs/proto
sources:
  github: moonrepo/proto
  crates: proto_cli
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
relations:
  alternatives:
    - mise
---

### インストール

```sh
bash <(curl -fsSL https://moonrepo.dev/install/proto.sh)
```

### よく使うコマンド

ツールをインストール

```sh
proto install node 22
proto install python 3.13
```

このディレクトリの .prototools にバージョンを固定

```sh
proto pin node 22
```

.prototools に書かれたものを一括インストール / 更新確認

```sh
proto install
proto outdated
```

.prototools の例

```toml
node = "22"
pnpm = "10"
```
