---
name:
  en: VSCodium
aliases:
  - codium
category:
  main: devtools
  sub: editor
tags:
  - oss
  - gui
icon: devicon:vscodium/vscodium-original.svg
summary:
  ja: VS Codeのソースコードから、Microsoftのブランド・テレメトリ・独自ライセンスを除いてビルドした配布版（MIT）。使い勝手はVS Codeと同じだが、拡張機能はMicrosoftのMarketplaceではなくOpen VSXから入れる（一部のMicrosoft製拡張は使えない）。コマンドは codium。
  en: Free/Libre Open Source Software binaries of VS Code.
useCases:
  - Microsoft のテレメトリなしで VS Code と同じ環境を使いたいとき
  - OSS ライセンスのビルドだけでエディタ環境を揃えたいとき
  - Open VSX の拡張機能で開発環境を作りたいとき
links:
  website: https://vscodium.com/
  repo: https://github.com/VSCodium/vscodium
  docs: https://github.com/VSCodium/vscodium/blob/master/docs/index.md
sources:
  github: VSCodium/vscodium
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  alternatives:
    - vscode
---

### インストール

macOS（Homebrew）/ Windows（winget）

```sh
brew install --cask vscodium
winget install VSCodium.VSCodium
```

### CLI

フォルダを開く / Open VSX から拡張機能をインストール

```sh
codium .
codium --install-extension charliermarsh.ruff
```
