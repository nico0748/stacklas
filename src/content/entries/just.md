---
name:
  en: just
aliases:
  - justfile
category:
  main: devtools
  sub: task-runner
tags:
  - oss
  - cli
icon: si:just
summary:
  ja: Rust製のコマンドランナー。Makefile風の構文でjustfileにレシピを書き、引数付きレシピや.envの読み込み、任意のシェル・言語での実行ができる。ビルドシステムではないので、Makeの.PHONYやタブ問題などの癖がない。ライセンスはCC0。
  en: Just a command runner.
useCases:
  - プロジェクトでよく使うコマンドを短い名前で呼び出したいとき
  - Makefileの.PHONYやタブの癖なしでタスクを書きたいとき
  - 引数を受け取るタスクや.envを読み込むタスクを定義したいとき
links:
  website: https://just.systems/
  repo: https://github.com/casey/just
sources:
  github: casey/just
  crates: just
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
relations:
  alternatives:
    - make-gnu
    - go-task
    - mise
---

### justfile の例

```just
set dotenv-load

default:
    @just --list

build:
    cargo build --release

test *args:
    cargo test {{args}}

deploy env="staging": build
    ./scripts/deploy.sh {{env}}
```

### 実行

レシピ一覧 / 実行 / 引数を渡す

```sh
just --list
just build
just deploy production
```
