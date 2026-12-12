---
name:
  en: Homebrew
aliases:
  - brew
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
icon: devicon:homebrew/homebrew-original.svg
summary:
  ja: macOS（とLinux）向けの定番パッケージマネージャ。CLIツールはFormula、GUIアプリはCaskで入れられ、Brewfileで環境を一括再現できる。
  en: The Missing Package Manager for macOS (or Linux).
links:
  website: https://brew.sh/
  repo: https://github.com/Homebrew/brew
  docs: https://docs.brew.sh/
sources:
  github: Homebrew/brew
platforms:
  - linux
  - macos
languages:
  - ruby
---

### よく使うコマンド

インストール（CLI / GUI アプリ）

```sh
brew install ripgrep
brew install --cask visual-studio-code
```

更新

```sh
brew update
brew upgrade
brew cleanup
```

検索 / 情報 / 問題の診断

```sh
brew search postgresql
brew info postgresql@17
brew doctor
```

### Brewfile とサービス

今の環境を Brewfile に書き出す / Brewfile から一括インストール

```sh
brew bundle dump
brew bundle
```

バックグラウンドサービスとして起動

```sh
brew services start postgresql@17
```
