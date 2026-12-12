---
name:
  en: PowerShell
aliases:
  - pwsh
  - Windows PowerShell
category:
  main: languages
  sub: language
tags:
  - oss
  - cli
icon: devicon:powershell/powershell-original.svg
summary:
  ja: Microsoft が開発したコマンドシェル兼スクリプト言語。テキストではなく .NET のオブジェクトをパイプラインで受け渡すのが特徴で、Windows サーバーや Azure、Microsoft 365 の管理自動化で定番になっている。オープンソースでクロスプラットフォームの PowerShell 7 は、2026年3月の 7.6 が .NET 10 ベースの LTS 版、11月の 7.7 が .NET 11 ベースの最新版。
  en: Cross-platform task automation shell and scripting language built on .NET.
useCases:
  - Windowsサーバーの管理作業を自動化したいとき
  - AzureやMicrosoft 365の設定をコマンドで一括変更したいとき
  - オブジェクトをパイプでつなぐ運用スクリプトを書きたいとき
links:
  website: https://learn.microsoft.com/powershell/
  repo: https://github.com/PowerShell/PowerShell
  docs: https://learn.microsoft.com/ja-jp/powershell/scripting/overview
sources:
  github: PowerShell/PowerShell
  endoflife: powershell
  versionFrom: endoflife
platforms:
  - windows
  - linux
  - macos
languages:
  - powershell
relations:
  pairs:
    - vscode
    - winget
  alternatives:
    - python
---

### インストールと起動

PowerShell 7 のインストール（Windows / macOS）

```sh
winget install --id Microsoft.PowerShell --source winget
brew install --cask powershell
```

起動・スクリプトの実行・1 行だけ実行

```powershell
pwsh
pwsh -File ./script.ps1 -Name Ann
pwsh -NoProfile -Command 'Get-Date -Format yyyy-MM-dd'
$PSVersionTable.PSVersion
```

### モジュールの管理

PowerShell Gallery からモジュールを探して入れる（PSResourceGet）

```powershell
Find-PSResource -Name Pester
Install-PSResource -Name Pester -Scope CurrentUser
Get-InstalledPSResource
Import-Module Pester
```

### 実行ポリシー

Windows でダウンロードしたスクリプトを実行できないときは、現在のユーザーだけ設定を緩める

```powershell
Get-ExecutionPolicy -List
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

### ヘルプとコマンドの探し方

```powershell
Get-Command *-Service            # 名前でコマンドを探す
Get-Help Get-ChildItem -Examples # 使用例を表示
Update-Help -Scope CurrentUser   # ヘルプをダウンロード
Get-Process | Get-Member         # オブジェクトのプロパティとメソッド
```
