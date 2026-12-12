---
name:
  en: Rust
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:rust/rust-original.svg
summary:
  ja: 所有権と借用の仕組みでメモリ安全性を保証するシステムプログラミング言語。ガベージコレクションなしで高速に動作する。
  en: Memory-safe systems programming language.
useCases:
  - メモリ安全性を保ちながら高速なシステムソフトを書きたいとき
  - GCによる停止を避けたい低レイテンシなサーバーを作りたいとき
  - 高速なCLIツールやWebAssemblyモジュールを作りたいとき
links:
  website: https://www.rust-lang.org/
  repo: https://github.com/rust-lang/rust
  docs: https://doc.rust-lang.org/book/
sources:
  github: rust-lang/rust
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
---

### cargo

新しいプロジェクトを作成

```sh
cargo new myapp
```

ビルドして実行

```sh
cargo run
```

リリースビルド

```sh
cargo build --release
```

依存クレートを追加

```sh
cargo add serde --features derive
```

Lint と整形

```sh
cargo clippy
cargo fmt
```

### ツールチェーン

rustup で最新安定版に更新

```sh
rustup update stable
```
