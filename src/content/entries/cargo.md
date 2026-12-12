---
name:
  en: Cargo
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
summary:
  ja: Rust公式のビルドツール兼パッケージマネージャ。Cargo.tomlで依存（crates.io）を管理し、ビルド・テスト・ドキュメント生成・公開まで1つのコマンドで行える。通常はrustupでRustと一緒に入る。
  en: The Rust package manager.
useCases:
  - Rustプロジェクトのビルド・テスト・依存管理を1つのコマンドで行いたいとき
  - crates.ioのライブラリを自分のRustプロジェクトに追加したいとき
  - 自作のRustクレートをcrates.ioに公開したいとき
links:
  website: https://doc.rust-lang.org/cargo/
  repo: https://github.com/rust-lang/cargo
sources:
  github: rust-lang/cargo
  endoflife: rust
  versionFrom: endoflife
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
relations:
  depends:
    - rust
---

### プロジェクト

新規作成 / 依存を追加

```sh
cargo new myapp
cargo add serde --features derive
```

ビルド / 実行 / テスト

```sh
cargo build --release
cargo run
cargo test
```

### 品質チェック

```sh
cargo fmt
cargo clippy
```

### ツールと公開

crates.io のCLIツールをインストール

```sh
cargo install ripgrep
```

依存を更新 / 公開

```sh
cargo update
cargo publish
```
