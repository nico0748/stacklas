---
name:
  en: Scoop
aliases:
  - scoop.sh
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
summary:
  ja: Windows向けのコマンドライン用インストーラ。管理者権限なしでユーザーのホーム配下にアプリを入れ、PATHを汚さずシムで管理する。開発者向けのCLIツールが充実しており、bucket（extras・versionsなど）を追加してGUIアプリや旧バージョンも扱える。
  en: A command-line installer for Windows.
useCases:
  - 管理者権限がないWindows環境で開発ツールを入れたいとき
  - WindowsでCLIツールをユーザーのホーム配下にまとめて管理したいとき
  - bucketを追加して特定の旧バージョンのツールを入れたいとき
links:
  website: https://scoop.sh/
  repo: https://github.com/ScoopInstaller/Scoop
  docs: https://github.com/ScoopInstaller/Scoop/wiki
sources:
  github: ScoopInstaller/Scoop
platforms:
  - windows
relations:
  alternatives:
    - winget
---

### セットアップ

PowerShell（管理者でなくてよい）

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
Invoke-RestMethod -Uri https://get.scoop.sh | Invoke-Expression
```

### よく使うコマンド

インストール / 検索 / 一覧

```powershell
scoop install git
scoop search ripgrep
scoop list
```

bucket を追加して GUI アプリを入れる

```powershell
scoop bucket add extras
scoop install extras/vscode
```

Scoop 自体とアプリを更新

```powershell
scoop update
scoop update *
```

環境を書き出す / 復元する

```powershell
scoop export > scoopfile.json
scoop import scoopfile.json
```
