---
name:
  en: rustfmt
aliases:
  - cargo fmt
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:rust/rust-original.svg
summary:
  ja: Rustの公式フォーマッタ。Rust公式スタイルガイドに沿って整形し、rustupのコンポーネントとして配布される。cargo fmtから呼び出すのが一般的で、rustfmt.tomlで行幅などを調整できる（一部の設定はnightly限定）。
  en: Format Rust code.
useCases:
  - Rust のコードを公式スタイルに統一したいとき
  - cargo fmt で CI に書式チェックを入れたいとき
  - 行幅などの整形ルールを rustfmt.toml で調整したいとき
links:
  repo: https://github.com/rust-lang/rustfmt
  docs: https://rust-lang.github.io/rustfmt/
sources:
  github: rust-lang/rustfmt
  tagPattern: '^v?(\d+\.\d+\.\d+)$'
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
relations:
  depends:
    - rustup
  pairs:
    - cargo
---

### よく使うコマンド

インストール（rustup のコンポーネント）

```sh
rustup component add rustfmt
```

クレート全体を整形

```sh
cargo fmt
```

整形されていないファイルを検出（CI 向け）

```sh
cargo fmt --check
```

### 設定（rustfmt.toml）

```toml
edition = "2024"
max_width = 100
use_field_init_shorthand = true
```

### 一部だけ整形しない

```rust
#[rustfmt::skip]
const MATRIX: [i32; 4] = [
    1, 0,
    0, 1,
];
```
