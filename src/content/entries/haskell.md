---
name:
  en: Haskell
aliases:
  - GHC
  - GHCi
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:haskell/haskell-original.svg
summary:
  ja: 遅延評価と強力な型推論を備えた純粋関数型言語。副作用を型（IO）で分けて扱うのが特徴で、金融系のバックエンド、Pandoc・ShellCheckなどのツール、コンパイラや型システムの研究に使われる。標準処理系GHCは2025年12月の9.14で初めて長期サポート（LTS）版の扱いになった。
  en: An advanced, purely functional programming language with lazy evaluation and type inference.
useCases:
  - 副作用を型で分けた純粋関数型でバグの少ないコードを書きたいとき
  - 型システムを活かしてコンパイラや構文解析器を作りたいとき
  - 遅延評価や型クラスなど関数型の考え方を深く学びたいとき
links:
  website: https://www.haskell.org/
  repo: https://gitlab.haskell.org/ghc/ghc
  docs: https://www.haskell.org/documentation/
sources:
  endoflife: ghc
  versionFrom: endoflife
license: BSD-3-Clause
platforms:
  - linux
  - macos
  - windows
languages:
  - haskell
relations:
  alternatives:
    - ocaml
    - rust
  pairs:
    - nix
---

### ツールチェーンの導入

GHCup で GHC・cabal・言語サーバー（HLS）をまとめて入れ、バージョンを確認

```sh
ghcup tui                      # 対話画面でバージョンを選ぶ
ghcup install ghc recommended
ghc --version
cabal --version
```

### 実行とコンパイル

1 ファイルをそのまま実行、またはネイティブバイナリにコンパイル

```sh
runghc Main.hs
ghc -O2 Main.hs -o app
./app
```

対話環境 GHCi（`:t 式` で型、`:r` で再読み込み、`:q` で終了）

```sh
ghci
ghci Main.hs
```

### cabal でプロジェクト管理

```sh
mkdir my-app && cd my-app
cabal init --non-interactive   # カレントディレクトリに雛形を作る
cabal build
cabal run
cabal repl            # プロジェクトを読み込んだ GHCi
cabal test
cabal update          # Hackage のパッケージ一覧を更新
```

依存は `.cabal` ファイルの `build-depends` に書く（例: `build-depends: base, text, containers`）。Stackage のスナップショットで固定したい場合は Stack を使う。

```sh
stack new my-app
stack build
stack exec my-app
```
