---
name:
  en: Zig
aliases:
  - ziglang
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:zig/zig-original.svg
summary:
  ja: 「隠れた制御フローも隠れたメモリ確保もない」ことを掲げる、Cの後継を目指したシステムプログラミング言語。コンパイル時実行（comptime）とCとの高い相互運用性が特徴で、コンパイラ同梱のzig ccはクロスコンパイル用のCコンパイラとしても使われる。BunやGhosttyなどで採用されており、2025年11月に開発拠点をGitHubからCodebergへ移した。1.0前で、2026年10月の0.17ではビルドシステムの刷新やインクリメンタルコンパイルの改善が入った。
  en: A general-purpose systems language and toolchain for robust, optimal, reusable software.
useCases:
  - Cの代わりに、隠れたメモリ確保のない低レベルなコードを書きたいとき
  - comptimeでコンパイル時にコードを生成・計算したいとき
  - 既存のCライブラリを使いながらクロスコンパイルしたいとき
links:
  website: https://ziglang.org/
  repo: https://codeberg.org/ziglang/zig
  docs: https://ziglang.org/learn/
version: 0.17.1
license: MIT
platforms:
  - linux
  - macos
  - windows
languages:
  - zig
relations:
  alternatives:
    - rust
    - odin
---

### インストールと確認

バージョン確認と、環境（標準ライブラリの場所など）の表示

```sh
zig version
zig env
```

Python の環境に入れる（PyPI の ziglang パッケージ）

```sh
pip install ziglang
python -m ziglang version
```

### 実行とビルド

1 ファイルを実行・ビルド・テスト

```sh
zig run main.zig
zig build-exe main.zig -O ReleaseFast
zig test main.zig
```

プロジェクトを作ってビルド

```sh
zig init
zig build run
zig build -Doptimize=ReleaseSafe -Dtarget=x86_64-windows
```

書式を整える

```sh
zig fmt src/
```

### パッケージ管理

依存パッケージを build.zig.zon に追加

```sh
zig fetch --save git+https://github.com/<owner>/<repo>
```

### C コンパイラとして使う

zig cc / zig c++ でクロスコンパイル

```sh
zig cc -o app main.c
zig cc -target aarch64-linux-musl -o app-arm64 main.c
zig c++ -target x86_64-windows-gnu -o app.exe main.cpp
```
