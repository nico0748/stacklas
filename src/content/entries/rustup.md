---
name:
  en: rustup
category:
  main: devtools
  sub: version-manager
tags:
  - oss
  - cli
icon: devicon:rust/rust-original.svg
summary:
  ja: Rust公式のツールチェーンインストーラ。stable/beta/nightlyの切り替え、クロスコンパイル用ターゲットやclippy・rustfmtなどのコンポーネントの追加、プロジェクト単位のrust-toolchain.tomlによる固定ができる。
  en: The Rust toolchain installer.
useCases:
  - Rustのstableとnightlyを切り替えて使いたいとき
  - 組み込みやWASM向けのクロスコンパイル用ターゲットを追加したいとき
  - rust-toolchain.tomlでプロジェクトのRustバージョンを固定したいとき
links:
  website: https://rustup.rs/
  repo: https://github.com/rust-lang/rustup
  docs: https://rust-lang.github.io/rustup/
sources:
  github: rust-lang/rustup
  tagPattern: '^v?(\d+\.\d+\.\d+)$'
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
relations:
  pairs:
    - rust
    - cargo
---

### インストールと更新

インストール（macOS / Linux）

```sh
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

ツールチェーンを更新

```sh
rustup update
```

### ツールチェーンの切り替え

nightly を入れて、このディレクトリだけ nightly にする

```sh
rustup toolchain install nightly
rustup override set nightly
```

プロジェクトで固定（rust-toolchain.toml）

```toml
[toolchain]
channel = "1.85"
components = ["clippy", "rustfmt"]
```

### ターゲットとコンポーネント

```sh
rustup target add wasm32-unknown-unknown
rustup component add clippy rustfmt
```
