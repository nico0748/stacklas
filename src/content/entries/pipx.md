---
name:
  en: pipx
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
icon: si:pipx
summary:
  ja: Python製のCLIアプリをアプリごとに隔離した仮想環境へインストールし、PATHから使えるようにするツール（PyPA）。システムのPythonを汚さずにruffやpoetryなどを入れられる。uvの`uv tool` / `uvx`がほぼ同じ役割を持つ。
  en: Install and Run Python Applications in Isolated Environments.
useCases:
  - ruffやpoetryなどのPython製CLIをシステムを汚さずに入れたいとき
  - Python製ツールごとに依存の衝突を避けて別環境に入れたいとき
  - Python製CLIをインストールせずに一度だけ試したいとき
links:
  website: https://pipx.pypa.io/
  repo: https://github.com/pypa/pipx
sources:
  github: pypa/pipx
  pypi: pipx
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  depends:
    - python
  alternatives:
    - uv
---

### セットアップ

インストール（macOS）と PATH の設定

```sh
brew install pipx
pipx ensurepath
```

### よく使うコマンド

アプリをインストール / インストールせず一時実行

```sh
pipx install ruff
pipx run cowsay hello
```

同じ環境に追加パッケージを入れる

```sh
pipx inject poetry poetry-plugin-export
```

一覧 / すべて更新 / アンインストール

```sh
pipx list
pipx upgrade-all
pipx uninstall ruff
```
