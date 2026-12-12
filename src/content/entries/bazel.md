---
name:
  en: Bazel
aliases:
  - bazelisk
  - Blaze
category:
  main: devtools
  sub: task-runner
tags:
  - oss
  - cli
icon: devicon:bazel/bazel-original.svg
summary:
  ja: Google社内のBlazeを元にした多言語対応のビルド・テストシステム。BUILDファイルにターゲットと依存を厳密に宣言し、サンドボックス化された再現可能なビルド、増分ビルド、リモートキャッシュ・リモート実行で巨大なモノレポを高速に扱う。Bazel 9でWORKSPACEが廃止され、依存はMODULE.bazel（Bzlmod）で管理する。導入はバージョンを固定できるBazeliskが推奨。
  en: A fast, scalable, multi-language and extensible build system.
useCases:
  - 多言語が混在する巨大なモノレポを高速にビルドしたいとき
  - リモートキャッシュでチーム全体のビルド結果を共有したいとき
  - サンドボックス化された再現可能なビルドを徹底したいとき
links:
  website: https://bazel.build/
  repo: https://github.com/bazelbuild/bazel
  docs: https://bazel.build/docs
sources:
  github: bazelbuild/bazel
platforms:
  - linux
  - macos
  - windows
languages:
  - java
  - cpp
relations:
  alternatives:
    - make-gnu
    - gradle
    - nx
    - turborepo
---

### セットアップ

Bazelisk（.bazelversion のバージョンを自動取得）

```sh
brew install bazelisk
# または
npm install -g @bazel/bazelisk
```

### よく使うコマンド

全ターゲットをビルド / テスト / 実行

```sh
bazel build //...
bazel test //...
bazel run //app:main
```

依存関係を調べる

```sh
bazel query 'deps(//app:main)'
```

### MODULE.bazel と BUILD の例

```python
# MODULE.bazel
module(name = "myapp")
bazel_dep(name = "rules_cc", version = "0.2.4")
```

```python
# app/BUILD.bazel
load("@rules_cc//cc:defs.bzl", "cc_binary")

cc_binary(
    name = "main",
    srcs = ["main.cc"],
)
```
