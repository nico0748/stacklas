---
name:
  en: Julia
aliases:
  - JuliaLang
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:julia/julia-original.svg
summary:
  ja: 科学技術計算・数値解析のために作られた動的言語。Python のように書けて、型に特化した JIT コンパイルで C に近い速度が出る。多重ディスパッチを中心とした設計が特徴で、微分方程式・最適化・気候や物理のシミュレーションなどの研究分野で使われる。2026年9月の 1.13 で起動やプリコンパイルの高速化、REPL の改良が入った。
  en: A high-level, high-performance dynamic language for technical computing.
useCases:
  - 微分方程式や最適化など、研究用の数値計算を高速に回したいとき
  - Pythonのように書きつつCに近い速度のシミュレーションを作りたいとき
  - 多重ディスパッチを使って科学計算のライブラリを設計したいとき
links:
  website: https://julialang.org/
  repo: https://github.com/JuliaLang/julia
  docs: https://docs.julialang.org/
sources:
  github: JuliaLang/julia
  versionFrom: github
platforms:
  - linux
  - macos
  - windows
languages:
  - julia
relations:
  pairs:
    - jupyterlab
    - vscode
  alternatives:
    - python
    - r
    - matlab
---

### juliaup でバージョン管理

```sh
curl -fsSL https://install.julialang.org | sh   # Linux / macOS
juliaup status          # 入っているバージョン一覧
juliaup add lts         # 長期サポート版を追加
juliaup default release # 既定を最新の安定版に
juliaup update
julia +lts              # バージョンを指定して起動
```

### 実行とプロジェクト環境

```sh
julia --version
julia script.jl
julia --project=. script.jl       # カレントディレクトリの Project.toml を使う
julia --project=. -t auto main.jl # CPU コア数ぶんのスレッドで実行
julia -e 'println(VERSION)'
```

### Pkg でパッケージ管理

REPL で `]` を押すと Pkg モードになる

```text
pkg> activate .          # このディレクトリをプロジェクトにする
pkg> add DataFrames Plots
pkg> status
pkg> update
pkg> instantiate         # Manifest.toml の依存をまとめて入れる
pkg> test                # パッケージのテストを実行
```
