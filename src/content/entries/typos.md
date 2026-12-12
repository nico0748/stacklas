---
name:
  en: typos
aliases:
  - typos-cli
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:rust/rust-original.svg
summary:
  ja: Rust製の高速なスペルミス検出・修正ツール。よくある誤記のリストに基づくため誤検知が少なく、大規模なモノレポでもCIやpre-commitで手軽に回せる。識別子の分割にも対応する。
  en: Source code spell checker.
useCases:
  - コードやドキュメント中のスペルミスをCIで自動検出したいとき
  - 大規模なモノレポで誤検知の少ないスペルチェックを回したいとき
  - 変数名や関数名に紛れた英単語の誤記を一括修正したいとき
links:
  repo: https://github.com/crate-ci/typos
  docs: https://github.com/crate-ci/typos/blob/master/docs/reference.md
sources:
  github: crate-ci/typos
  crates: typos-cli
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
relations:
  alternatives:
    - cspell
  pairs:
    - pre-commit
---

### よく使うコマンド

インストール

```sh
cargo install typos-cli --locked
```

カレントディレクトリ以下を検査

```sh
typos
```

見つかったミスを自動修正

```sh
typos --write-changes
```

### 設定（_typos.toml）

正しい単語として登録

```toml
[default.extend-words]
# "ratatui" を誤記扱いしない
ratatui = "ratatui"

[files]
extend-exclude = ["*.lock", "vendor/"]
```
