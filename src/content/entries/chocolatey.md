---
name:
  en: Chocolatey
aliases:
  - choco
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
icon: si:chocolatey
summary:
  ja: Windows向けの老舗パッケージマネージャ。コミュニティリポジトリの大量のパッケージをPowerShellから一括インストール・更新できる。基本は管理者権限で使う。CLI本体はApache-2.0のOSSで、組織向けの有償版（Chocolatey for Business）もある。
  en: The package manager for Windows.
useCases:
  - Windows PCの開発ツールをPowerShellから一括インストールしたいとき
  - 社内のWindows端末へのソフト配布を自動化したいとき
  - コミュニティリポジトリの豊富なパッケージをシステム全体に入れたいとき
links:
  website: https://chocolatey.org/
  repo: https://github.com/chocolatey/choco
  docs: https://docs.chocolatey.org/
sources:
  github: chocolatey/choco
platforms:
  - windows
languages:
  - csharp
relations:
  alternatives:
    - scoop
    - winget
    - homebrew
---

### セットアップ

管理者の PowerShell でインストール

```powershell
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
```

### よく使うコマンド

検索 / インストール

```powershell
choco search python
choco install git nodejs-lts -y
```

インストール済み一覧 / 更新があるもの / 全部更新

```powershell
choco list
choco outdated
choco upgrade all -y
```

アンインストール

```powershell
choco uninstall nodejs-lts -y
```
