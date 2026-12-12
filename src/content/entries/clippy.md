---
name:
  en: Clippy
aliases:
  - cargo clippy
  - rust-clippy
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:rust/rust-original.svg
summary:
  ja: Rustの公式Linter。800以上のルールで、よくある誤り・非効率な書き方・慣用的でないコードを指摘する。rustupのコンポーネントとして配布され、cargo clippyで実行し、一部は--fixで自動修正できる。
  en: A bunch of lints to catch common mistakes and improve your Rust code.
useCases:
  - Rust の慣用的でない書き方や非効率なコードを指摘してほしいとき
  - Rust の学習中によくある誤りに気づきたいとき
  - CI で Rust コードの品質を自動チェックしたいとき
links:
  website: https://doc.rust-lang.org/clippy/
  repo: https://github.com/rust-lang/rust-clippy
  docs: https://rust-lang.github.io/rust-clippy/stable/index.html
sources:
  github: rust-lang/rust-clippy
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
    - rustfmt
    - cargo
---

### よく使うコマンド

インストール（rustup のコンポーネント）

```sh
rustup component add clippy
```

Lint を実行

```sh
cargo clippy
```

全ターゲット・全 feature を対象に、警告をエラー扱いにする（CI 向け）

```sh
cargo clippy --all-targets --all-features -- -D warnings
```

自動修正

```sh
cargo clippy --fix
```

### 設定（Cargo.toml）

ルールグループやルールごとにレベルを指定

```toml
[lints.clippy]
pedantic = { level = "warn", priority = -1 }
unwrap_used = "deny"
```

### 個別に許可

```rust
#[allow(clippy::too_many_arguments)]
fn build(a: u8, b: u8, c: u8, d: u8, e: u8, f: u8, g: u8, h: u8) {}
```
