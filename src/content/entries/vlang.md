---
name:
  en: V
  ja: V言語
aliases:
  - Vlang
  - V language
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:vlang/vlang-original.svg
summary:
  ja: Go に似たシンプルな構文の静的型付けコンパイル言語。コードを C に変換してからコンパイルするため高速にビルドでき、依存のない小さな実行ファイルを作れる。変数は既定で変更不可、エラーは Option / Result 型で扱い、Web フレームワーク（veb）・ORM・GUI ライブラリも標準で揃う。まだ 1.0 前の開発段階で、安定版の 0.5 系のほか毎週ビルド（weekly）が公開されている。
  en: A simple, fast, compiled language with Go-like syntax that compiles via C.
useCases:
  - Goに似たシンプルな構文で高速にビルドできるツールを作りたいとき
  - 依存のない小さな実行ファイルを配りたいとき
  - Cのコードに変換して既存のC資産とつなげたいとき
links:
  website: https://vlang.io/
  repo: https://github.com/vlang/v
  docs: https://docs.vlang.io/
sources:
  github: vlang/v
  versionFrom: github
platforms:
  - linux
  - macos
  - windows
languages:
  - vlang
relations:
  alternatives:
    - go
    - rust
---

### インストールと更新

ソースから数秒でビルドできる

```sh
git clone --depth=1 https://github.com/vlang/v
cd v && make          # Windows は make.bat
sudo ./v symlink      # v を PATH に通す
v version
v up                  # 最新版に更新
```

### 実行とビルド

```sh
v run main.v          # コンパイルしてすぐ実行
v run .               # ディレクトリ内の .v をまとめて実行
v -prod -o app .      # 最適化ビルド
v -os windows .       # クロスコンパイル
v -o main.c main.v    # 生成される C コードを確認
v fmt -w .            # 整形
v test .              # *_test.v を実行
v repl                # 対話モード
```

### プロジェクトとパッケージ

```sh
v new myapp           # 新しいプロジェクト（v.mod 付き）
v new --web mysite    # veb を使った Web アプリの雛形
v install markdown    # VPM からパッケージを入れる
v install --git https://github.com/user/repo
v outdated            # 更新があるパッケージ
```
