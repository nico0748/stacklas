---
name:
  en: Pixi
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
summary:
  ja: prefix.dev製のRustで書かれたパッケージマネージャ兼ワークフローツール。condaエコシステム（conda-forge）とPyPIのパッケージを1つのpixi.tomlとロックファイルで扱え、タスク実行やグローバルなツールのインストールにも対応する。
  en: Package management made easy.
useCases:
  - conda-forgeとPyPIのパッケージを1つのプロジェクトで扱いたいとき
  - ロックファイルでconda環境を確実に再現できるようにしたいとき
  - プロジェクトのタスクと環境を1つの設定ファイルで管理したいとき
links:
  website: https://pixi.sh/
  repo: https://github.com/prefix-dev/pixi
sources:
  github: prefix-dev/pixi
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
  - python
relations:
  alternatives:
    - conda
    - uv
---

### プロジェクト

インストール（macOS / Linux）/ 新規作成

```sh
curl -fsSL https://pixi.sh/install.sh | sh
pixi init myproj
```

conda パッケージを追加 / PyPI パッケージを追加

```sh
pixi add python=3.13 numpy
pixi add --pypi requests
```

環境内で実行 / シェルに入る

```sh
pixi run python main.py
pixi shell
```

### タスクとグローバルツール

タスクを登録して実行

```sh
pixi task add test "pytest"
pixi run test
```

CLI ツールをグローバルに入れる

```sh
pixi global install ripgrep
```
