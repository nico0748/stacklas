---
name:
  en: WinGet
  ja: Windows Package Manager (WinGet)
aliases:
  - Windows Package Manager
  - winget-cli
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
summary:
  ja: Microsoft製のWindows標準パッケージマネージャ。Windows 10/11に「アプリ インストーラー」として標準で入っており、winget-pkgsリポジトリやMicrosoft Storeからアプリを検索・インストール・一括更新できる。export/importや構成ファイル（winget configure）で環境構築を自動化できる。
  en: Windows Package Manager CLI (aka winget).
useCases:
  - 新しいWindows PCに追加インストールなしでアプリを一括導入したいとき
  - Windowsのインストール済みアプリをまとめて更新したいとき
  - 構成ファイルでWindowsの開発環境構築を自動化したいとき
links:
  website: https://learn.microsoft.com/windows/package-manager/
  repo: https://github.com/microsoft/winget-cli
sources:
  github: microsoft/winget-cli
platforms:
  - windows
languages:
  - cpp
relations:
  alternatives:
    - homebrew
---

### よく使うコマンド

検索 / ID を指定してインストール

```powershell
winget search vscode
winget install --id Microsoft.VisualStudioCode -e
winget install --id Git.Git -e --source winget
```

インストール済み一覧 / 更新可能なもの / 全部更新

```powershell
winget list
winget upgrade
winget upgrade --all
```

### 環境の書き出しと復元

```powershell
winget export -o apps.json
winget import -i apps.json
```
